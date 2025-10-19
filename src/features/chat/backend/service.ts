import type { SupabaseClient } from '@supabase/supabase-js';
import { AppContext, getUserId } from '@/backend/hono/context';
import { HTTPException } from 'hono/http-exception';
import type { z } from 'zod';
import type { CreateMessageSchema } from './schema';

/**
 * 특정 채팅방의 메시지 목록을 조회합니다.
 * `get_messages_with_likes` Rpc를 호출하여, 메시지, 작성자 정보, 좋아요 수, 현재 사용자의 좋아요 여부를 함께 가져옵니다.
 * @param c - Hono 컨텍스트
 * @param roomId - 채팅방 ID
 * @returns 메시지 목록
 */
export async function getMessages(c: AppContext, roomId: string) {
  const supabase = c.get('supabase');
  const currentUserId = getUserId(c);

  const { data, error } = await supabase.rpc('get_messages_with_likes', {
    p_room_id: roomId,
    p_user_id: currentUserId,
  });

  if (error) {
    c.get('logger').error('Failed to fetch messages with likes', error);
    throw new HTTPException(500, { message: 'Internal server error' });
  }

  // RPC 결과 데이터를 Zod 스키마에 맞게 가공합니다.
  const processedData = data.map(m => {
    const parentMessage = m.parent_message_id ? {
      id: m.parent_message_id,
      content: m.parent_message_content,
      created_at: m.parent_message_created_at,
      user_id: m.parent_message_user_id,
      nickname: m.parent_message_nickname,
      avatar_url: m.parent_message_avatar_url,
      like_count: 0, // 부모 메시지의 좋아요 정보는 이 쿼리에서 가져오지 않으므로 기본값 설정
      is_liked: false, // 부모 메시지의 좋아요 정보는 이 쿼리에서 가져오지 않으므로 기본값 설정
      parent_message: null, // 무한 재귀 방지
    } : null;

    return {
      id: m.id,
      content: m.content,
      created_at: m.created_at,
      user_id: m.user_id,
      nickname: m.nickname,
      avatar_url: m.avatar_url,
      like_count: Number(m.like_count),
      is_liked: m.is_liked,
      parent_message: parentMessage,
    };
  });

  return processedData;
}

/**
 * 메시지에 대한 '좋아요' 상태를 토글합니다.
 * 레코드가 존재하면 삭제(취소), 없으면 추가합니다.
 * @param c - Hono 컨텍스트
 * @param messageId - 메시지 ID
 * @param userId - 사용자 ID
 */
export async function toggleMessageLike(c: AppContext, messageId: string, userId: string) {
  const supabase = c.get('supabase');

  // 1. Check if the like already exists
  const { data: existingLike, error: selectError } = await supabase
    .from('message_likes')
    .select('created_at')
    .eq('message_id', messageId)
    .eq('user_id', userId)
    .maybeSingle();

  if (selectError) {
    c.get('logger').error('Failed to check for existing like', selectError);
    throw new HTTPException(500, { message: 'Internal server error' });
  }

  // 2. If it exists, delete it (unlike)
  if (existingLike) {
    const { error: deleteError } = await supabase
      .from('message_likes')
      .delete()
      .eq('message_id', messageId)
      .eq('user_id', userId);

    if (deleteError) {
      c.get('logger').error('Failed to delete like', deleteError);
      throw new HTTPException(500, { message: 'Internal server error' });
    }
    return { success: true, action: 'unliked' };
  } else {
    // 3. If it does not exist, insert it (like)
    const { error: insertError } = await supabase
      .from('message_likes')
      .insert({ message_id: messageId, user_id: userId });

    if (insertError) {
      c.get('logger').error('Failed to insert like', insertError);
      // Handle potential foreign key constraint errors, etc.
      if (insertError.code === '23503') { // foreign_key_violation
        throw new HTTPException(404, { message: 'Message not found' });
      }
      throw new HTTPException(500, { message: 'Internal server error' });
    }
    return { success: true, action: 'liked' };
  }
}

/**
 * 새로운 메시지를 생성합니다.
 * @param c - Hono 컨텍스트
 * @param roomId - 채팅방 ID
 * @param userId - 사용자 ID
 * @param payload - 메시지 내용 및 부모 메시지 ID
 * @returns 생성된 메시지
 */
export async function createMessage(
  c: AppContext, 
  roomId: string, 
  userId: string, 
  payload: z.infer<typeof CreateMessageSchema>
) {
  const supabase = c.get('supabase');
  const { data, error } = await supabase
    .from('messages')
    .insert([{ ...payload, chatroom_id: roomId, user_id: userId }])
    .select()
    .single();

  if (error) {
    c.get('logger').error('Failed to create message', error);
    throw new HTTPException(500, { message: 'Internal server error' });
  }

  return data;
}

/**
 * Delete a message if the current user is the author.
 * @param c - Hono context
 * @param messageId - Message ID to delete
 * @param userId - Current user ID
 */
export async function deleteMessage(c: AppContext, messageId: string, userId: string) {
  const supabase = c.get('supabase');

  // Verify the message exists and fetch its owner
  const { data: message, error: selectError } = await supabase
    .from('messages')
    .select('user_id')
    .eq('id', messageId)
    .single();

  if (selectError) {
    c.get('logger').error('Failed to fetch message for deletion', selectError);
    if ((selectError as any).code === 'PGRST116') {
      // No rows found
      throw new HTTPException(404, { message: 'Message not found' });
    }
    throw new HTTPException(500, { message: 'Internal server error' });
  }

  if (!message) {
    throw new HTTPException(404, { message: 'Message not found' });
  }

  // Authorization: only the author can delete
  if (message.user_id !== userId) {
    throw new HTTPException(403, { message: 'Forbidden' });
  }

  const { error: deleteError } = await supabase
    .from('messages')
    .delete()
    .eq('id', messageId);

  if (deleteError) {
    c.get('logger').error('Failed to delete message', deleteError);
    throw new HTTPException(500, { message: 'Internal server error' });
  }

  return { success: true };
}
