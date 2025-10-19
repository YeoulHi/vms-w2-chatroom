import type { Hono } from 'hono';
import {
  failure,
  respond,
  type ErrorResult,
} from '@/backend/http/response';
import {
  getLogger,
  getSupabase,
  getUserId,
  type AppEnv,
} from '@/backend/hono/context';
import { requireAuth } from '@/backend/middleware/auth';
import { CreateChatRoomSchema } from '@/features/chat-room/backend/schema';
import {
  createChatRoom,
  getChatRooms,
} from '@/features/chat-room/backend/service';
import {
  CHAT_ROOM_ERRORS,
  CHAT_ROOM_ERROR_MESSAGES,
} from '@/features/chat-room/backend/error';

export const registerChatRoomRoutes = (app: Hono<AppEnv>) => {
  /**
   * GET /api/chatrooms
   * 채팅방 목록 조회
   */
  app.get('/api/chatrooms', requireAuth(), async (c) => {
    const supabase = getSupabase(c);
    const logger = getLogger(c);

    const result = await getChatRooms(supabase);

    if (!result.ok) {
      const errorResult = result as ErrorResult<
        (typeof CHAT_ROOM_ERRORS)[keyof typeof CHAT_ROOM_ERRORS],
        unknown
      >;
      logger.info(`Get chatrooms failed: ${errorResult.error.code}`);
    }

    return respond(c, result);
  });

  /**
   * POST /api/chatrooms
   * 채팅방 생성
   */
  app.post('/api/chatrooms', requireAuth(), async (c) => {
    const body = await c.req.json().catch(() => ({}));
    const parsedBody = CreateChatRoomSchema.safeParse(body);

    if (!parsedBody.success) {
      return respond(
        c,
        failure(
          400,
          'VALIDATION_ERROR',
          '입력값이 올바르지 않습니다.',
          parsedBody.error.format(),
        ),
      );
    }

    const supabase = getSupabase(c);
    const logger = getLogger(c);
    const userId = getUserId(c);

    const result = await createChatRoom(supabase, parsedBody.data, userId);

    if (!result.ok) {
      const errorResult = result as ErrorResult<
        (typeof CHAT_ROOM_ERRORS)[keyof typeof CHAT_ROOM_ERRORS],
        unknown
      >;
      logger.info(
        `Create chatroom failed: ${errorResult.error.code}`,
        { userId, name: body.name },
      );
    }

    return respond(c, result);
  });
};
