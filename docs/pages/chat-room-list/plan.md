# 채팅방 목록 페이지 구현 계획

## 📚 참조 문서

**프로젝트 문서**
- [PRD](../../prd.md)
- [사용자 흐름](../../userflow.md)
- [데이터베이스 설계](../../database.md)
- [프로젝트 목표](../../goal.md)

**관련 기능 명세**
- [002: 기존 사용자 로그인](../../002/spec.md)
- [003: 채팅방 생성](../../003/spec.md)

---

## 1. 개요

채팅방 목록 페이지(`/chatrooms`)는 사용자가 로그인 후 처음 마주하는 페이지입니다. 이 페이지는 모든 채팅방을 조회하고, 새로운 채팅방을 생성하는 기능을 제공합니다.

| 모듈 유형 | 위치 | 이름 | 설명 |
| :--- | :--- | :--- | :--- |
| **Page** | `src/app/(protected)/chatrooms/` | `page.tsx` | 채팅방 목록 페이지의 진입점. `ChatRoomList`와 `CreateChatRoomDialog`를 포함. |
| **Component** | `src/features/chat-room/components/` | `chat-room-list.tsx` | 채팅방 목록을 가져와 그리드 형태로 표시. |
| **Component** | `src/features/chat-room/components/` | `chat-room-card.tsx` | 단일 채팅방 정보를 표시하는 카드 UI. |
| **Component** | `src/features/chat-room/components/` | `create-chat-room-dialog.tsx` | 채팅방 생성 폼을 담고 있는 모달 컴포넌트. |
| **Component** | `src/components/layout/` | `header.tsx` | 사용자 정보와 로그아웃 버튼을 포함하는 공통 헤더. |
| **Hook** | `src/features/chat-room/hooks/` | `use-get-chat-rooms.ts` | `GET /api/chatrooms` API를 호출하여 채팅방 목록을 가져오는 React Query 훅. |
| **Hook** | `src/features/chat-room/hooks/` | `use-create-chat-room.ts` | `POST /api/chatrooms` API를 호출하여 새 채팅방을 생성하는 React Query 훅. |
| **Backend** | `src/features/chat-room/backend/` | `route.ts` | 채팅방 관련 API (`/api/chatrooms`) 라우트를 정의. |
| **Backend** | `src/features/chat-room/backend/` | `service.ts` | DB와 상호작용하여 채팅방 목록 조회 및 생성을 처리하는 비즈니스 로직. |
| **Backend** | `src/features/chat-room/backend/` | `schema.ts` | 채팅방 생성 요청 및 응답에 대한 Zod 스키마 정의. |

---

## 2. Diagram

```mermaid
graph TD
    subgraph "Presentation Layer"
        A["/chatrooms/page.tsx"]
        B["chat-room-list.tsx"]
        C["create-chat-room-dialog.tsx"]
        D["header.tsx"]
        E["chat-room-card.tsx"]
    end

    subgraph "Feature Layer (Hooks)"
        F["use-get-chat-rooms.ts"]
        G["use-create-chat-room.ts"]
    end

    subgraph "Backend Layer (API)"
        H["/api/chatrooms"]
    end

    subgraph "Backend Layer (Business Logic)"
        I["chat-room/service.ts"]
    end

    subgraph "Data Layer"
        J["Supabase (chatrooms, users)"]
    end

    A --> B
    A --> C
    A --> D
    B --> F
    B --> E
    C --> G
    F --> H
    G --> H
    H --> I
    I --> J
```

---

## 3. Implementation Plan

### ⚙️ 사전 준비

다음 `shadcn/ui` 컴포넌트를 설치해야 합니다.

```bash
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add form
```

### Step 1: Backend 구현 (`/features/chat-room/backend`)

1.  **`schema.ts`**:
    - `CreateChatRoomSchema`: `name` (string, non-empty)을 포함하는 Zod 스키마.
    - `ChatRoomSchema`: `id`, `name`, `createdAt` 및 생성자 정보(`creator: { id, nickname }`)를 포함하는 응답 스키마.
    - `ChatRoomListResponseSchema`: `ChatRoomSchema`의 배열.

2.  **`service.ts`**:
    - `getChatRooms(supabase)`:
        - `chatrooms` 테이블과 `users` 테이블을 `creator_id`로 JOIN.
        - `chatrooms.id`, `chatrooms.name`, `chatrooms.created_at`, `users.id`, `users.nickname`을 선택.
        - 결과를 `ChatRoomListResponseSchema` 형태로 가공하여 반환.
    - `createChatRoom(supabase, { name, creatorId })`:
        - `chatrooms` 테이블에 새로운 레코드를 삽입.
        - 생성된 채팅방 정보를 반환.

3.  **`route.ts`**:
    - `GET /api/chatrooms`: `getChatRooms` 서비스를 호출하여 모든 채팅방 목록을 반환.
    - `POST /api/chatrooms`:
        - 요청 body를 `CreateChatRoomSchema`로 검증.
        - 인증된 사용자의 ID를 `creatorId`로 사용.
        - `createChatRoom` 서비스를 호출하여 채팅방을 생성하고 `201 Created` 상태 코드로 응답.

