import { z } from 'zod';

// users 테이블과 조인하여 사용자 정보를 포함하는 메시지 스키마
export const MessageWithUserSchema = z.object({
  id: z.string().uuid(),
  content: z.string(),
  created_at: z.string(),
  user_id: z.string().uuid(),
  nickname: z.string(),
  avatar_url: z.string().url().nullable(),
  like_count: z.number().int().min(0),
  is_liked: z.boolean(),
});

export const MessageSchema = z.object({
  id: z.string().uuid(),
  content: z.string(),
  created_at: z.string(),
  user_id: z.string().uuid(),
  chatroom_id: z.string().uuid(),
});


// 메시지 목록 조회 시의 응답 스키마
export const GetMessagesResponseSchema = z.array(MessageWithUserSchema);

// 메시지 생성 시의 요청 본문 스키마
export const CreateMessageSchema = z.object({
  content: z.string().min(1, '메시지를 입력해주세요.'),
});

export type TMessageWithUser = z.infer<typeof MessageWithUserSchema>;
export type TMessage = z.infer<typeof MessageSchema>;
