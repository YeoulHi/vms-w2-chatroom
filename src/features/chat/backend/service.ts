import type { SupabaseClient } from '@supabase/supabase-js';
import type { AppContext } from '@/backend/hono/context';
import { HTTPException } from 'hono/http-exception';

/**
 * 특정 채팅방의 메시지 목록을 조회합니다.
 * users 테이블과 조인하여 작성자의 닉네임과 아바타 URL을 함께 가져옵니다.
 * @param c - Hono 컨텍스트
 * @param roomId - 채팅방 ID
 * @returns 메시지 목록
 */
export async function getMessages(c: AppContext, roomId: string) {
  const supabase = c.get('supabase');
  const { data, error } = await supabase
    .from('messages')
    .select(`
      id,
      content,
      created_at,
      user_id,
      users:users!messages_user_id_fkey (
        nickname,
        avatar_url
      )
    `)
    .eq('chatroom_id', roomId)
    .order('created_at', { ascending: true });

  if (error) {
    c.get('logger').error('Failed to fetch messages', error);
    throw new HTTPException(500, { message: 'Internal server error' });
  }

  return data;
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