### Step 2: Frontend Hooks 구현 (`/features/chat-room/hooks`)

1.  **`use-get-chat-rooms.ts`**:
    - `useQuery` 훅 사용.
    - Query Key: `['chat-rooms', 'list']`.
    - Query Function: `apiClient.get('/api/chatrooms')`를 호출하여 `ChatRoomListResponseSchema` 타입의 데이터를 가져옴.

2.  **`use-create-chat-room.ts`**:
    - `useMutation` 훅 사용.
    - Mutation Function: `apiClient.post('/api/chatrooms', { name })` 호출.
    - `onSuccess` 콜백: `queryClient.invalidateQueries({ queryKey: ['chat-rooms', 'list'] })`를 실행하여 채팅방 목록을 갱신.

### Step 3: Presentation Layer 구현

1.  **`header.tsx` (`/components/layout/`)**:
    - `useCurrentUser` 훅을 사용하여 현재 사용자 정보를 가져옴.
    - 사용자 닉네임과 프로필 이미지를 표시.
    - 로그아웃 버튼을 포함. (로그아웃 기능은 `auth` feature에서 구현된 것을 사용)

2.  **`chat-room-card.tsx`**:
    - `ChatRoomSchema` 타입의 `chatroom` 객체를 props로 받음.
    - `Card` 컴포넌트를 사용하여 채팅방 이름, 생성자 닉네임, 생성 날짜(`date-fns`로 포맷)를 표시.
    - 클릭 시 `/chat-rooms/[id]`로 이동하는 `Link`로 감쌈.

3.  **`chat-room-list.tsx`**:
    - `use-get-chat-rooms` 훅을 호출.
    - 로딩 상태: 스켈레톤 UI 표시.
    - 에러 상태: 에러 메시지 표시.
    - 성공 상태:
        - 받아온 채팅방 목록을 3열 그리드로 매핑.
        - 각 아이템에 `ChatRoomCard` 컴포넌트를 사용.
        - 채팅방이 없을 경우 "채팅방이 없습니다. 새로 만들어보세요." 메시지 표시.

4.  **`create-chat-room-dialog.tsx`**:
    - `Dialog`, `DialogTrigger`, `DialogContent` 등 `shadcn/ui` 컴포넌트 사용.
    - `DialogTrigger`는 `+ 채팅방 추가하기` 버튼.
    - `DialogContent` 내부에 `react-hook-form`과 `zod`를 사용한 폼을 렌더링.
    - 폼은 `name` 입력 필드와 '추가', '취소' 버튼으로 구성.
    - 폼 제출 시 `use-create-chat-room` 뮤테이션을 실행.
    - 뮤테이션 성공 시 모달을 닫고 사용자에게 토스트 메시지 표시.

5.  **`page.tsx` (`/app/(protected)/chatrooms/`)**:
    - 페이지의 기본 레이아웃을 구성.
    - `Header` 컴포넌트를 상단에 배치.
    - 메인 콘텐츠 영역에 `ChatRoomList` 컴포넌트와 `CreateChatRoomDialog`의 트리거 버튼을 배치.

---

## 4. QA Sheet

### `chat-room-list.tsx`

| # | 시나리오 | 기대 결과 | 확인 |
|---|---|---|---|
| 1 | 페이지 첫 로드 시 | 스켈레톤 UI가 잠시 표시된 후 채팅방 목록이 나타난다. | ☐ |
| 2 | 채팅방이 하나도 없을 때 | "채팅방이 없습니다." 메시지가 표시된다. | ☐ |
| 3 | 채팅방 목록이 7개일 때 | 3열 그리드로 3줄에 걸쳐 표시된다 (3, 3, 1). | ☐ |
| 4 | API 요청 실패 시 | "채팅방 목록을 불러오는데 실패했습니다." 메시지가 표시된다. | ☐ |
| 5 | 채팅방 카드 클릭 시 | `/chat-rooms/[id]` 경로로 정상적으로 이동한다. | ☐ |

### `create-chat-room-dialog.tsx`

| # | 시나리오 | 기대 결과 | 확인 |
|---|---|---|---|
| 1 | '+ 채팅방 추가하기' 버튼 클릭 | 채팅방 생성 모달이 정상적으로 열린다. | ☐ |
| 2 | 이름을 입력하지 않고 '추가' 클릭 | "채팅방 이름을 입력해주세요." 오류 메시지가 필드 하단에 표시된다. | ☐ |
| 3 | 이름을 입력하고 '추가' 클릭 | 모달이 닫히고, 채팅방 목록이 갱신되며, "채팅방이 생성되었습니다." 토스트가 뜬다. | ☐ |
| 4 | API 요청 실패 시 | "채팅방 생성에 실패했습니다." 토스트가 뜨고 모달은 닫히지 않는다. | ☐ |
| 5 | '취소' 버튼 또는 `Esc` 키 입력 | 모달이 정상적으로 닫힌다. | ☐ |
