# TypeScript Coding Standards

## 목적
타입 안전성 및 코드 품질 유지

---

## 필수 규칙 (Must)

- ✅ `any` 타입 사용 금지 (불가피한 경우 `unknown` 사용)
- ✅ 명시적 타입 선언 (함수 반환 타입 포함)
- ✅ Interface보다 Type 선호
- ✅ Zod 스키마로 런타임 검증

---

## 네이밍 규칙

### 변수/함수
- camelCase: `userName`, `fetchUserData`

### 타입/인터페이스
- PascalCase: `UserProfile`, `ApiResponse`

### 상수
- UPPER_SNAKE_CASE: `MAX_RETRY_COUNT`

### 파일
- kebab-case: `user-profile.tsx`, `api-client.ts`

---

## 타입 선언

### 명시적 반환 타입
```typescript
function getUser(id: string): Promise<User> {
  // ...
}
```

### Type vs Interface
```typescript
// ✅ Type 선호
type User = {
  id: string
  name: string
}

// ❌ Interface는 확장 필요 시에만
interface ExtendableUser extends BaseUser {
  role: string
}
```

---

## Zod 스키마 활용

```typescript
import { z } from 'zod'

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
})

export type User = z.infer<typeof UserSchema>
```

---

## 유틸리티 타입

- `Partial<T>`: 모든 속성 optional
- `Pick<T, K>`: 특정 속성만 선택
- `Omit<T, K>`: 특정 속성 제외
- `Record<K, T>`: 키-값 쌍

---

## 참조

- [Features](../layers/features.md) - schema.ts 작성법
- [Functional](./functional.md) - 순수 함수 작성