import { Hono } from 'hono';
import { errorBoundary } from '@/backend/middleware/error';
import { withAppContext } from '@/backend/middleware/context';
import { withSupabase } from '@/backend/middleware/supabase';
import { registerAuthRoutes } from '@/features/auth/backend/route';
import { registerExampleRoutes } from '@/features/example/backend/route';
import { registerChatRoomRoutes } from '@/features/chat-room/backend/route';
import { registerChatRoutes } from '@/features/chat/backend/route';
import type { AppEnv } from '@/backend/hono/context';

let singletonApp: Hono<AppEnv> | null = null;

export const createHonoApp = () => {
  // 개발 환경에서는 매번 새로 생성하고, 프로덕션에서만 캐시
  if (singletonApp && process.env.NODE_ENV === 'production') {
    return singletonApp;
  }

  const app = new Hono<AppEnv>();

  // 미들웨어 스택
  try {
    app.use('*', errorBoundary());
    app.use('*', withAppContext());
    app.use('*', withSupabase());
  } catch (err) {
    console.error('Middleware registration error:', err);
  }

  // 라우터 등록
  try {
    registerAuthRoutes(app);
    registerExampleRoutes(app);
    registerChatRoomRoutes(app);
    registerChatRoutes(app);
  } catch (err) {
    console.error('Router registration error:', err);
  }

  // 기본 응답 (맨 마지막에 등록)
  app.all('*', (c) => c.json({ error: 'Not Found' }, 404));

  singletonApp = app;

  return app;
};
