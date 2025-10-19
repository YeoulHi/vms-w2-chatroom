# 1. 신규 사용자 회원가입

- **Primary Actor**: 방문자 (Visitor)
- **Precondition**: 사용자는 회원가입을 하지 않은 상태이다.
- **Trigger**: 사용자가 루트 페이지에서 이메일, 닉네임, 비밀번호를 입력하고 '회원가입' 버튼을 클릭한다.

### Main Scenario
1. 사용자가 유효한 정보를 입력하고 '회원가입'을 요청한다.
2. 시스템은 이메일과 닉네임이 중복되지 않는지 확인한다.
3. 시스템은 사용자 정보를 `users` 테이블에 저장한다.
4. 시스템은 사용자를 로그인 상태로 만들고 채팅방 목록 페이지로 이동시킨다.

### Edge Cases
- **입력 형식 유효하지 않음**: 해당 필드에 오류 메시지 표시.
- **이메일 또는 닉네임 중복**: "이미 사용 중인 이메일/닉네임입니다." 메시지 표시.
- **서버/네트워크 오류**: "요청에 실패했습니다." 메시지 표시.

### Business Rules
- 이메일과 닉네임은 시스템 전체에서 고유해야 한다.
- 비밀번호는 해시(Hash) 처리되어 저장되어야 한다.

### Sequence Diagram
```plantuml
@startuml
actor User
participant FE
participant BE
participant Database

User -> FE: 정보 입력 후 '회원가입' 클릭
FE -> FE: 입력값 유효성 검증
FE -> BE: POST /api/auth/signup (data)
BE -> Database: SELECT users WHERE email or nickname
Database --> BE: 중복 없음
BE -> Database: INSERT INTO users (hashed_password)
Database --> BE: 생성 성공
BE --> FE: 201 Created (session_token)
FE -> FE: 세션 저장
FE --> User: /chatrooms 페이지로 리디렉션
@enduml
```
