
# 내 메시지 삭제 기능 구현 계획

이 문서는 유스케이스 `008: 내 메시지 삭제` 기능을 구현하기 위한 모듈화 설계 및 구현 계획을 정의합니다.

## 1. 개요

사용자가 자신이 작성한 메시지를 삭제하는 기능을 구현합니다. 프론트엔드에는 확인 모달을 추가하고, 백엔드에는 인가 로직을 포함한 삭제 API를 구현합니다.

| # | 모듈/파일 (위치) | 변경사항 | 설명 |
|---|---|---|---|
| 1 | `alert-dialog.tsx` (UI) | 신규 추가 | `shadcn`을 통해 삭제 확인 모달 컴포넌트 추가 |
| 2 | `useDeleteMessage.ts` (Hook) | 신규 생성 | 메시지 삭제를 위한 `useMutation` 훅 |
| 3 | `MessageItem.tsx` (Component) | 수정 | 내 메시지에만 '삭제' 아이콘 및 확인 모달 로직 추가 |
| 4 | `route.ts` (Backend) | 수정 | `DELETE /api/messages/:id` 라우트 등록 |
| 5 | `service.ts` (Backend) | 수정 | 인가 로직을 포함한 `deleteMessage` 서비스 함수 추가 |

**참고**: `spec.md`는 Hard Delete를 명시하지만, `database.md`는 `deleted_at`을 사용한 Soft Delete를 암시합니다. 이 계획에서는 **spec.md에 따라 Hard Delete로 구현**하지만, 실제 프로젝트에서는 정책 결정이 필요합니다.

## 2. Diagram

```mermaid
sequenceDiagram
    actor User
    participant MI as MessageItem
    participant AD as AlertDialog
    participant UDM as useDeleteMessage
    participant API as Backend API
    participant Svc as Service Logic
    participant DB as Supabase

    User->>MI: 내 메시지의 '삭제' 아이콘 클릭
    MI->>AD: 삭제 확인 모달 열기

    User->>AD: '삭제' 버튼 클릭
    AD->>UDM: deleteMessage 호출 (messageId)

    UDM->>API: DELETE /api/messages/:id
    API->>Svc: deleteMessage(c, messageId)

    Svc->>DB: SELECT user_id FROM messages WHERE id = :id
    DB-->>Svc: message.user_id

    alt 요청 사용자 ID == 메시지 작성자 ID
        Svc->>DB: DELETE FROM messages WHERE id = :id
        DB-->>Svc: 삭제 성공
        Svc-->>API: 200 OK
        API-->>UDM: 성공 응답
        UDM-->>MI: 쿼리 무효화 (목록 새로고침)
        MI-->>User: 메시지 화면에서 사라짐
    else 권한 없음
        Svc-->>API: 403 Forbidden
        API-->>UDM: 에러 응답
        UDM-->>User: "삭제에 실패했습니다" 토스트 표시
    end
```

## 3. Implementation Plan

### 1. `alert-dialog` 컴포넌트 추가

- **Action**: 다음 명령어를 실행하여 `shadcn`의 `alert-dialog` 컴포넌트를 프로젝트에 추가합니다.

  ```bash
  npx shadcn@latest add alert-dialog
  ```

### 2. `src/features/chat/hooks/useDeleteMessage.ts` (New)

- **구현**
    - `useMutation`을 사용하여 메시지 삭제를 처리하는 훅을 생성합니다.
    - `mutationFn`: `messageId`를 인자로 받아 `apiClient.delete(`/api/messages/${messageId}`)`를 호출합니다.
    - `onSuccess`: `queryClient.invalidateQueries({ queryKey: ['chat', 'messages', roomId] })`를 실행하여 메시지 목록을 갱신합니다.
    - `onError`: `toast`를 사용하여 "삭제에 실패했습니다."와 같은 에러 메시지를 사용자에게 표시합니다.

### 3. `src/features/chat/components/MessageItem.tsx` (Modify)

- **구현**
    - `useDeleteMessage` 훅을 호출하여 `mutate` 함수를 가져옵니다.
    - `isCurrentUserMessage`가 `true`일 때만 '삭제' 아이콘(`Trash2`)을 렌더링합니다.
    - `AlertDialog` 컴포넌트를 사용하여 `MessageItem`을 감쌉니다.
        - '삭제' 아이콘은 `AlertDialogTrigger`가 됩니다.
        - `AlertDialogContent`에는 "정말로 이 메시지를 삭제하시겠습니까?"와 같은 확인 문구를 표시합니다.
        - `AlertDialogAction`의 `onClick` 이벤트에서 `deleteMessage(message.id)`를 호출합니다.

- **QA Sheet**
    - [ ] 내가 작성한 메시지에만 '삭제' 아이콘이 표시되는가?
    - [ ] 다른 사람이 작성한 메시지에는 '삭제' 아이콘이 보이지 않는가?
    - [ ] '삭제' 아이콘을 클릭하면 확인 모달이 나타나는가?
    - [ ] 모달에서 '취소'를 누르면 아무 일도 일어나지 않는가?
    - [ ] 모달에서 '삭제'를 누르면 메시지가 목록에서 사라지는가?
    - [ ] 삭제 후 다른 사용자에게도 해당 메시지가 보이지 않는가? (Polling 확인)

### 4. `src/features/chat/backend/route.ts` (Modify)

- **구현**
    - `messagesRouter`에 `DELETE` 핸들러를 추가합니다.
    - `messagesRouter.delete('/:id', requireAuth(), async (c) => { ... })`
    - 핸들러 내에서 `c.req.param('id')`로 메시지 ID를 가져옵니다.
    - `deleteMessage` 서비스 함수를 호출하고 결과를 반환합니다. (성공 시 200 OK, 실패 시 에러 미들웨어에서 처리)

### 5. `src/features/chat/backend/service.ts` (Modify)

- **`deleteMessage` 함수 추가**
    - `async function deleteMessage(c: AppContext, messageId: string)` 시그니처로 함수를 생성합니다.
    - **인가(Authorization)**:
        1. `supabase.from('messages').select('user_id').eq('id', messageId).single()`로 메시지 작성자를 조회합니다.
        2. 메시지가 없으면 `HTTPException(404, ...)`을 던집니다.
        3. `c.get('user').id` (요청자)와 조회된 `user_id` (작성자)를 비교합니다.
        4. 일치하지 않으면 `HTTPException(403, { message: 'Forbidden' })`을 던집니다.
    - **삭제(Deletion)**:
        1. 인가가 통과되면 `supabase.from('messages').delete().eq('id', messageId)`를 실행합니다.
        2. DB 에러 발생 시 `HTTPException(500, ...)`을 던집니다.
        3. 성공 시 `{ success: true }`를 반환합니다.

- **Unit Test (Business Logic)**
    - **Case 1: 성공적인 삭제**
        - **Given**: 요청 사용자와 메시지 작성자가 동일함
        - **When**: `deleteMessage` 호출
        - **Then**: Supabase `delete`가 호출되어야 함
        - **And**: 에러가 발생하지 않아야 함
    - **Case 2: 권한 없는 삭제 시도**
        - **Given**: 요청 사용자와 메시지 작성자가 다름
        - **When**: `deleteMessage` 호출
        - **Then**: `HTTPException`이 발생해야 함 (status code: 403)
        - **And**: Supabase `delete`는 호출되지 않아야 함
