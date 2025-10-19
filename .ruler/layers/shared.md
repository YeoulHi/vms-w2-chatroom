# Shared Layer

## 목적
프로젝트 전반에서 사용하는 공통 유틸, 컴포넌트, 훅, 상수 정의

---

## 필수 규칙 (Must)

- ✅ Feature에 특화되지 않은 것만 Shared에 위치
- ✅ Shadcn-ui 컴포넌트는 `components/ui/`에만
- ✅ 공통 훅은 `hooks/`에 위치
- ✅ 공통 상수는 `constants/`에 위치

---

## 디렉토리 구조

```
src/
├── lib/
│   ├── utils.ts               # 공통 유틸 함수
│   ├── remote/
│   │   └── api-client.ts      # HTTP 클라이언트
│   └── supabase/
│       ├── client.ts          # 브라우저 클라이언트
│       ├── server-client.ts   # 서버 클라이언트
│       └── types.ts           # Supabase 타입
├── components/ui/             # Shadcn-ui 컴포넌트
│   ├── button.tsx
│   ├── card.tsx
│   └── ...
├── hooks/
│   └── use-toast.ts           # 공통 훅
└── constants/
    ├── env.ts                 # 환경 변수 상수
    └── auth.ts                # 인증 관련 상수
```

---

## 공통 유틸 규칙

- `lib/utils.ts`: Tailwind cn 헬퍼 등 범용 유틸
- `lib/remote/api-client.ts`: 모든 Feature 훅이 사용

---

## Shadcn-ui 규칙

- 새 컴포넌트 추가 시 `npx shadcn@latest add [component]`
- 커스터마이징 시 `components/ui/` 파일 직접 수정

---

## 참조

- [Shadcn-ui](../libs/shadcn-ui.md) - 컴포넌트 설치
- [TypeScript](../coding/typescript.md) - 유틸 함수 작성법