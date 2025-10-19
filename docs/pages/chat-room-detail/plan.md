# `/chat-rooms/[id]` 페이지 구현 계획

이 문서는 채팅방 상세 페이지의 메시지 조회 및 전송 기능 구현을 위한 모듈화 설계를 정의합니다.

---

### 1. 개요

| 모듈 이름 | 위치 | 설명 |
| :--- | :--- | :--- |
| `useMessagesQuery` | `src/features/messages/hooks/useMessagesQuery.ts` | `react-query`의 `useQuery`를 사용해 특정 채팅방의 메시지 목록을 주기적으로(polling) 가져오는 커스텀 훅. |
| `useSendMessageMutation` | `src/features/messages/hooks/useSendMessageMutation.ts` | `react-query`의 `useMutation`을 사용해 새 메시지를 전송하는 커스텀 훅. |
| `MessageBubble` | `src/features/messages/components/MessageBubble.tsx` | 단일 메시지를 표시하는 컴포넌트. 본인/타인 여부에 따라 다른 스타일을 적용. |
| `MessageList` | `src/features/messages/components/MessageList.tsx` | 메시지 목록을 렌더링하고, 새 메시지 수신 시 자동 스크롤 기능을 담당. |
| `MessageInputForm` | `src/features/messages/components/MessageInputForm.tsx` | 메시지 입력을 위한 폼 컴포넌트. |
| `/chat-rooms/[id]` | `src/app/(protected)/chat-rooms/[id]/page.tsx` | 채팅방 상세 페이지의 진입점. 위의 컴포넌트들을 조합하여 페이지를 구성. |

---

### 2. Diagram

```mermaid
graph TD
    subgraph "Page: /chat-rooms/[id]"
        A["page.tsx"] --> B["Header"];
        A --> C["MessageList.tsx"];
        A --> D["MessageInputForm.tsx"];
    end

    subgraph "Hooks"
        E["useMessagesQuery.ts (polling)"];
        H["useSendMessageMutation.ts"];
    end

    subgraph "Components"
        G["MessageBubble.tsx"];
    end

    C -- "fetches data" --> E;
    E -- "GET /api/chat-rooms/:id/messages" --> F[API];
    C --> G;

    D -- "submits form" --> H;
    H -- "POST /api/chat-rooms/:id/messages" --> F;
    H -- "onSuccess: invalidates" --> E;
```

---

### 3. Implementation Plan

#### 가. `useMessagesQuery.ts` (Polling Hook)
- **구현 계획**
  - `useQuery`를 사용하며, `queryKey`는 `['messages', chatroomId]`로 설정.
  - `queryFn`에서 `api-client`를 통해 `/api/chat-rooms/:id/messages`를 호출.
  - `refetchInterval: 1500` (1.5초) 옵션을 설정하여 Polling을 구현.
- **Unit Test**
  - `it('주기적으로 메시지 목록을 가져와야 한다')`
  - `it('데이터 조회 실패 시 에러를 처리해야 한다')`

#### 나. `useSendMessageMutation.ts` (Mutation Hook)
- **구현 계획**
  - `useMutation`을 사용해 `/api/chat-rooms/:id/messages`로 `POST` 요청을 보내는 함수를 구현.
  - `onSuccess` 콜백에서 `queryClient.invalidateQueries({ queryKey: ['messages', chatroomId] })`를 호출하여 메시지 목록이 즉시 갱신되도록 유도.
- **Unit Test**
  - `it('메시지 전송 API 호출 성공 시, 메시지 쿼리를 무효화해야 한다')`

#### 다. `MessageBubble.tsx` (Component)
- **구현 계획**
  - `useCurrentUser` 훅으로 현재 사용자 정보를 가져온다.
  - 메시지 객체의 `userId`와 현재 사용자 ID를 비교하여 본인/타인 메시지 스타일(정렬, 배경색 등)을 동적으로 적용.
  - `date-fns` 라이브러리를 사용하여 메시지 생성 시간을 상대 시간(예: '5분 전')으로 표시.
- **QA Sheet**
  - **Case**: 내가 보낸 메시지 렌더링. **Expected**: 우측에 정렬되어 표시된다.
  - **Case**: 다른 사용자가 보낸 메시지 렌더링. **Expected**: 좌측에 사용자 닉네임과 함께 정렬되어 표시된다.

#### 라. `MessageList.tsx` (Component)
- **구현 계획**
  - `useMessagesQuery`를 호출하여 메시지 목록과 상태(loading, error)를 가져온다.
  - 로딩 중일 경우 스켈레톤 UI를, 에러 발생 시 에러 메시지를 표시.
  - `useRef`로 스크롤 대상 div를 참조하고, `useEffect`를 사용해 메시지 목록의 길이가 변경될 때마다 스크롤을 맨 아래로 이동시킨다.
- **QA Sheet**
  - **Case**: 페이지 첫 진입 시. **Expected**: 메시지 목록이 표시되고 스크롤이 맨 아래에 위치한다.
  - **Case**: 새로운 메시지 수신 시. **Expected**: 목록이 갱신되고 스크롤이 자동으로 맨 아래로 이동한다.

#### 마. `MessageInputForm.tsx` (Component)
- **구현 계획**
  - `react-hook-form`으로 메시지 입력 필드의 상태를 관리.
  - `useSendMessageMutation` 훅을 사용해 폼을 제출.
  - `onSubmit` 성공 시 `reset()` 함수를 호출하여 입력 필드를 비운다.
- **QA Sheet**
  - **Case**: 내용을 입력하지 않고 '전송' 클릭. **Expected**: 아무 동작도 하지 않는다.
  - **Case**: 내용 입력 후 '전송' 클릭. **Expected**: 입력창이 비워지고, 잠시 후 메시지 목록에 새 메시지가 나타난다.

#### 바. `/app/(protected)/chat-rooms/[id]/page.tsx` (Page)
- **구현 계획**
  - `next/navigation`의 `useParams`를 사용해 URL에서 `id`(chatroomId)를 추출.
  - 페이지 상단에 뒤로가기 버튼과 채팅방 이름을 표시하는 헤더를 구현.
  - 페이지 본문에 `MessageList` 컴포넌트를, 하단에 `MessageInputForm` 컴포넌트를 배치.
