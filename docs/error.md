# 에러 처리 정책 (Error Handling Policy)

이 문서는 SuperChat 애플리케이션의 안정성과 예측 가능성을 보장하기 위해, 시스템 전반에 걸쳐 일관된 에러 처리 전략을 정의합니다.

---

### 1. 에러 응답 규칙 정의

일관된 에러 처리를 위해, API(백엔드)가 실패 응답을 반환할 때 항상 **동일한 구조의 JSON 형식**을 따르도록 규칙을 정합니다.

**규칙: 모든 API 에러 응답은 다음 JSON 구조를 가진다.**

```json
{
  "code": "ERROR_CODE_HERE",
  "message": "Human-readable-error-message-here"
}
```

- **`code` (String)**: 기계가 읽고 분기 처리할 수 있는 고유한 에러 코드입니다. (예: `AUTH_INVALID_CREDENTIALS`)
- **`message` (String)**: 개발자나 사용자가 이해할 수 있는 에러 메시지입니다.

#### `기존 사용자 로그인` 실패 시 적용 예시

- **상황**: 사용자가 존재하지 않거나, 비밀번호가 틀렸을 경우
- **HTTP Status**: `401 Unauthorized`
- **Response Body**:
  ```json
  {
    "code": "AUTH_INVALID_CREDENTIALS",
    "message": "The email or password provided is incorrect."
  }
  ```
> **보안 노트**: "사용자가 존재하지 않습니다" 또는 "비밀번호가 틀렸습니다" 와 같이 구체적인 실패 원인을 알려주는 것은 해커에게 정보를 제공하는 것과 같습니다. 따라서 두 경우 모두 동일한 `AUTH_INVALID_CREDENTIALS` 코드를 반환하여 추측을 방지하는 것이 보안상 안전합니다.

---

### 2. 규칙 준수를 위한 시스템 아키텍처

이 규칙을 시스템 전체에 강제하고 효율적으로 관리하기 위해서는 백엔드와 프론트엔드 양쪽에 다음과 같은 체계가 필요합니다.

#### 가. 백엔드 (API)

1.  **중앙화된 에러 처리 미들웨어 (Centralized Error Middleware)**
    - **설명**: API의 모든 라우터(Controller)에서 발생하는 에러를 한곳에서 가로채 처리하는 미들웨어입니다. `try...catch` 문을 모든 로직에 반복적으로 작성할 필요가 없어집니다.
    - **역할**: 어떤 종류의 에러가 발생하든, 최종적으로 클라이언트에게는 위에서 정의한 JSON 규칙에 맞춰 응답을 보내도록 보장합니다.

2.  **커스텀 에러 클래스 (Custom Error Classes)**
    - **설명**: `ApiError`와 같이 `code`와 `HTTP 상태 코드`를 포함할 수 있는 사용자 정의 에러 클래스를 만듭니다.
    - **역할**: 서비스 로직에서는 `throw new ApiError('AUTH_INVALID_CREDENTIALS', 401)` 와 같이 간단하게 에러를 던지기만 하면, 중앙 미들웨어가 이를 받아 적절한 HTTP 응답으로 변환해줍니다.

3.  **에러 코드 사전 (Error Code Dictionary)**
    - **설명**: `AUTH_INVALID_CREDENTIALS`, `RESOURCE_NOT_FOUND` 등 애플리케이션의 모든 `code`를 한 파일에 상수로 정의하고 관리합니다.
    - **역할**: 문자열을 직접 입력하는 실수를 방지하고, 어떤 에러들이 있는지 한눈에 파악할 수 있게 도와줍니다.

#### 나. 프론트엔드 (Client)

1.  **API 클라이언트 래퍼 (API Client Wrapper)**
    - **설명**: `fetch`나 `axios`를 직접 사용하지 않고, 프로젝트의 모든 API 요청을 담당하는 단일 클래스 또는 함수(예: `@/lib/remote/api-client.ts`)를 만듭니다.
    - **역할**: 모든 요청과 응답에 대한 공통 로직을 적용할 수 있는 중앙 지점을 제공합니다.

2.  **응답 인터셉터 (Response Interceptor)**
    - **설명**: API 클라이언트 래퍼 내부에 구현되며, 모든 API 응답을 수신했을 때 성공인지 실패인지를 먼저 검사하는 로직입니다.
    - **역할**: 응답이 에러일 경우, 백엔드가 보낸 표준 JSON(`{code, message}`)을 파싱하여 프론트엔드가 사용하기 쉬운 형태로 가공합니다.

3.  **UI 컴포넌트에서의 선언적 처리**
    - **설명**: 실제 로그인 버튼을 누르는 등의 UI 로직에서는 API 호출 후 `catch` 블록에서 에러 객체의 `code`를 확인하여 분기 처리합니다.
    - **역할**: 다음과 같이 에러 `code`에 따라 사용자에게 다른 피드백을 보여주는 것을 간결하게 만들어줍니다.
      ```javascript
      try {
        await login({ email, password });
      } catch (error) {
        if (error.code === 'AUTH_INVALID_CREDENTIALS') {
          showToast('이메일 또는 비밀번호를 확인해주세요.');
        } else {
          showToast('알 수 없는 오류가 발생했습니다.');
        }
      }
      ```

---

### 3. 결론

이처럼 백엔드와 프론트엔드에 걸쳐 **에러 처리 컨벤션을 정의하고, 이를 지원하는 시스템을 구축**하면, 에러 처리가 더 이상 개발자의 감에 의존하는 것이 아닌, **예측 가능하고 통일된 방식**으로 이루어지게 됩니다. 이는 코드의 품질과 유지보수성을 크게 향상시키는 결과로 이어집니다.
