import { z } from 'zod';

/**
 * 채팅방 생성 요청 스키마
 * PRD 명시: 채팅방 이름은 최대 100자
 */
export const CreateChatRoomSchema = z.object({
  name: z
    .string()
    .min(1, '채팅방 이름을 입력해주세요.')
    .max(100, '채팅방 이름은 최대 100자까지 입력 가능합니다.'),
});

export type CreateChatRoomPayload = z.infer<typeof CreateChatRoomSchema>;

/**
 * 채팅방 생성자 정보 스키마
 */
export const ChatRoomCreatorSchema = z.object({
  id: z.string().uuid(),
  nickname: z.string(),
});

export type ChatRoomCreator = z.infer<typeof ChatRoomCreatorSchema>;

/**
 * 채팅방 응답 스키마
 */
export const ChatRoomSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  creator: ChatRoomCreatorSchema,
  createdAt: z.string(),
});

export type ChatRoom = z.infer<typeof ChatRoomSchema>;

/**
 * 채팅방 목록 응답 스키마
 */
export const ChatRoomListResponseSchema = z.array(ChatRoomSchema);

export type ChatRoomListResponse = z.infer<typeof ChatRoomListResponseSchema>;

/**
 * 데이터베이스 행 스키마
 */
export const ChatRoomRowSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  creator_id: z.string().uuid(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type ChatRoomRow = z.infer<typeof ChatRoomRowSchema>;
