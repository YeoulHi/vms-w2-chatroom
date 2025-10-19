# Functional Programming Principles

## 목적
불변성, 순수 함수, 컴포지션 기반 코드 작성

---

## 필수 규칙 (Must)

- ✅ 불변성 유지 (원본 데이터 수정 금지)
- ✅ 순수 함수 작성 (부수 효과 최소화)
- ✅ Early Return 패턴 사용
- ✅ 명시적 변수명 (주석 대신)

---

## 불변성

### ❌ 나쁜 예
```typescript
function addItem(items: Item[], newItem: Item) {
  items.push(newItem)  // 원본 변경
  return items
}
```

### ✅ 좋은 예
```typescript
function addItem(items: Item[], newItem: Item) {
  return [...items, newItem]  // 새 배열 반환
}
```

---

## 순수 함수

### 규칙
- 동일한 입력 → 동일한 출력
- 부수 효과 없음 (외부 상태 변경 금지)
- API 호출, 로그 등은 별도 레이어에서 처리

### ✅ 순수 함수
```typescript
function calculateTotal(items: Item[]): number {
  return items.reduce((sum, item) => sum + item.price, 0)
}
```

---

## Early Return

### ❌ 중첩된 조건문
```typescript
function getUser(id: string) {
  if (id) {
    const user = findUser(id)
    if (user) {
      return user
    }
  }
  return null
}
```

### ✅ Early Return
```typescript
function getUser(id: string) {
  if (!id) return null

  const user = findUser(id)
  if (!user) return null

  return user
}
```

---

## 함수형 메서드

### Map, Filter, Reduce 선호
```typescript
// ✅ 선언적
const activeUsers = users
  .filter(user => user.isActive)
  .map(user => user.name)

// ❌ 명령적
const activeUsers = []
for (const user of users) {
  if (user.isActive) {
    activeUsers.push(user.name)
  }
}
```

---

## 컴포지션

### 작은 함수 조합
```typescript
const isActive = (user: User) => user.isActive
const getName = (user: User) => user.name

const getActiveUserNames = (users: User[]) =>
  users.filter(isActive).map(getName)
```

---

## 참조

- [TypeScript](./typescript.md) - 타입 안전성
- [Features](../layers/features.md) - 순수 함수 활용