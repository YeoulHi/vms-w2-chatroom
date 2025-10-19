# 6. 메시지 좋아요 (Toggle Like)

- **Primary Actor**: 로그인한 사용자 (Logged-in User)
- **Precondition**: 사용자가 채팅방에 참여하여 메시지 목록을 보고 있다.
- **Trigger**: 사용자가 특정 메시지에 있는 '좋아요' 아이콘을 클릭한다.

### Main Scenario
1. 사용자가 '좋아요' 아이콘을 클릭한다.
2. 클라이언트가 서버에 '좋아요' 상태를 토글(toggle)해달라고 요청한다.
3. 시스템은 `message_likes` 테이블에서 해당 사용자와 메시지에 대한 레코드가 있는지 확인한다.
4. 레코드가 있으면 삭제(좋아요 취소)하고, 없으면 추가(좋아요)한다.
5. 시스템이 처리 성공을 클라이언트에 알린다.
6. 클라이언트는 메시지 목록을 갱신하여 '좋아요' 아이콘 상태와 카운트를 업데이트한다.

### Edge Cases
- **서버/네트워크 오류**: "요청에 실패했습니다." 메시지를 표시하고, UI는 변경되지 않는다.
- **존재하지 않는 메시지**: 서버가 `404 Not Found`를 반환하고, 클라이언트는 에러 메시지를 표시한다.

### Business Rules
- 한 사용자는 한 메시지에 한 번만 '좋아요'를 누를 수 있다.
- 자신이 작성한 메시지에도 '좋아요'를 누를 수 있다.

### Sequence Diagram
```plantuml
@startuml
actor User
participant FE
participant BE
participant Database

User -> FE: '좋아요' 아이콘 클릭
FE -> BE: POST /api/messages/:id/like
BE -> Database: SELECT FROM message_likes WHERE message_id=:id AND user_id=:user_id
alt 레코드 존재 (좋아요 취소)
    Database --> BE: 레코드 있음
    BE -> Database: DELETE FROM message_likes WHERE message_id=:id AND user_id=:user_id
    Database --> BE: 삭제 성공
else 레코드 없음 (좋아요)
    Database --> BE: 레코드 없음
    BE -> Database: INSERT INTO message_likes (message_id, user_id) VALUES (:id, :user_id)
    Database --> BE: 추가 성공
end
BE --> FE: 200 OK
FE -> FE: 메시지 목록 쿼리 무효화 및 갱신
FE --> User: '좋아요' 상태 및 카운트 업데이트
@enduml
```
