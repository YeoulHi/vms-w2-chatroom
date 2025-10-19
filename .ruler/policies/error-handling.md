# Error Handling Policy

## 목적
시스템 전반의 일관된 에러 처리 전략 정의

---

## 필수 규칙 (Must)

- ✅ 모든 API 에러 응답은 `{code, message}` 구조
- ✅ `code`는 대문자 + 언더스코어 (`AUTH_INVALID_CREDENTIALS`)
- ✅ 중앙화된 에러 미들웨어 사용 (`errorBoundary`)
- ✅ Feature별 에러 코드는 `backend/error.ts`에 정의

---

## 에러 응답 구조

```json
{
  "code": "ERROR_CODE_HERE",
  "message": "Human-readable error message"
}
```

---

## 백엔드 에러 처리

### 커스텀 에러 클래스
```typescript
class ApiError extends Error {
  constructor(public code: string, public statusCode: number) {
    super(code)
  }
}
```

### 에러 던지기
```typescript
if (!user) {
  throw new ApiError('USER_NOT_FOUND', 404)
}
```

### 중앙 미들웨어
- `errorBoundary`가 ApiError를 자동으로 `{code, message}` 응답으로 변환

---

## 프론트엔드 에러 처리

### API Client Wrapper
```typescript
// @/lib/remote/api-client
export const apiClient = {
  async get(url: string) {
    const res = await fetch(url)
    if (!res.ok) {
      const error = await res.json()  // {code, message}
      throw error
    }
    return res.json()
  }
}
```

### UI 분기 처리
```typescript
try {
  await login({ email, password })
} catch (error) {
  if (error.code === 'AUTH_INVALID_CREDENTIALS') {
    toast('이메일 또는 비밀번호를 확인해주세요')
  } else {
    toast('알 수 없는 오류')
  }
}
```

---

## Feature별 에러 코드

```typescript
// src/features/auth/backend/error.ts
export const AUTH_ERRORS = {
  INVALID_CREDENTIALS: 'AUTH_INVALID_CREDENTIALS',
  TOKEN_EXPIRED: 'AUTH_TOKEN_EXPIRED',
} as const
```

---

## 보안 노트

- "사용자 없음" vs "비밀번호 틀림"을 구분하지 않고 동일한 에러 코드 반환

---

## 참조

- [Backend Layer](../layers/backend.md) - errorBoundary 미들웨어
- [Features](../layers/features.md) - error.ts 파일 위치