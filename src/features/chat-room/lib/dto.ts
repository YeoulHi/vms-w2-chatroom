/**
 * 프론트엔드에서 사용할 DTO 타입 재노출
 * Backend schema에서 정의된 타입을 재사용
 */
export type {
  ChatRoom,
  ChatRoomCreator,
  ChatRoomListResponse,
  CreateChatRoomPayload,
} from '@/features/chat-room/backend/schema';

export {
  ChatRoomSchema,
  ChatRoomListResponseSchema,
  CreateChatRoomSchema,
} from '@/features/chat-room/backend/schema';
