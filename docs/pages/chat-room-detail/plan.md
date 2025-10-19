# 채팅방 상세 페이지 구현 계획

## 📚 참조 문서 및 컨텍스트

이 문서는 채팅방 상세 페이지의 구체적인 구현 계획을 다룹니다. 페이지의 핵심 기능인 **메시지 목록 조회(Polling)**와 **메시지 전송**은 아래의 상위 기획 및 명세 문서를 기반으로 설계되었습니다.

**프로젝트 문서**
- [PRD](../../prd.md)
- [사용자 흐름](../../userflow.md)
- [데이터베이스 설계](../../database.md)

**관련 기능 명세**
- [004: 메시지 전송](../../004/spec.md)
- [005: 메시지 목록 조회 (Polling)](../../005/spec.md)

**유사 기능 참조**
- `src/features/example` 디렉토리의 파일 구조는 본 채팅 기능의 `backend`, `components`, `hooks` 구현 시 참고할 수 있는 좋은 예시입니다.

---

이 문서는 채팅방 상세 페이지의 기능 구현을 위한 모듈화 설계와 구체적인 실행 계획을 정의합니다.

---

## 1. 개요

채팅방 상세 페이지는 메시지 목록 조회(Polling)와 메시지 전송 기능을 중심으로, `features/chat` 도메인에 관련 로직을 집중시켜 구현합니다.

| 모듈 유형 | 위치 | 파일명 | 설명 |
| :--- | :--- | :--- | :--- |
| **Presentation** | `app/(protected)/chat-rooms/[id]` | `page.tsx` | 채팅방 상세 페이지의 레이아웃과 UI를 구성합니다. |
| **Component** | `features/chat/components` | `MessageList.tsx` | 메시지 목록을 렌더링하는 컴포넌트입니다. |
| | | `MessageItem.tsx` | 개별 메시지 UI(프로필, 내용, 시간)를 담당합니다. |
| | | `MessageInput.tsx` | 메시지 입력 및 전송 폼 컴포넌트입니다. |
| **Hook** | `features/chat/hooks` | `useGetMessages.ts` | 메시지 목록을 주기적으로 폴링하는 React Query 훅입니다. |
| | | `useCreateMessage.ts` | 새로운 메시지를 전송하는 React Query 훅입니다. |
| **Backend** | `features/chat/backend` | `route.ts` | `/api/chat-rooms/:id/messages` 엔드포인트를 정의합니다. |
| | | `service.ts` | Supabase와 통신하여 메시지 CRUD 비즈니스 로직을 처리합니다. |
| | | `schema.ts` | 메시지 관련 데이터의 Zod 스키마를 정의합니다. |
| | | `error.ts` | 채팅 기능 관련 커스텀 에러 코드를 정의합니다. |
| **DTO** | `features/chat/lib` | `dto.ts` | 백엔드 스키마를 프론트엔드에서 사용하도록 재노출합니다. |

---

## 2. Diagram

```mermaid
graph TD
    subgraph Presentation Layer
        A["/chat-rooms/[id]/page.tsx"]
    end

    subgraph Feature Layer: Chat
        B["components/MessageList.tsx"]
        C["components/MessageInput.tsx"]
        D["hooks/useGetMessages.ts"]
        E["hooks/useCreateMessage.ts"]
    end

    subgraph Backend Layer
        F["backend/route.ts"]
        G["backend/service.ts"]
        H["backend/schema.ts"]
    end
    
    subgraph Shared Layer
        I["lib/remote/api-client.ts"]
        J["lib/supabase/client.ts"]
    end

    A --> B & C
    B --> D
    C --> E
    D & E --> I
    I --> F
    F --> G
    G --> J & H
```

---

## 3. Implementation Plan

### 가. Backend (`features/chat/backend`)

#### 1. `schema.ts`
- `MessageSchema`: `messages` 테이블 스키마 기반으로 작성. `users` 테이블과 join한 사용자 정보(닉네임) 포함.
- `CreateMessageSchema`: `content` 필드(non-empty string)를 포함하는 요청 body 스키마.

