# Shadcn-ui Library

## 목적
Shadcn-ui 컴포넌트 설치 및 사용법

---

## 필수 규칙 (Must)

- ✅ 새 컴포넌트 설치 시 사용자에게 명령어 제시
- ✅ 설치된 컴포넌트는 `src/components/ui/`에 위치
- ✅ 커스터마이징은 설치 후 직접 파일 수정

---

## 설치 명령어

```bash
# 단일 컴포넌트
npx shadcn@latest add button

# 여러 컴포넌트 동시 설치
npx shadcn@latest add card textarea dialog
```

---

## 사용 가능한 주요 컴포넌트

- `button` - 버튼
- `card` - 카드 레이아웃
- `input` - 입력 필드
- `textarea` - 텍스트 영역
- `dialog` - 모달/다이얼로그
- `select` - 선택 드롭다운
- `form` - 폼 래퍼
- `toast` - 토스트 알림
- `avatar` - 아바타
- `badge` - 뱃지
- `checkbox` - 체크박스
- `label` - 라벨
- `separator` - 구분선
- `sheet` - 사이드 시트
- `dropdown-menu` - 드롭다운 메뉴
- `accordion` - 아코디언

---

## 커스터마이징

설치 후 `src/components/ui/[component].tsx` 파일을 직접 수정

---

## 참조

- [Shared Layer](../layers/shared.md) - components/ui/ 디렉토리
- [TypeScript](../coding/typescript.md) - 컴포넌트 타입 작성