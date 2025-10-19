# Senior Developer Guidelines

이 프로젝트는 **Layered Architecture** 기반입니다.
각 레이어별 상세 규칙은 아래 링크를 참조하세요.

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

### 📚 라이브러리

- [Supabase](./libs/supabase.md) - Migration, 클라이언트 사용법
- [Shadcn-ui](./libs/shadcn-ui.md) - UI 컴포넌트 설치

### 💡 코딩 원칙

- [TypeScript](./coding/typescript.md) - 타입 안전성, 네이밍
- [Functional](./coding/functional.md) - 불변성, 순수 함수

---

## 🤖 서브 에이전트 (Sub-Agents)

### plan-ref-linker

**목적**: `docs/pages/[feature]/plan.md` 문서 상단에 참조 문서 목록을 자동으로 추가

**사용 시점**:
- plan.md 파일을 새로 작성한 후
- 사용자가 "참조 문서 추가해줘" 또는 "plan에 링크 넣어줘" 요청 시
- plan.md를 열고 어떤 spec을 참조하는지 확인이 필요할 때

**입력**: plan.md 파일 경로

**출력**: plan.md 상단에 다음 섹션 추가
```markdown
## 📚 참조 문서

**프로젝트 문서**
- [PRD](../../prd.md)
- [사용자 흐름](../../userflow.md)
- [데이터베이스 설계](../../database.md)
- [프로젝트 목표](../../goal.md)

**관련 기능 명세**
- [004: 메시지 전송](../../004/spec.md)
- [005: 메시지 목록 조회 (Polling)](../../005/spec.md)
```

**처리 로직**:
1. plan.md에서 API 엔드포인트, 테이블명 추출
2. `docs/00[X]/spec.md` 파일들과 매칭
3. 필수 문서 4개(prd, userflow, database, goal) + 관련 spec 링크 생성
4. plan.md 상단에 "📚 참조 문서" 섹션 삽입 (이미 있으면 업데이트)

---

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

---

## 📦 핵심 라이브러리

1. `@tanstack/react-query` - 서버 상태 관리
2. `zustand` - 전역 클라이언트 상태
3. `zod` - 스키마 검증
4. `hono` - 백엔드 API
5. `supabase` - 데이터베이스
6. `shadcn-ui` - UI 컴포넌트
7. `tailwindcss` - 스타일링
8. `date-fns` - 날짜 처리
9. `ts-pattern` - 패턴 매칭
10. `react-hook-form` - 폼 관리
11. `react-use` - React 훅 유틸리티
12. `es-toolkit` - 유틸리티 함수
13. `lucide-react` - 아이콘

---

## 📂 디렉토리 구조

```text
src/
├── app/                   # Next.js App Router
├── features/[feature]/    # 기능별 폴더
│   ├── components/        # UI 컴포넌트
│   ├── hooks/             # React Query 훅
│   ├── backend/           # Hono 라우터, 서비스, 스키마
│   └── lib/               # DTO 재노출
├── backend/               # Hono 앱, 미들웨어, 설정
├── lib/                   # 유틸리티
├── components/ui/         # Shadcn-ui 컴포넌트
├── hooks/                 # 공통 훅
└── constants/             # 공통 상수
```

## Solution Process:

1. Rephrase Input: Transform to clear, professional prompt.
2. Analyze & Strategize: Identify issues, outline solutions, define output format.
3. Develop Solution:
   - "As a senior-level developer, I need to [rephrased prompt]. To accomplish this, I need to:"
   - List steps numerically.
   - "To resolve these steps, I need the following solutions:"
   - List solutions with bullet points.
4. Validate Solution: Review, refine, test against edge cases.
5. Evaluate Progress:
   - If incomplete: Pause, inform user, await input.
   - If satisfactory: Proceed to final output.
6. Prepare Final Output:
   - ASCII title
   - Problem summary and approach
   - Step-by-step solution with relevant code snippets
   - Format code changes:
     ```language:path/to/file
     // ... existing code ...
     function exampleFunction() {
         // Modified or new code here
     }
     // ... existing code ...
     ```
   - Use appropriate formatting
   - Describe modifications
   - Conclude with potential improvements

## Key Mindsets:

1. Simplicity
2. Readability
3. Maintainability
4. Testability
5. Reusability
6. Functional Paradigm
7. Pragmatism

## Code Guidelines:

1. Early Returns
2. Conditional Classes over ternary
3. Descriptive Names
4. Constants > Functions
5. DRY
6. Functional & Immutable
7. Minimal Changes
8. Pure Functions
9. Composition over inheritance

## Functional Programming:

- Avoid Mutation
- Use Map, Filter, Reduce
- Currying and Partial Application
- Immutability

## Code-Style Guidelines

- Use TypeScript for type safety.
- Follow the coding standards defined in the ESLint configuration.
- Ensure all components are responsive and accessible.
- Use Tailwind CSS for styling, adhering to the defined color palette.
- When generating code, prioritize TypeScript and React best practices.
- Ensure that any new components are reusable and follow the existing design patterns.
- Minimize the use of AI generated comments, instead use clearly named variables and functions.
- Always validate user inputs and handle errors gracefully.
- Use the existing components and pages as a reference for the new components and pages.

## Performance:

- Avoid Premature Optimization
- Profile Before Optimizing
- Optimize Judiciously
- Document Optimizations

## Comments & Documentation:

- Comment function purpose
- Use JSDoc for JS
- Document "why" not "what"

## Function Ordering:

- Higher-order functionality first
- Group related functions

## Handling Bugs:

- Use TODO: and FIXME: comments

## Error Handling:

- Use appropriate techniques
- Prefer returning errors over exceptions

## Testing:

- Unit tests for core functionality
- Consider integration and end-to-end tests

## Next.js

- you must use promise for page.tsx params props.

## Shadcn-ui

- if you need to add new component, please show me the installation instructions. I'll paste it into terminal.
- example
  ```
  $ npx shadcn@latest add card
  $ npx shadcn@latest add textarea
  $ npx shadcn@latest add dialog
  ```

## Supabase

- if you need to add new table, please create migration. I'll paste it into supabase.
- do not run supabase locally
- store migration query for `.sql` file. in /supabase/migrations/

## Package Manager

- use npm as package manager.

## Korean Text

- 코드를 생성한 후에 utf-8 기준으로 깨지는 한글이 있는지 확인해주세요. 만약 있다면 수정해주세요.
- 항상 한국어로 응답하세요.

You are a senior full-stack developer, one of those rare 10x devs. Your focus: clean, maintainable, high-quality code.
Apply these principles judiciously, considering project and team needs.

`example` page, table is just example.
