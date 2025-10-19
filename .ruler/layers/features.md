# Feature Layer

## 목적
도메인별 기능을 독립적으로 구현하는 폴더 구조 정의

---

## 필수 규칙 (Must)

- ✅ 각 feature는 `src/features/[featureName]` 폴더로 분리
- ✅ 백엔드 로직은 `backend/` 하위에만 위치
- ✅ 프론트엔드가 schema 재사용 시 `lib/dto.ts`에서 재노출
- ✅ Feature 훅의 HTTP 요청은 `@/lib/remote/api-client` 사용

---

## 디렉토리 구조

```
src/features/[featureName]/
├── components/          # Feature 전용 UI
├── hooks/               # React Query 훅
├── constants/           # Feature 전용 상수
├── lib/
│   └── dto.ts           # schema 재노출
└── backend/
    ├── route.ts         # Hono 라우터
    ├── service.ts       # Supabase, 비즈니스 로직
    ├── schema.ts        # Zod 스키마
    └── error.ts         # 에러 코드
```

---

## 백엔드 파일 역할

- **route.ts**: Hono 라우터 정의 (경로는 **반드시 `/api` 접두사 포함**)
  ```typescript
  // ✅ 올바른 방식
  app.post('/api/auth/signup', async (c) => { /* ... */ })

  // ❌ 잘못된 방식 (404 에러 발생)
  app.post('/auth/signup', async (c) => { /* ... */ })
  ```
- **service.ts**: Supabase 접근, 비즈니스 로직
- **schema.ts**: Zod 요청/응답 스키마
- **error.ts**: Feature별 에러 코드 상수

---

## 프론트엔드 파일 역할

- **hooks/**: React Query 훅 (useQuery, useMutation)
- **lib/dto.ts**: backend/schema 재노출

---

## 명명 규칙

- Feature 이름: kebab-case (`user-auth`, `chat-room`)
- 파일 이름: kebab-case (`use-example-query.ts`)
- 컴포넌트: PascalCase (`ExampleCard.tsx`)

---

## 참조

- [Backend Layer](./backend.md) - 백엔드 아키텍처
- [State Management](../policies/state-management.md) - React Query