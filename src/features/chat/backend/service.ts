import type { SupabaseClient } from '@supabase/supabase-js';
import type { AppContext } from '@/backend/hono/context';
import { HTTPException } from 'hono/http-exception';

/**
 * 특정 채팅방의 메시지 목록을 조회합니다.
 * `get_messages_with_likes` Rpc를 호출하여, 메시지, 작성자 정보, 좋아요 수, 현재 사용자의 좋아요 여부를 함께 가져옵니다.
 * @param c - Hono 컨텍스트
 * @param roomId - 채팅방 ID
 * @returns 메시지 목록
 */
export async function getMessages(c: AppContext, roomId: string) {
  const supabase = c.get('supabase');
  const currentUserId = c.get('user').id;

  const { data, error } = await supabase.rpc('get_messages_with_likes', {
    p_room_id: roomId,
    p_user_id: currentUserId,
  });

  if (error) {
    c.get('logger').error('Failed to fetch messages with likes', error);
    throw new HTTPException(500, { message: 'Internal server error' });
  }

  return data;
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
 * @param content - 메시지 내용
 * @returns 생성된 메시지
 */
export async function createMessage(c: AppContext, roomId: string, userId: string, content: string) {
  const supabase = c.get('supabase');
  const { data, error } = await supabase
    .from('messages')
    .insert([{ chatroom_id: roomId, user_id: userId, content }])
    .select()
    .single();

  if (error) {
    c.get('logger').error('Failed to create message', error);
    throw new HTTPException(500, { message: 'Internal server error' });
  }

  return data;
}
