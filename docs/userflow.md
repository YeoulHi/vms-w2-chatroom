# 기능별 사용자 흐름 (User Flow)

이 문서는 `goal.md`의 '최소 복잡도' 원칙과 `prd.md`의 요구사항에 따라, 각 기능의 사용자 흐름을 기술적인 관점에서 정의합니다. 모든 흐름은 개발자가 구현에 집중할 수 있도록 **입력, 처리, 출력**의 3단계 구조로 작성되었습니다.

---

### 1. 신규 사용자 회원가입

- **입력 (Input)**
  - 사용자가 루트 페이지(`/`)에서 이메일, 닉네임, 비밀번호를 입력한다.
  - '회원가입' 버튼을 클릭한다.

- **처리 (Processing)**
  1.  클라이언트가 입력 값의 유효성(형식, 길이 등)을 검증한다.
  2.  (엣지케이스) 유효성 검증 실패 시, 처리를 중단하고 사용자에게 오류를 알린다.
  3.  서버로 `POST /api/auth/signup` 요청을 전송한다.
  4.  서버가 이메일, 닉네임의 중복 여부를 포함한 최종 유효성을 검증한다.
  5.  (엣지케이스) 서버 유효성 검증 실패 시, 에러 코드를 반환한다.
  6.  `Users` 테이블에 새로운 사용자 레코드를 생성하고, 사용자 세션을 시작한다.

- **출력 (Output)**
  - 클라이언트 유효성 검증 실패 시, 입력 필드 하단에 오류 메시지를 표시한다.
  - 서버 유효성 검증 실패 시, "이미 사용 중인 이메일입니다." 등의 피드백을 표시한다.
  - 성공 시:
    1. "회원가입이 완료되었습니다. 로그인해주세요." 토스트 메시지를 표시한다.
    2. 루트 페이지(`/`)로 리디렉션한다.
    3. 루트 페이지의 로그인 탭이 **자동으로 활성화**되고, 이메일 입력 필드에 가입한 이메일이 **자동으로 입력**된다.
    4. 사용자는 비밀번호만 입력하고 로그인하면 된다.

---

### 2. 기존 사용자 로그인

- **입력 (Input)**
  - 사용자가 루트 페이지(`/`)에서 이메일, 비밀번호를 입력한다.
  - '로그인' 버튼을 클릭한다.

- **처리 (Processing)**
  1.  클라이언트가 입력 값이 비어있지 않은지 확인한다.
  2.  서버로 `POST /api/auth/login` 요청을 전송한다.
   3. 서버가 입력받은 이메일과 비밀번호의 일치 여부를 확인한다.
   4. (엣지케이스) 사용자 정보가 존재하지 않거나 비밀번호가 불일치할 경우, 미리 정의된 에러 코드와 "이메일 또는 비밀번호를 확인해주세요." 메시지를 반환한다.
  5.  성공 시, 사용자 세션을 시작한다.

- **출력 (Output)**
  - 인증 실패 시, "이메일 또는 비밀번호를 확인해주세요." 피드백을 표시한다.
  - 성공 시, 사용자를 `/chatrooms` 페이지로 리디렉션한다.

---

### 3. 채팅방 생성

- **입력 (Input)**
  - 사용자가 `/chatrooms` 페이지에서 '채팅방 추가하기' 버튼을 클릭한다.
  - 모달(Modal) 창에 채팅방 이름을 입력하고 '추가' 버튼을 클릭한다.

- **처리 (Processing)**
  1.  클라이언트가 채팅방 이름이 비어있지 않은지 검증한다.
  2.  서버로 `POST /api/chatrooms` 요청을 전송한다.
  3.  서버가 현재 로그인된 사용자 ID를 `creator_id`로 하여 `Chatrooms` 테이블에 새로운 레코드를 생성한다.

- **출력 (Output)**
  - 성공 시, 모달 창을 닫는다.
  - 채팅방 목록이 갱신되어 새로 생성된 채팅방이 표시된다.

---

### 4. 메시지 전송

- **입력 (Input)**
  - 사용자가 채팅방 상세 페이지(`/chat-rooms/:id`) 하단의 입력 폼에 메시지를 입력한다.
  - '전송' 버튼을 클릭하거나 Enter 키를 누른다.

- **처리 (Processing)**
  1.  클라이언트가 메시지가 비어있지 않은지 검증한다.
  2.  서버로 `POST /api/chat-rooms/:id/messages` 요청을 전송한다.
  3.  서버가 `chatroom_id`와 `user_id`를 참조하여 `Messages` 테이블에 새로운 레코드를 생성한다.

