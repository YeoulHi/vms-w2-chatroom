import { createMiddleware } from 'hono/factory';
import { getCookie } from 'hono/cookie';
import type { AppEnv } from '@/backend/hono/context';
import { getSupabase } from '@/backend/hono/context';

/**
 * 인증 미들웨어
 * Supabase Auth 세션을 확인하고, 인증되지 않은 경우 401 응답
 */
export const requireAuth = () =>
  createMiddleware<AppEnv>(async (c, next) => {
    const supabase = getSupabase(c);

    // 쿠키에서 Supabase Auth access token 가져오기
    // Supabase는 기본적으로 sb-{project-ref}-auth-token 형식으로 쿠키 저장
    const cookies = c.req.raw.headers.get('cookie') ?? '';
    const cookieArray = cookies.split(';').map(c => c.trim());

    // sb-로 시작하고 auth-token으로 끝나는 쿠키 찾기
    const authCookie = cookieArray.find(cookie => {
      const key = cookie.split('=')[0];
      return key.startsWith('sb-') && key.endsWith('-auth-token');
    });

    let accessToken: string | undefined;

    if (authCookie) {
      const tokenValue = authCookie.split('=')[1];
      try {
        // Supabase 쿠키는 base64로 인코딩된 JSON 객체
        const decoded = JSON.parse(decodeURIComponent(tokenValue));
        accessToken = decoded.access_token;
      } catch {
        // 파싱 실패 시 무시
      }
    }

    // Authorization 헤더도 확인
    if (!accessToken) {
      accessToken = c.req.header('Authorization')?.replace('Bearer ', '');
    }

    if (!accessToken) {
      return c.json(
        {
          error: {
            code: 'UNAUTHORIZED',
            message: '로그인이 필요합니다.',
          },
        },
        401,
      );
    }

    // Supabase Auth로 사용자 확인
    const { data, error } = await supabase.auth.getUser(accessToken);

    if (error || !data?.user) {
      return c.json(
        {
          error: {
            code: 'UNAUTHORIZED',
            message: '유효하지 않은 인증 정보입니다.',
          },
        },
        401,
      );
    }

    // Context에 사용자 정보 저장
    c.set('userId', data.user.id);

    await next();
  });
