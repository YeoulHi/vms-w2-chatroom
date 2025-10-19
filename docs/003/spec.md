# 3. 채팅방 생성

- **Primary Actor**: 로그인한 사용자 (Logged-in User)
- **Precondition**: 사용자가 로그인한 상태로, 채팅방 목록 페이지에 있다.
- **Trigger**: 사용자가 '채팅방 추가하기' 버튼을 누르고, 모달에서 채팅방 이름을 입력 후 '추가' 버튼을 클릭한다.

### Main Scenario
1. 사용자가 채팅방 생성을 요청한다.
2. 시스템은 `chatrooms` 테이블에 새로운 채팅방 정보를 저장한다. (생성자는 현재 사용자)
3. 시스템은 채팅방 목록을 갱신하여 새로운 채팅방을 표시한다.

### Edge Cases
- **채팅방 이름이 비어있음**: "채팅방 이름을 입력해주세요." 메시지 표시.
- **서버/네트워크 오류**: "요청에 실패했습니다." 메시지 표시.

### Business Rules
- 로그인한 사용자만 채팅방을 생성할 수 있다.

### Sequence Diagram
```plantuml
@startuml
actor User
participant FE
participant BE
participant Database

User -> FE: '채팅방 추가' 클릭
FE --> User: 이름 입력 모달 표시
User -> FE: 이름 입력 후 '추가' 클릭
FE -> BE: POST /api/chatrooms (name)
BE -> Database: INSERT INTO chatrooms (name, creator_id)
Database --> BE: 생성 성공
BE --> FE: 201 Created
FE -> FE: 채팅방 목록 다시 요청 (or 상태 업데이트)
FE --> User: 갱신된 채팅방 목록 표시
@enduml
```
