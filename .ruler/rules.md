## 📌 필수 규칙 (Must)

- ✅ 모든 컴포넌트는 Client Component (`"use client"`)
- ✅ `page.tsx` params는 Promise로 처리
- ✅ Feature 훅의 HTTP 요청은 `@/lib/remote/api-client` 사용
- ✅ 에러 응답은 `{code, message}` 구조
- ✅ 플레이스홀더 이미지는 `picsum.photos` 사용
- ✅ **Hono 라우터 경로는 반드시 `/api` 접두사 포함** (자세한 내용은 [Backend Layer](./layers/backend.md#hono-라우터-경로-설정-가이드) 참조)
  - 예: `app.post('/api/auth/signup')` ✓ | `app.post('/auth/signup')` ✗
- ✅ **Supabase 조인 시 관계 명시**
  - **AS-IS (모호함):** `supabase.from('messages').select('*, users(*)')`
  - **TO-BE (명확함):** `supabase.from('messages').select('*, users!messages_user_id_fkey(*)')`
