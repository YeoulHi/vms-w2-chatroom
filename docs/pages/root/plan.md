# `/` 페이지 구현 계획

이 문서는 루트 페이지(`/`)의 로그인 및 회원가입 기능을 구현하기 위한 모듈화 설계를 정의합니다.

---

### 1. 개요

| 모듈 이름 | 위치 | 설명 |
| :--- | :--- | :--- |
| `authSchema` | `src/features/auth/lib/schema.ts` | Zod를 사용한 로그인/회원가입 폼 유효성 검증 스키마. |
| `useAuthMutation` | `src/features/auth/hooks/useAuthMutation.ts` | `react-query`의 `useMutation`을 사용해 로그인/회원가입 API를 호출하는 커스텀 훅. |
| `AuthForm` | `src/features/auth/components/AuthForm.tsx` | 로그인과 회원가입 폼 UI를 포함하는 클라이언트 컴포넌트. | 
| `/app/page.tsx` | `src/app/page.tsx` | 루트 페이지. `AuthForm`을 렌더링하고, 이미 인증된 사용자를 리디렉션. |

---

### 2. Diagram

```mermaid
graph TD
    A["/app/page.tsx"] --> B["AuthForm.tsx"];
    B -- "폼 상태 관리" --> C["react-hook-form"];
    B -- "유효성 검증" --> D["authSchema.ts (zod)"];
    B -- "API 호출" --> E["useAuthMutation.ts"];
    E -- "서버 상태 관리" --> F["@tanstack/react-query"];
    E -- "API 요청" --> G["api-client.ts"];
    G -- "HTTP 요청" --> H["Backend API"];
    E -- "성공 시 컨텍스트 업데이트" --> I["CurrentUserContext"];
```

---

### 3. Implementation Plan

#### 가. `authSchema.ts` (Zod Schema)
- **구현 계획**
  - `signupSchema`를 정의: `email`, `nickname`(최대 20자, 영문/숫자/한글), `password`(최소 8자, 영문/숫자/특수문자 조합) 필드 및 유효성 규칙 포함.
  - `loginSchema`를 정의: `email`, `password` 필드 및 유효성 규칙 포함.
- **Unit Test**: `react-hook-form`과 통합하여 폼 제출 시 스키마가 올바르게 작동하는지 확인.

#### 나. `useAuthMutation.ts` (React Query Hook)
- **구현 계획**
  - `useMutation`을 사용하여 로그인/회원가입 API(`POST /api/auth/login`, `POST /api/auth/signup`)를 각각 호출하는 함수를 구현.
  - `onSuccess` 콜백에서 `CurrentUserContext`를 업데이트하고, `next/navigation`의 `useRouter`를 사용해 `/chatrooms`로 리디렉션.
  - `onError` 콜백에서 `docs/error.md` 정책에 따라 에러 코드를 분기 처리하고, `use-toast` 훅을 사용해 사용자에게 피드백을 표시.
- **Unit Test**
  - `it('회원가입 API 호출 성공 시 컨텍스트를 업데이트하고 리디렉션해야 한다')`
  - `it('로그인 API 호출 성공 시 컨텍스트를 업데이트하고 리디렉션해야 한다')`
  - `it('로그인 실패 시 AUTH_INVALID_CREDENTIALS 에러를 처리해야 한다')`
  - `it('회원가입 실패 시 이메일 중복 에러를 처리해야 한다')`

#### 다. `AuthForm.tsx` (Presentation Component)
- **구현 계획**
  - `shadcn/ui`의 `<Tabs>` 컴포넌트를 사용해 "로그인"과 "회원가입" 폼을 전환하는 UI를 구현.
  - `react-hook-form`의 `useForm`과 `zodResolver`를 사용해 `authSchema`와 폼을 연동.
  - `useAuthMutation` 훅을 호출하여 `mutate` 함수를 가져오고, 폼의 `onSubmit` 이벤트에 바인딩.
  - `shadcn/ui`의 `<Input>`, `<Label>`, `<Button>`, `<Form>` 관련 컴포넌트를 사용해 폼 UI를 구성.
  - 폼 필드별 유효성 검증 에러 메시지를 화면에 표시.
- **QA Sheet**
  - **Case**: 로그인/회원가입 탭 전환. **Expected**: 해당 폼 필드들이 정상적으로 표시된다.
  - **Case**: 회원가입 시 유효하지 않은 이메일 입력 후 제출. **Expected**: 이메일 필드 하단에 에러 메시지가 표시된다.
  - **Case**: 이미 가입된 이메일로 회원가입 시도. **Expected**: "이미 사용 중인 이메일입니다." 토스트 메시지가 표시된다.
  - **Case**: 로그인 성공. **Expected**: `/chatrooms` 페이지로 이동한다.
  - **Case**: 잘못된 비밀번호로 로그인 시도. **Expected**: "이메일 또는 비밀번호를 확인해주세요." 토스트 메시지가 표시된다.

#### 라. `/app/page.tsx` (Page Component)
- **구현 계획**
  - 기존에 있을 수 있는 플레이스홀더 코드를 제거.
  - `features/auth/hooks/useCurrentUser` 훅을 사용해 현재 사용자 로그인 상태를 확인.
  - 만약 로그인 상태라면, `useEffect` 내에서 `/chatrooms`로 리디렉션하는 로직을 추가.
  - 로그인 상태가 아니라면, `<AuthForm />` 컴포넌트를 렌더링.
