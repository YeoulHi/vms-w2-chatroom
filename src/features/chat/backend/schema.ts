import { z } from 'zod';

// 재귀적 타입 정의를 위해 기본 스키마와 재귀 스키마를 분리합니다.
const BaseMessageWithUserSchema = z.object({
  id: z.string().uuid(),
  content: z.string(),
  created_at: z.string(),
  user_id: z.string().uuid(),
  nickname: z.string(),
  avatar_url: z.string().url().nullable(),
  like_count: z.number().int().min(0),
  is_liked: z.boolean(),
});

// 자기 자신을 참조하는 재귀 타입을 정의합니다.
export type TMessageWithUser = z.infer<typeof BaseMessageWithUserSchema> & {
  parent_message: TMessageWithUser | null;
};

export const MessageWithUserSchema: z.ZodType<TMessageWithUser> = BaseMessageWithUserSchema.extend({
  parent_message: z.lazy(() => MessageWithUserSchema.nullable()),
}) as z.ZodType<TMessageWithUser>;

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
  parent_message_id: z.string().uuid().optional(),
});

export type TMessage = z.infer<typeof MessageSchema>;
