import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { AppEnv, getUserId } from '@/backend/hono/context';
import { createMessage, getMessages, toggleMessageLike, deleteMessage } from './service';
import { CreateMessageSchema, GetMessagesResponseSchema } from './schema';
import { requireAuth } from '@/backend/middleware/auth';

export const registerChatRoutes = (app: Hono<AppEnv>) => {
  const chat = new Hono<AppEnv>();

  // [GET] /api/chat-rooms/:id/messages - 메시지 목록 조회
  chat.get('/:id/messages', requireAuth(), async (c) => {
    const roomId = c.req.param('id');
    const messages = await getMessages(c, roomId);
    const validatedMessages = GetMessagesResponseSchema.parse(messages);
    return c.json({ data: validatedMessages });
  });

  // [POST] /api/chat-rooms/:id/messages - 메시지 생성
  chat.post('/:id/messages', requireAuth(), zValidator('json', CreateMessageSchema), async (c) => {
    const roomId = c.req.param('id');
    const payload = c.req.valid('json');
    const userId = getUserId(c);

    const newMessage = await createMessage(c, roomId, userId, payload);
    return c.json({ data: newMessage }, 201);
  });

  app.route('/api/chat-rooms', chat);

  // New router for message-specific actions
  const messagesRouter = new Hono<AppEnv>();

  // [POST] /api/messages/:id/like - 메시지 좋아요 토글
  messagesRouter.post('/:id/like', requireAuth(), async (c) => {
    const messageId = c.req.param('id');
    const userId = getUserId(c);
    const result = await toggleMessageLike(c, messageId, userId);
    return c.json({ data: result });
  });

  // [DELETE] /api/messages/:id - Delete a message (only owner)
  messagesRouter.delete('/:id', requireAuth(), async (c) => {
    const messageId = c.req.param('id');
    const userId = getUserId(c);
    const result = await deleteMessage(c, messageId, userId);
    return c.json({ data: result });
  });

  app.route('/api/messages', messagesRouter);
};
