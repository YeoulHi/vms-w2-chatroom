# State Management Policy

## 목적
계층별 상태 관리 전략 정의

---

## 필수 규칙 (Must)

- ✅ 서버 상태는 React Query만 사용
- ✅ 전역 클라이언트 상태는 Zustand
- ✅ 로컬 상태는 useState
- ✅ 복잡한 비즈니스 로직은 Context API

---

## 계층별 상태 관리

| 상태 유형 | 도구 | 사용 위치 |
|---------|-----|---------|
| 서버 상태 | `@tanstack/react-query` | 모든 API 데이터 |
| 전역 클라이언트 상태 | `zustand` | UI 설정, 테마 |
| 로컬 컴포넌트 상태 | `useState` | 폼 입력, 토글 |
| 비즈니스 로직 중앙화 | Context API | Feature별 복잡한 로직 |

---

## React Query 규칙

### Query Key 형식
```typescript
['feature', 'action', ...params]

// 예시
['user', 'profile', userId]
['chat', 'messages', roomId]
```

### 필수 옵션
- `staleTime`: 데이터 신선도 시간
- `gcTime`: 캐시 유지 시간

### Mutation 패턴
```typescript
const mutation = useMutation({
  mutationFn: createUser,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['users'] })
  },
})
```

---

## Zustand 규칙

### Store 위치
- `src/features/[feature]/store.ts`

### Immer 사용
```typescript
import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'

export const useStore = create(immer((set) => ({
  count: 0,
  increment: () => set((state) => { state.count += 1 }),
})))
```

---

## Context API 규칙

- Feature별 복잡한 상태는 Context로 중앙화
- `src/features/[feature]/context/`에 위치
- Provider는 `app/providers.tsx` 또는 Feature Layout에서 설정

---

## 참조

- [Features](../layers/features.md) - Feature 훅 구조
- [Presentation](../layers/presentation.md) - Provider 설정