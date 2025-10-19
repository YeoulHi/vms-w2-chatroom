
# 메시지 답장 기능 구현 계획

이 문서는 유스케이스 `007: 메시지 답장` 기능을 구현하기 위한 모듈화 설계 및 구현 계획을 정의합니다.

## 1. 개요

메시지 답장 기능을 위해 기존 `chat` feature에 새로운 상태 관리 로직과 UI를 추가하고, 백엔드 API를 확장합니다.

| # | 모듈/파일 (위치) | 변경사항 | 설명 |
|---|---|---|---|
| 1 | `ReplyContext.tsx` (New) | 신규 생성 | 답장할 메시지 상태를 관리하는 React Context |
| 2 | `chat-room/[id]/page.tsx` (Modify) | 수정 | `ReplyProvider`로 채팅 관련 컴포넌트를 감싸 컨텍스트를 제공 |
| 3 | `MessageItem.tsx` (Modify) | 수정 | '답장' 아이콘 추가 및 부모 메시지 렌더링 로직 추가 |
| 4 | `MessageInput.tsx` (Modify) | 수정 | 답장 중인 메시지 UI 표시 및 전송 시 `parent_message_id` 전달 |
| 5 | `useCreateMessage.ts` (Modify) | 수정 | `parent_message_id`를 API 요청에 포함하도록 훅 수정 |
| 6 | `useGetMessages.ts` (Modify) | 수정 | 부모 메시지 정보를 함께 조회하도록 Supabase 쿼리 수정 |
| 7 | `schema.ts` (Modify) | 수정 | `CreateMessageSchema`에 `parent_message_id` 추가 및 응답 스키마 수정 |
| 8 | `service.ts` (Modify) | 수정 | 메시지 생성 시 `parent_message_id`를 DB에 저장하는 로직 추가 |
| 9 | `dto.ts` (Modify) | 수정 | 변경된 백엔드 스키마와 타입을 프론트엔드에 재노출 |

## 2. Diagram

```mermaid
sequenceDiagram
    actor User
    participant MI as MessageItem
    participant RC as ReplyContext
    participant MIn as MessageInput
    participant UCM as useCreateMessage
    participant UGM as useGetMessages
    participant API as Backend API
    participant DB as Supabase

    User->>MI: '답장' 아이콘 클릭
    MI->>RC: 답장할 메시지 상태 업데이트 (setReplyingTo)

    MIn->>RC: 답장 상태 구독 (useContext)
    MIn-->>User: 답장할 메시지 정보 표시

    User->>MIn: 답장 내용 입력 후 '전송'
    MIn->>UCM: createMessage 호출 (content, parent_message_id 포함)
    UCM->>API: POST /api/chat-rooms/:id/messages
    API->>DB: INSERT INTO messages (..., parent_message_id)
    DB-->>API: 생성 성공
    API-->>UCM: 201 Created

    UCM-->>UGM: 쿼리 무효화 (invalidateQueries)
    UGM->>API: GET /api/chat-rooms/:id/messages
    API->>DB: SELECT ... JOIN parent_message
    DB-->>API: 답장 포함된 메시지 목록 반환
    API-->>UGM: 데이터 반환
    UGM-->>MI: 새 메시지 목록 렌더링
    MI-->>User: 답장 메시지 및 원본 미리보기 표시
```

## 3. Implementation Plan

### 1. `src/features/chat/context/ReplyContext.tsx` (New)

- **구현**
    - `React.createContext`를 사용하여 `ReplyContext`를 생성합니다.
    - Context는 `{ replyingTo: TMessageWithUser | null, setReplyingTo: (message: TMessageWithUser | null) => void }` 형태의 값을 가집니다.
    - `ReplyProvider` 컴포넌트는 `useState`를 사용하여 `replyingTo` 상태를 관리하고, 이를 Context의 `value`로 제공합니다.
    - `useReply` 커스텀 훅을 만들어 Context를 쉽게 사용할 수 있도록 합니다.

### 2. `src/app/(protected)/chat-rooms/[id]/page.tsx` (Modify)

- **구현**
    - 기존 채팅 페이지의 `MessageList`와 `MessageInput` 컴포넌트를 `ReplyProvider`로 감싸줍니다.

### 3. `src/features/chat/components/MessageItem.tsx` (Modify)

- **구현**
    - `useReply` 훅을 사용하여 `setReplyingTo` 함수를 가져옵니다.
    - 메시지 위에 마우스를 올리면 '답장' 아이콘(`CornerUpLeft`)이 나타나도록 합니다.
    - '답장' 아이콘 클릭 시 `setReplyingTo(message)`를 호출합니다.
    - `message.parent_message`가 존재할 경우, 현재 메시지 내용 위에 부모 메시지의 작성자와 내용을 간략하게 표시합니다.
        - 예: "Replying to {nickname}: {content}"
    - 부모 메시지 영역은 클릭 시 해당 메시지로 스크롤되는 기능을 추가할 수 있습니다 (추후 개선).