- **출력 (Output)**
  - 메시지 입력 폼이 초기화된다.
  - (사이드 이펙트) 다음 Polling 주기에 새로운 메시지가 화면에 표시된다.

---

### 5. 메시지 목록 조회 (Polling)

- **입력 (Input)**
  - 사용자가 채팅방 상세 페이지(`/chat-rooms/:id`)에 머무른다.

- **처리 (Processing)**
  1.  클라이언트에서 1-2초 간격의 타이머(`setInterval`)가 주기적으로 실행된다.
  2.  타이머 콜백 함수가 서버로 `GET /api/chat-rooms/:id/messages` 요청을 전송한다.
  3.  서버는 해당 채팅방의 모든 메시지를 시간순으로 조회하여 반환한다.
  4.  (엣지케이스) 네트워크 오류 등으로 요청 실패 시, 다음 주기를 기다린다.

- **출력 (Output)**
  - 클라이언트가 수신한 메시지 목록으로 화면의 메시지 영역을 다시 렌더링한다.

---

### 6. 메시지 좋아요

- **입력 (Input)**
  - 사용자가 채팅방 상세 페이지(`/chat-rooms/:id`)에서 특정 메시지의 '좋아요' 아이콘을 클릭한다.

- **처리 (Processing)**
  1. 클라이언트가 `features/chat/hooks/useToggleLike.ts` 훅을 호출한다.
  2. 서버로 `POST /api/messages/:id/like` 요청을 전송하여 '좋아요' 상태를 토글한다.
  3. 서버는 `message_likes` 테이블의 레코드를 추가 또는 삭제한다.

- **출력 (Output)**
  - `useToggleLike` 훅의 `onSuccess` 콜백에서 메시지 목록 쿼리(`['chat', 'messages', roomId]`)를 무효화한다.
  - 잠시 후, '좋아요' 아이콘 상태와 카운트가 화면에 갱신된다.

- **참조 (References)**
  - **문서**: [`prd.md#4-채팅-페이지`](./prd.md#4-채팅-페이지), [`database.md#라-message_likes`](./database.md#라-message_likes)
  - **코드**: `features/chat/hooks/useToggleLike.ts`, `features/chat/components/MessageItem.tsx`

---

### 7. 메시지 답장

- **입력 (Input)**
  - 사용자가 특정 메시지의 '답장' 아이콘을 클릭한다.
  - 답장할 내용 입력 후 '전송' 버튼을 클릭한다.

- **처리 (Processing)**
  1. 클라이언트가 답장할 메시지 ID(`parent_message_id`)를 상태로 관리한다.
  2. `useCreateMessage` 훅을 `content`와 `parent_message_id`를 포함하여 호출한다.
  3. 서버는 `messages` 테이블에 `parent_message_id`를 포함하여 새 메시지를 저장한다.

- **출력 (Output)**
  - 메시지 입력 폼이 초기화된다.
  - 잠시 후, 원본 메시지 내용을 포함한 답장 메시지가 화면에 표시된다.

- **참조 (References)**
  - **문서**: [`prd.md#4-채팅-페이지`](./prd.md#4-채팅-페이지), [`database.md#다-messages`](./database.md#다-messages)
  - **코드**: `features/chat/hooks/useCreateMessage.ts`, `features/chat/components/MessageInput.tsx`, `features/chat/components/MessageItem.tsx`

---

### 8. 내 메시지 삭제

- **입력 (Input)**
  - 사용자가 **자신이 작성한** 메시지의 '삭제' 아이콘을 클릭한다.
  - 확인 다이얼로그에서 '삭제'를 선택한다.

- **처리 (Processing)**
  1. 클라이언트가 `features/chat/hooks/useDeleteMessage.ts` 훅을 호출한다.
  2. 서버로 `DELETE /api/messages/:id` 요청을 전송한다.
  3. 서버는 요청자가 메시지 작성자인지 검증(인가) 후, `messages` 테이블에서 레코드를 삭제한다.

- **출력 (Output)**
  - `useDeleteMessage` 훅의 `onSuccess` 콜백에서 메시지 목록 쿼리를 무효화한다.
  - 잠시 후, 해당 메시지가 화면에서 사라진다.

- **참조 (References)**
  - **문서**: [`prd.md#4-채팅-페이지`](./prd.md#4-채팅-페이지), [`error.md`](./error.md) (인가 실패 처리)
  - **코드**: `features/chat/hooks/useDeleteMessage.ts`, `features/chat/components/MessageItem.tsx`