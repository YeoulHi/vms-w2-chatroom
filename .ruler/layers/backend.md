# Backend Layer

## 목적
Hono + Next.js 기반 백엔드 아키텍처 정의

---

## 필수 규칙 (Must)

- ✅ `src/app/api/[[...hono]]/route.ts`로 Hono 위임
- ✅ `runtime = 'nodejs'` 사용 (Supabase service-role 키)
- ✅ Middleware 순서: `errorBoundary` → `withAppContext` → `withSupabase`
- ✅ `c.env` 직접 수정 금지, 반드시 `c.get()` 사용
- ✅ **Hono 라우터 경로는 `/api` 접두사를 반드시 포함** (예: `/api/auth/signup`, `/api/example/:id`)
  - ❌ 나쁜 예: `app.post('/auth/signup')` → 요청 `/api/auth/signup`과 매칭 안 됨
  - ✅ 좋은 예: `app.post('/api/auth/signup')` → 요청 `/api/auth/signup`과 정확히 매칭

---

## 아키텍처 흐름

```
Next.js Route Handler
    ↓
Hono App (createHonoApp)
    ↓
Middleware Pipeline:
  1. errorBoundary
  2. withAppContext (Config, Logger 주입)
  3. withSupabase (Supabase 클라이언트 주입)
    ↓
Feature Routes
```

---

## 디렉토리 구조

```
src/backend/
├── hono/
│   ├── app.ts           # createHonoApp
│   └── context.ts       # AppEnv 타입
├── middleware/
│   ├── error.ts
│   ├── context.ts
│   └── supabase.ts
├── http/
│   └── response.ts      # success, failure 헬퍼
├── supabase/
│   └── client.ts
└── config/
    └── index.ts         # 환경 변수 (Zod)
```

---

## Context 키

```typescript
c.get('supabase')  // Supabase 서버 클라이언트
c.get('logger')    // 콘솔 로거
c.get('config')    // 환경 변수
```

---

## Hono 라우터 경로 설정 가이드

### 문제 상황

Next.js의 `src/app/api/[[...hono]]/route.ts`는 `/api/*` 경로를 모두 Hono에 위임합니다.
Hono 라우터에서 경로를 정의할 때, 요청 경로와 정확히 일치해야 합니다.

### 올바른 방식

```typescript
// ✅ 올바른 방식
app.post('/api/auth/signup', async (c) => {
  // 요청: POST /api/auth/signup → 매칭됨 ✓
})

app.get('/api/example/:id', async (c) => {
  // 요청: GET /api/example/123 → 매칭됨 ✓
})
```

### 잘못된 방식

```typescript
// ❌ 잘못된 방식
app.post('/auth/signup', async (c) => {
  // 요청: POST /api/auth/signup → 매칭 안 됨 ✗
  // 실제 매칭 대상: POST /auth/signup (불가능)
})

app.get('/example/:id', async (c) => {
  // 요청: GET /api/example/123 → 매칭 안 됨 ✗
})
```

### 라우터 등록 예시

```typescript
// src/features/auth/backend/route.ts
export const registerAuthRoutes = (app: Hono<AppEnv>) => {
  // API 경로에 /api 접두사 포함
  app.post('/api/auth/signup', async (c) => { /* ... */ })
  app.post('/api/auth/login', async (c) => { /* ... */ })
}

// src/backend/hono/app.ts
registerAuthRoutes(app)
```

### 디버깅 팁

API 요청이 404 Not Found를 반환할 때:
1. 요청 URL의 전체 경로 확인: 브라우저 DevTools → Network 탭 확인
2. Hono 라우터 경로에 `/api` 접두사 있는지 확인
3. HTTP 메서드 일치 확인 (GET vs POST)
4. URL 파라미터 형식 확인 (`:id` vs `{id}`)

---

## 참조

- [Feature Layer](./features.md) - Feature 백엔드 구조
- [Error Handling](../policies/error-handling.md) - 에러 처리
- [Supabase](../libs/supabase.md) - 클라이언트 사용법