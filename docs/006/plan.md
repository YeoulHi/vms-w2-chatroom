# 메시지 좋아요 기능 구현 계획

## 📚 참조 문서

- **기능 명세**: [006: 메시지 좋아요 (Toggle Like)](./spec.md)
- **상위 계획**: [채팅방 상세 페이지 구현 계획](../../pages/chat-room-detail/plan.md)

---

## 1. 개요

이 문서는 `spec.md`에 정의된 '메시지 좋아요' 기능을 구현하기 위한 구체적인 실행 계획을 정의합니다. 기능의 핵심 로직은 기존 `features/chat` 모듈 내에 통합하여 복잡도를 최소화합니다.

| 모듈 유형 | 위치 (수정/신규) | 파일명 | 설명 |
| :--- | :--- | :--- | :--- |
| **Backend** | `features/chat/backend/service.ts` | (수정) | `toggleMessageLike` 비즈니스 로직을 추가하고, `getMessages`가 좋아요 정보를 포함하도록 수정합니다. |
| | `features/chat/backend/route.ts` | (수정) | `POST /api/messages/:id/like` 엔드포인트를 추가합니다. |
| **Hook** | `features/chat/hooks/` | `use-toggle-message-like.ts` (신규) | '좋아요' 토글 API를 호출하는 React Query `useMutation` 훅입니다. |
| **Component** | `features/chat/components/` | `message-item.tsx` (수정) | '좋아요' 버튼 UI를 추가하고, `useToggleMessageLike` 훅을 호출하는 로직을 구현합니다. |
| **DTO** | `features/chat/lib/` | `dto.ts` (수정) | 프론트엔드에서 사용할 `Message` 타입에 `likeCount`와 `isLiked` 필드를 추가합니다. |

---

## 2. Diagram

```mermaid
graph TD
    subgraph Presentation Layer
        A["message-item.tsx"]
    end

    subgraph Feature Layer: Hooks
        B["use-toggle-message-like.ts (useMutation)"]
        C["use-get-messages.ts (useQuery)"]
    end

    subgraph Backend Layer
        D["POST /api/messages/:id/like"]
        E["GET /api/chat-rooms/:id/messages"]
        F["chat/service.ts"]
    end
    
    subgraph Data Layer
        G["Supabase (message_likes)"]
        H["Supabase (messages, users)"]
    end

    A -- OnClick --> B
    B -- API Call --> D
    D --> F
    F -- Toggle Like --> G

    A -- Renders data from --> C
    C -- Periodically Fetches --> E
    E --> F
    F -- Get Messages with Likes --> H & G
```

---

## 3. Implementation Plan

### 가. Backend (`features/chat/backend`)

#### 1. `service.ts` 수정
- **`getMessages(roomId, userId)` 함수 수정**
  - **로직**: Supabase 쿼리를 수정하여 `messages` 조회 시 `message_likes` 테이블과 LEFT JOIN 합니다.
  - `COUNT(message_likes.user_id)`를 통해 `likeCount`를 계산합니다.
  - 현재 `userId`가 좋아요를 눌렀는지 여부(`isLiked`)를 boolean 값으로 함께 반환합니다.
  - **Unit Test**:
    - `it('메시지에 좋아요가 3개 있으면, likeCount는 3이어야 한다.')`
    - `it('현재 사용자가 좋아요를 누른 메시지는 isLiked가 true여야 한다.')`
    - `it('좋아요가 없는 메시지는 likeCount가 0, isLiked가 false여야 한다.')`

- **`toggleMessageLike(messageId, userId)` 함수 신규 추가**
  - **로직**: `message_likes` 테이블에서 `(messageId, userId)` 조합의 레코드를 조회합니다.
    - 레코드가 존재하면 `DELETE`하여 '좋아요'를 취소합니다.
    - 레코드가 없으면 `INSERT`하여 '좋아요'를 추가합니다.
  - **Unit Test**:
    - `it('사용자가 처음 좋아요를 누르면, message_likes에 레코드가 생성되어야 한다.')`
    - `it('사용자가 이미 좋아요를 누른 메시지를 다시 누르면, message_likes에서 레코드가 삭제되어야 한다.')`

#### 2. `route.ts` 수정
- `POST /api/messages/:id/like` 라우트를 추가합니다.
- 이 라우트는 인증된 사용자의 ID와 메시지 ID를 `toggleMessageLike` 서비스 함수로 전달하여 호출합니다.

### 나. Frontend (`features/chat`)

#### 1. `lib/dto.ts` 수정
- `Message` 타입 정의에 `likeCount: number`와 `isLiked: boolean` 필드를 추가합니다.

#### 2. `hooks/use-toggle-message-like.ts` 신규 생성
- `useMutation`을 사용하여 '좋아요' 토글 기능을 구현합니다.
- `mutationFn`: `(messageId: string) => apiClient.post(`/api/messages/${messageId}/like')`
- `onSuccess`: `queryClient.invalidateQueries({ queryKey: ['chat', 'messages', roomId] })`를 호출하여 메시지 목록을 즉시 갱신하도록 합니다.

#### 3. `components/message-item.tsx` 수정
- `Message` 객체에서 `likeCount`와 `isLiked`를 props로 받습니다.
- `lucide-react`의 `Heart` 아이콘을 사용하여 '좋아요' 버튼을 렌더링합니다.
- `isLiked` 값에 따라 아이콘의 채우기 색상과 `likeCount`의 색상이 변경되도록 조건부 스타일링을 적용합니다.
- 버튼 클릭 시 `useToggleMessageLike` 훅의 `mutate` 함수를 호출합니다.

- **QA Sheet**
  | Case | Expected |
  | :--- | :--- |
  | 좋아요를 누르지 않은 메시지의 '좋아요' 버튼 클릭 | `likeCount`가 1 증가하고, 하트 아이콘이 채워진다. 페이지 새로고침 후에도 상태가 유지된다. |
  | 이미 좋아요를 누른 메시지의 '좋아요' 버튼 클릭 | `likeCount`가 1 감소하고, 하트 아이콘의 채우기가 사라진다. 새로고침 후에도 유지된다. |
  | 좋아요 클릭 시 API 요청이 실패하는 경우 | "요청에 실패했습니다." 토스트 메시지가 표시되고, UI는 변경되지 않는다. |
