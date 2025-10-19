# 5. 메시지 목록 조회 (Polling)

- **Primary Actor**: 로그인한 사용자 (Logged-in User)
- **Precondition**: 사용자가 특정 채팅방에 참여해 있다.
- **Trigger**: 정해진 시간(1-2초) 간격으로 자동 실행된다.

### Main Scenario
1. 클라이언트가 주기적으로 서버에 메시지 목록을 요청한다.
2. 시스템은 해당 채팅방의 모든 메시지를 `messages` 테이블에서 조회한다.
3. 시스템은 조회된 메시지 목록을 클라이언트에 반환한다.
4. 클라이언트는 수신한 목록으로 화면을 갱신한다.

### Edge Cases
- **서버/네트워크 오류**: 다음 Polling 주기를 기다리거나, 사용자에게 연결 오류 상태를 표시.

### Business Rules
- 메시지는 생성 시간순으로 정렬되어야 한다.

### Sequence Diagram
```plantuml
@startuml
participant FE
participant BE
participant Database

loop 1-2초마다
    FE -> BE: GET /api/chat-rooms/:id/messages
    BE -> Database: SELECT * FROM messages WHERE chatroom_id=:id ORDER BY created_at
    Database --> BE: 메시지 목록
    BE --> FE: 200 OK (message_list)
    FE -> FE: 화면 갱신
end
@enduml
```
