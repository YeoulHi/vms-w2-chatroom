# 7. 메시지 답장 (Reply to Message)

- **Primary Actor**: 로그인한 사용자 (Logged-in User)
- **Precondition**: 사용자가 채팅방에 참여하여 메시지 목록을 보고 있다.
- **Trigger**: 사용자가 특정 메시지의 '답장' 아이콘을 클릭 후, 내용을 입력하고 '전송' 버튼을 누른다.

### Main Scenario
1. 사용자가 '답장' 아이콘을 클릭한다.
2. 클라이언트는 답장할 메시지(`parent_message`)를 UI에 표시한다.
3. 사용자가 답장 내용을 입력하고 '전송' 버튼을 클릭한다.
4. 클라이언트가 서버에 `content`와 `parent_message_id`를 포함하여 메시지 생성을 요청한다.
5. 시스템은 `messages` 테이블에 `parent_message_id`가 포함된 새 메시지를 저장한다.
6. 클라이언트는 입력창을 초기화하고, 잠시 후 답장 메시지가 목록에 표시된다.

### Edge Cases
- **서버/네트워크 오류**: "메시지 전송에 실패했습니다." 메시지를 표시한다.
- **답장하려던 원본 메시지가 삭제된 경우**: 답장은 정상 전송되지만, UI에서 원본 메시지 내용은 "삭제된 메시지입니다" 등으로 표시된다.

### Business Rules
- 로그인한 사용자만 답장을 작성할 수 있다.
- 답장에 또 답장을 다는 것(nested replies)이 가능하다.

### Sequence Diagram
```plantuml
@startuml
actor User
participant FE
participant BE
participant Database

User -> FE: '답장' 아이콘 클릭
FE --> User: 입력창에 원본 메시지 정보 표시
User -> FE: 답장 내용 입력 후 '전송' 클릭
FE -> BE: POST /api/chat-rooms/:id/messages (content, parent_message_id)
BE -> Database: INSERT INTO messages (chatroom_id, user_id, content, parent_message_id) VALUES (:room_id, :user_id, :content, :parent_id)
Database --> BE: 생성 성공
BE --> FE: 201 Created
FE -> FE: 메시지 입력창 초기화
FE --> User: (Polling) 답장 메시지 화면에 표시
@enduml
```
