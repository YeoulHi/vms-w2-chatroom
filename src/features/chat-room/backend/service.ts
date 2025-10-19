import type { SupabaseClient } from '@supabase/supabase-js';
import {
  failure,
  success,
  type HandlerResult,
} from '@/backend/http/response';
import {
  ChatRoomListResponseSchema,
  ChatRoomSchema,
  type ChatRoom,
  type ChatRoomListResponse,
  type CreateChatRoomPayload,
} from '@/features/chat-room/backend/schema';
import {
  CHAT_ROOM_ERRORS,
  CHAT_ROOM_ERROR_MESSAGES,
} from '@/features/chat-room/backend/error';

const CHATROOMS_TABLE = 'chatrooms';
const USERS_TABLE = 'users';

/**
 * 채팅방 목록 조회
 * chatrooms 테이블과 users 테이블을 creator_id로 JOIN하여 조회
 */
export const getChatRooms = async (
  client: SupabaseClient,
): Promise<
  HandlerResult<
    ChatRoomListResponse,
    (typeof CHAT_ROOM_ERRORS)[keyof typeof CHAT_ROOM_ERRORS],
    unknown
  >
> => {
  // 1. chatrooms와 users를 JOIN하여 조회
  const { data: chatRooms, error: queryError } = await client
    .from(CHATROOMS_TABLE)
    .select(
      `
      id,
      name,
      created_at,
      creator:creator_id (
        id,
        nickname
      )
    `,
    )
    .order('created_at', { ascending: false });

  if (queryError) {
    return failure(
      500,
      CHAT_ROOM_ERRORS.FETCH_FAILED,
      CHAT_ROOM_ERROR_MESSAGES.FETCH_FAILED,
    );
  }

  if (!chatRooms) {
    return failure(
      500,
      CHAT_ROOM_ERRORS.FETCH_FAILED,
      CHAT_ROOM_ERROR_MESSAGES.FETCH_FAILED,
    );
  }

  // 2. 응답 포맷팅
  const formattedChatRooms = chatRooms.map((room) => {
    const creator = Array.isArray(room.creator) ? room.creator[0] : room.creator;

    return {
      id: room.id,
      name: room.name,
      creator: {
        id: creator?.id ?? '',
        nickname: creator?.nickname ?? 'Unknown',
      },
      createdAt: room.created_at,
    };
  });

  // 3. 스키마 검증
  const parsed = ChatRoomListResponseSchema.safeParse(formattedChatRooms);
  if (!parsed.success) {
    return failure(
      500,
      CHAT_ROOM_ERRORS.FETCH_FAILED,
      CHAT_ROOM_ERROR_MESSAGES.FETCH_FAILED,
      parsed.error.format(),
    );
  }

  return success(parsed.data, 200);
};

/**
 * 채팅방 생성
 * 현재 로그인한 사용자를 creator_id로 설정
 */
export const createChatRoom = async (
  client: SupabaseClient,
  payload: CreateChatRoomPayload,
  creatorId: string,
): Promise<
  HandlerResult<
    ChatRoom,
    (typeof CHAT_ROOM_ERRORS)[keyof typeof CHAT_ROOM_ERRORS],
    unknown
  >
> => {
  const { name } = payload;

  // 1. 채팅방 데이터 삽입
  const { data: newChatRoom, error: insertError } = await client
    .from(CHATROOMS_TABLE)
    .insert({
      name,
      creator_id: creatorId,
    })
    .select(
      `
      id,
      name,
      created_at,
      creator:creator_id (
        id,
        nickname
      )
    `,
    )
    .single();

  if (insertError || !newChatRoom) {
    console.error('Supabase insert error:', insertError); // Log the detailed error
    return failure(
      500,
      CHAT_ROOM_ERRORS.CREATE_FAILED,
      CHAT_ROOM_ERROR_MESSAGES.CREATE_FAILED,
    );
  }

  // 2. 응답 포맷팅
  const creator = Array.isArray(newChatRoom.creator)
    ? newChatRoom.creator[0]
    : newChatRoom.creator;

  const response = {
    id: newChatRoom.id,
    name: newChatRoom.name,
    creator: {
      id: creator?.id ?? creatorId,
      nickname: creator?.nickname ?? 'Unknown',
    },
    createdAt: newChatRoom.created_at,
  };

  // 3. 스키마 검증
  const parsed = ChatRoomSchema.safeParse(response);
  if (!parsed.success) {
    return failure(
      500,
      CHAT_ROOM_ERRORS.CREATE_FAILED,
      CHAT_ROOM_ERROR_MESSAGES.CREATE_FAILED,
      parsed.error.format(),
    );
  }

  return success(parsed.data, 201);
};