- **QA Sheet**
    - [ ] 다른 사람의 메시지 위에 마우스를 올리면 '답장' 아이콘이 표시되는가?
    - [ ] 내 메시지 위에도 '답장' 아이콘이 표시되는가?
    - [ ] '답장' 아이콘을 클릭하면 `MessageInput` 컴포넌트에 답장 UI가 나타나는가?
    - [ ] 답장 메시지일 경우, 원본 메시지 정보가 올바르게 표시되는가?
    - [ ] 원본 메시지가 "삭제된 메시지입니다"일 경우, 해당 내용이 잘 표시되는가?

### 4. `src/features/chat/components/MessageInput.tsx` (Modify)

- **구현**
    - `useReply` 훅을 사용하여 `replyingTo` 상태와 `setReplyingTo` 함수를 가져옵니다.
    - `replyingTo` 상태가 `null`이 아닐 경우, 입력창 위에 답장할 메시지의 정보를 표시하는 UI를 렌더링합니다. (예: "Replying to {nickname}" 텍스트와 취소(x) 버튼)
    - '취소' 버튼 클릭 시 `setReplyingTo(null)`을 호출하여 답장 모드를 해제합니다.
    - `onSubmit` 함수에서 `createMessage`를 호출할 때, `replyingTo`가 존재하면 `parent_message_id: replyingTo.id`를 함께 전달합니다.
    - 메시지 전송 성공 시(`onSuccess`), `setReplyingTo(null)`을 호출하여 답장 상태를 초기화합니다.

- **QA Sheet**
    - [ ] 답장할 메시지를 선택하면 입력창 위에 해당 정보가 표시되는가?
    - [ ] 답장 정보 우측의 'x' 버튼을 누르면 답장 모드가 취소되는가?
    - [ ] 답장 모드에서 메시지를 전송하면 답장 상태가 초기화되는가?

### 5. `src/features/chat/hooks/useCreateMessage.ts` (Modify)

- **구현**
    - `CreateMessagePayload` 타입에 `parent_message_id?: string`을 추가합니다.
    - `createMessage` 함수가 `parent_message_id`를 포함한 `payload`를 받도록 수정합니다.
    - `apiClient.post` 요청 시 `payload`를 그대로 body에 담아 전송합니다.

### 6. `src/features/chat/backend/schema.ts` (Modify)

- **구현**
    - `CreateMessageSchema`에 `parent_message_id: z.string().uuid().optional()` 필드를 추가합니다.
    - `MessageWithUserSchema`를 재귀적으로 사용하여 `parent_message`를 정의합니다.
      ```typescript
      const BaseMessageSchema = z.object({ ... }); // 기본 필드
      type TMessageWithUser = z.infer<typeof BaseMessageSchema> & {
        parent_message: TMessageWithUser | null;
      };
      const MessageWithUserSchema: z.ZodType<TMessageWithUser> = BaseMessageSchema.extend({
        parent_message: z.lazy(() => MessageWithUserSchema.nullable()),
      });
      ```

### 7. `src/features/chat/backend/service.ts` (Modify)

- **`createMessage` 함수 수정**
    - 함수의 인자로 `payload: { content: string, parent_message_id?: string }`를 받습니다.
    - `supabase.from('messages').insert()` 호출 시 `parent_message_id`가 있으면 함께 삽입합니다.

- **`getMessages` 함수 수정**
    - `supabase.rpc` 대신 `select` 쿼리를 사용하여 `parent_message`를 join합니다.
    - **중요**: `.ruler/rules.md`의 가이드라인에 따라 명시적 관계를 사용합니다.
      ```typescript
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          user:users!messages_user_id_fkey(*),
          parent_message:messages!messages_parent_message_id_fkey(
            *,
            user:users!messages_user_id_fkey(*)
          ),
          likes:message_likes(user_id)
        `)
        .eq('chatroom_id', roomId)
        .order('created_at', { ascending: true });
      ```
    - 조회된 데이터를 프론트엔드 스키마에 맞게 가공합니다. (좋아요 수, 좋아요 여부 등)

- **Unit Test (Business Logic)**
    - `createMessage` 서비스 함수에 대한 테스트 케이스
        - **Given**: `roomId`, `userId`, `content`, `parent_message_id`가 주어짐
        - **When**: `createMessage` 함수 호출
        - **Then**: Supabase `insert`가 `parent_message_id`를 포함하여 호출되어야 함
        - **And**: 반환된 데이터에 `parent_message_id`가 포함되어야 함

### 8. `src/features/chat/lib/dto.ts` (Modify)

- **구현**
    - `schema.ts`에서 변경된 `CreateMessageSchema`와 `MessageWithUserSchema`를 다시 export 합니다.
    - `TMessageWithUser` 타입 정의를 `parent_message` 필드를 포함하도록 수정하거나, `z.infer`가 올바르게 추론하는지 확인합니다.
