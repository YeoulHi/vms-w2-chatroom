# Senior Developer Guidelines

이 프로젝트는 **Layered Architecture** 기반입니다.
각 상세 문서는 아래 네비게이션을 통해 접근할 수 있습니다.

---

## 📚 문서 네비게이션

### 🏗️ 아키텍처 레이어

- [Backend Layer](./layers/backend.md) - Hono, Middleware, Supabase
- [Feature Layer](./layers/features.md) - 도메인별 기능 구현
- [Presentation Layer](./layers/presentation.md) - App Router, Pages
- [Shared Layer](./layers/shared.md) - 공통 유틸, UI 컴포넌트

### 🔗 정책 (Policies)

- [Error Handling](./policies/error-handling.md) - 에러 처리 정책
- [State Management](./policies/state-management.md) - 상태 관리 전략

### 💡 코딩 원칙

- [TypeScript](./coding/typescript.md) - 타입 안전성, 네이밍
- [Functional](./coding/functional.md) - 불변성, 순수 함수

### 🗂️ 핵심 가이드라인

- [필수 규칙](./rules.md) - 반드시 지켜야 할 핵심 규칙
- [핵심 라이브러리](./libraries.md) - 프로젝트에서 사용하는 라이브러리 목록
- [디렉토리 구조](./directory-structure.md) - 폴더 구조 가이드
- [서브 에이전트](./sub-agents.md) - 자동화 에이전트 명세

### 📚 라이브러리별 상세

- [Supabase](./libs/supabase.md) - Migration, 클라이언트 사용법
- [Shadcn-ui](./libs/shadcn-ui.md) - UI 컴포넌트 설치