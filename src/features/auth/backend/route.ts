import type { Hono } from 'hono';
import {
  failure,
  respond,
  type ErrorResult,
} from '@/backend/http/response';
import {
  getLogger,
  getSupabase,
  type AppEnv,
} from '@/backend/hono/context';
import { LoginSchema, SignUpSchema } from '@/features/auth/backend/schema';
import { loginUser, signupUser } from '@/features/auth/backend/service';
import {
  AUTH_ERRORS,
  AUTH_ERROR_MESSAGES,
} from '@/features/auth/backend/error';

export const registerAuthRoutes = (app: Hono<AppEnv>) => {
  /**
   * GET /api/auth/health
   * 헬스 체크
   */
  app.get('/api/auth/health', (c) => {
    return c.json({ status: 'ok' });
  });

  /**
   * POST /api/auth/signup
   * 신규 사용자 회원가입
   */
  app.post('/api/auth/signup', async (c) => {
    const body = await c.req.json().catch(() => ({}));
    const parsedBody = SignUpSchema.safeParse(body);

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

    const result = await signupUser(supabase, parsedBody.data);

    if (!result.ok) {
      const errorResult = result as ErrorResult<
        (typeof AUTH_ERRORS)[keyof typeof AUTH_ERRORS],
        unknown
      >;
      logger.info(
        `Signup attempt failed: ${errorResult.error.code}`,
        { email: body.email },
      );
    }

    return respond(c, result);
  });

  /**
   * POST /api/auth/login
   * 기존 사용자 로그인
   */
  app.post('/api/auth/login', async (c) => {
    const body = await c.req.json().catch(() => ({}));
    const parsedBody = LoginSchema.safeParse(body);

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

    const result = await loginUser(supabase, parsedBody.data);

    if (!result.ok) {
      const errorResult = result as ErrorResult<
        (typeof AUTH_ERRORS)[keyof typeof AUTH_ERRORS],
        unknown
      >;
      logger.info(`Login attempt failed: ${errorResult.error.code}`, {
        email: body.email,
      });
    }

    return respond(c, result);
  });
};
