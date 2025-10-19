# 4. 메시지 전송

- **Primary Actor**: 로그인한 사용자 (Logged-in User)
- **Precondition**: 사용자가 특정 채팅방에 참여해 있다.
- **Trigger**: 사용자가 메시지 입력창에 텍스트를 입력하고 '전송' 버튼을 클릭한다.

### Main Scenario
1. 사용자가 메시지 전송을 요청한다.
2. 시스템은 `messages` 테이블에 새로운 메시지 정보를 저장한다.
3. 메시지 입력창이 초기화된다.
4. (Polling에 의해) 잠시 후 새로운 메시지가 채팅 목록에 표시된다.

### Edge Cases
- **메시지 내용이 비어있음**: 전송 버튼 비활성화 또는 클릭 시 무시.
- **서버/네트워크 오류**: "메시지 전송에 실패했습니다." 메시지 표시.

### Business Rules
- 로그인한 사용자만 메시지를 전송할 수 있다.

### Sequence Diagram
```plantuml
@startuml
actor User
participant FE
participant BE
participant Database

User -> FE: 메시지 입력 후 '전송' 클릭
FE -> BE: POST /api/chat-rooms/:id/messages (content)
BE -> Database: INSERT INTO messages (chatroom_id, user_id, content)
Database --> BE: 생성 성공
BE --> FE: 201 Created
FE -> FE: 메시지 입력창 초기화
@enduml
```
