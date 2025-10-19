# Backend Layer

## 목적
Hono + Next.js 기반 백엔드 아키텍처 정의

---

## 필수 규칙 (Must)

- ✅ `src/app/api/[[...hono]]/route.ts`로 Hono 위임
- ✅ `runtime = 'nodejs'` 사용 (Supabase service-role 키)
- ✅ Middleware 순서: `errorBoundary` → `withAppContext` → `withSupabase`
- ✅ `c.env` 직접 수정 금지, 반드시 `c.get()` 사용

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

## 참조

- [Feature Layer](./features.md) - Feature 백엔드 구조
- [Error Handling](../policies/error-handling.md) - 에러 처리
- [Supabase](../libs/supabase.md) - 클라이언트 사용법