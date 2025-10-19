# Presentation Layer

## 목적
Next.js App Router 기반 프레젠테이션 레이어 정의

---

## 필수 규칙 (Must)

- ✅ 모든 컴포넌트는 Client Component (`"use client"`)
- ✅ `page.tsx` params는 Promise로 처리
- ✅ 서버 상태는 React Query로만 관리
- ✅ Layout에서 공통 Context Provider 설정

---

## 디렉토리 구조

```
src/app/
├── layout.tsx              # 루트 레이아웃
├── providers.tsx           # Context, React Query Provider
├── page.tsx                # 홈 페이지
├── (protected)/            # 인증 필요한 페이지 그룹
│   ├── layout.tsx
│   └── dashboard/
│       └── page.tsx
├── login/
│   └── page.tsx
└── api/[[...hono]]/
    └── route.ts            # Hono 위임 엔드포인트
```

---

## Page 컴포넌트 규칙

```typescript
'use client'

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>  // Promise로 처리
}) {
  const { id } = await params
  // ...
}
```

---

## Layout 규칙

- 루트 `layout.tsx`에서 providers 설정
- Route Group `(protected)` 등으로 레이아웃 분리
- 공통 Context는 `providers.tsx`에서 관리

---

## 참조

- [State Management](../policies/state-management.md) - React Query 사용
- [Features](./features.md) - Feature 컴포넌트 사용