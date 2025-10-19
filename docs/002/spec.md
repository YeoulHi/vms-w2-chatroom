# 2. 기존 사용자 로그인

- **Primary Actor**: 방문자 (Visitor)
- **Precondition**: 사용자는 회원가입을 완료한 상태이다.
- **Trigger**: 사용자가 루트 페이지에서 이메일, 비밀번호를 입력하고 '로그인' 버튼을 클릭한다.

### Main Scenario
1. 사용자가 이메일과 비밀번호를 입력하고 '로그인'을 요청한다.
2. 시스템은 해당 이메일의 사용자가 있는지, 비밀번호가 일치하는지 확인한다.
3. 시스템은 사용자를 로그인 상태로 만들고 채팅방 목록 페이지로 이동시킨다.

### Edge Cases
- **이메일 또는 비밀번호 불일치**: "이메일 또는 비밀번호를 확인해주세요." 메시지 표시.
- **서버/네트워크 오류**: "요청에 실패했습니다." 메시지 표시.

### Business Rules
- 로그인 시도 횟수 제한은 별도로 두지 않는다 (최소 복잡도 원칙).

### Sequence Diagram
```plantuml
@startuml
actor User
participant FE
participant BE
participant Database

User -> FE: 정보 입력 후 '로그인' 클릭
FE -> BE: POST /api/auth/login (data)
BE -> Database: SELECT users WHERE email
Database --> BE: 사용자 정보 (hashed_password)
BE -> BE: 비밀번호 일치 여부 확인
BE --> FE: 200 OK (session_token)
FE -> FE: 세션 저장
FE --> User: /chatrooms 페이지로 리디렉션
@enduml
```
