# 8. 내 메시지 삭제 (Delete My Message)

- **Primary Actor**: 로그인한 사용자 (Logged-in User)
- **Precondition**: 사용자가 채팅방에 참여하여 자신이 작성한 메시지를 보고 있다.
- **Trigger**: 사용자가 자신이 작성한 메시지의 '삭제' 아이콘을 클릭하고, 확인 모달에서 '삭제'를 누른다.

### Main Scenario
1. 사용자가 '삭제' 아이콘을 클릭한다.
2. 클라이언트가 확인 모달을 표시한다.
3. 사용자가 '삭제'를 확인하면, 클라이언트가 서버에 메시지 삭제를 요청한다.
4. 서버는 요청한 사용자가 메시지 작성자인지 확인(인가)한다.
5. 서버는 `messages` 테이블에서 해당 레코드를 삭제(Hard Delete)한다.
6. 시스템이 처리 성공을 클라이언트에 알린다.
7. 클라이언트는 메시지 목록을 갱신하여 해당 메시지를 제거한다.

### Edge Cases
- **서버/네트워크 오류**: "삭제에 실패했습니다." 메시지를 표시한다.
- **삭제 권한 없음**: 다른 사람의 메시지 삭제 시도 시, 애초에 UI에 삭제 버튼이 보이지 않는다. API로 직접 호출 시 서버가 `403 Forbidden` 에러를 반환한다.

### Business Rules
- 사용자는 자신이 작성한 메시지만 삭제할 수 있다.

### Sequence Diagram
```plantuml
@startuml
actor User
participant FE
participant BE
participant Database

User -> FE: '삭제' 아이콘 클릭
FE --> User: 확인 모달 표시
User -> FE: '삭제' 확인
FE -> BE: DELETE /api/messages/:id
BE -> Database: SELECT user_id FROM messages WHERE id=:id
Database --> BE: message.user_id
alt 요청자 ID == 메시지 작성자 ID
    BE -> Database: DELETE FROM messages WHERE id=:id
    Database --> BE: 삭제 성공
    BE --> FE: 200 OK
    FE -> FE: 메시지 목록 쿼리 무효화 및 갱신
    FE --> User: 메시지가 화면에서 사라짐
else 요청자 ID != 메시지 작성자 ID
    BE --> FE: 403 Forbidden
    FE --> User: "삭제 권한이 없습니다." 메시지 표시
end
@enduml
```
