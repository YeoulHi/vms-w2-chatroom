import type { TMessageWithUser, TMessage } from '../backend/schema';
import { CreateMessageSchema, MessageWithUserSchema, GetMessagesResponseSchema } from '../backend/schema';

// 백엔드 스키마를 프론트엔드에서 재사용하기 위해 export
export {
    CreateMessageSchema,
    MessageWithUserSchema,
    GetMessagesResponseSchema
};

// 타입도 재사용
export type {
    TMessageWithUser,
    TMessage
};