#### 2. `service.ts`
- **`getMessages(roomId)`**
  - Supabase 클라이언트를 사용하여 `messages` 테이블에서 `chatroom_id`가 일치하는 모든 메시지를 조회합니다.
  - `users` 테이블과 `user_id`를 기준으로 join하여 작성자 닉네임을 함께 가져옵니다.
  - `created_at`을 기준으로 오름차순 정렬합니다.
- **`createMessage(roomId, userId, content)`**
  - Supabase 클라이언트를 사용하여 `messages` 테이블에 새로운 메시지를 삽입합니다.

- **Unit Test (단위 테스트)**
  - `getMessages`: 특정 채팅방 ID로 조회 시, 예상되는 메시지 목록과 사용자 정보가 반환되는지 검증.
  - `createMessage`: 메시지 생성 후, 해당 메시지가 DB에 정상적으로 삽입되었는지 검증.
  - `createMessage`: 비어있는 `content`로 메시지 생성 시도 시, 에러가 발생하는지 검증.

#### 3. `route.ts`
- `GET /api/chat-rooms/:id/messages`: `service.getMessages` 호출.
- `POST /api/chat-rooms/:id/messages`: `service.createMessage` 호출. Zod 미들웨어로 `CreateMessageSchema` 검증.

### 나. Frontend (`features/chat/`)

#### 1. `hooks/useGetMessages.ts`
- `useQuery`를 사용하여 `apiClient.get`으로 메시지 목록을 가져옵니다.
- `queryKey`: `['chat', 'messages', roomId]`
- `refetchInterval`: 2000 (2초)으로 설정하여 Polling을 구현합니다.
- `staleTime`: 1000 (1초)

#### 2. `hooks/useCreateMessage.ts`
- `useMutation`을 사용하여 `apiClient.post`로 새 메시지를 전송합니다.
- `onSuccess` 콜백에서 `queryClient.invalidateQueries`를 호출하여 `['chat', 'messages', roomId]` 쿼리를 무효화하고 즉시 갱신을 유도합니다.

#### 3. `components/MessageInput.tsx`
- `react-hook-form`을 사용하여 폼 상태를 관리합니다.
- 전송 버튼은 `formState.isValid`가 `true`일 때만 활성화됩니다.
- 폼 제출 시 `useCreateMessage` 훅의 `mutate` 함수를 호출합니다.

- **QA Sheet**
  | Case | Expected |
  | :--- | :--- |
  | 입력창이 비어있을 때 | '전송' 버튼이 비활성화된다. |
  | 메시지 입력 후 '전송' 클릭 | 입력창이 초기화되고, 메시지 목록이 즉시 갱신된다. |
  | 메시지 전송 실패 시 | "메시지 전송에 실패했습니다." 토스트가 표시된다. |

#### 4. `components/MessageList.tsx` & `MessageItem.tsx`
- `useGetMessages` 훅으로 가져온 데이터를 `MessageItem` 컴포넌트 배열로 렌더링합니다.
- `MessageItem`은 사용자 닉네임, 메시지 내용, `date-fns`를 사용해 포맷된 전송 시간을 표시합니다.
- 메시지 목록이 길어질 경우를 대비해, 최하단으로 자동 스크롤되는 기능을 구현합니다 (`react-use`의 `useIntersection` 또는 `ref` 활용).

- **QA Sheet**
  | Case | Expected |
  | :--- | :--- |
  | 페이지 첫 진입 시 | 메시지 목록이 시간순으로 정렬되어 표시된다. |
  | 새로운 메시지 수신 시 | 목록 최하단에 새 메시지가 추가되고, 스크롤이 맨 아래로 이동한다. |
  | 메시지 로딩 중일 때 | 스켈레톤 UI 또는 로딩 스피너가 표시된다. |
  | 메시지 조회 실패 시 | "메시지를 불러오는데 실패했습니다." 메시지가 표시된다. |

### 다. Presentation (`app/(protected)/chat-rooms/[id]/page.tsx`)

- `useParams`로 채팅방 `id`를 가져옵니다.
- `MessageList`와 `MessageInput` 컴포넌트를 조합하여 페이지 UI를 구성합니다.
- 페이지 전체에 대한 에러 바운더리 및 로딩 상태 처리를 담당합니다.