# SuperChat - 웹 기반 실시간 채팅 플랫폼

## 🚀 프로젝트 소개

SuperChat은 사용자들이 쉽게 채팅방을 생성하고 참여하여 실시간으로 소통할 수 있는 웹 플랫폼입니다. 직관적인 UI와 최소한의 기능으로 간편하게 채팅을 즐길 수 있으며, Polling 방식을 통해 실시간으로 메시지를 동기화합니다.

### 핵심 가치 제안
- **간편한 채팅**: 직관적인 UI로 누구나 쉽게 사용 가능
- **실시간 동기화**: Polling 방식으로 최신 메시지 자동 업데이트
- **개방적 채팅**: 모든 로그인 사용자가 모든 채팅방 접근 가능
- **최소 기능**: 핵심 기능만 제공하여 빠른 학습 곡선

## ✨ 주요 기능

- **인증**: 회원가입 및 로그인
- **채팅방 관리**: 채팅방 생성 및 목록 조회
- **실시간 채팅**: 메시지 전송, 메시지 목록 조회 (Polling)
- **메시지 상호작용**: 메시지 좋아요, 답장, 내 메시지 삭제
- **사용자 프로필**: 마이페이지 (추가 예정)

## 🏗️ 아키텍처 및 개발 원칙

본 프로젝트는 **Layered Architecture**를 기반으로 하며, 높은 품질의 코드를 유지하기 위한 엄격한 개발 원칙을 따릅니다.

### 레이어 구조
- **Presentation Layer**: Next.js App Router 기반 UI (`src/app`)
- **Feature Layer**: 도메인별 기능 구현 (`src/features/[feature]`)
- **Backend Layer**: Hono + Next.js 기반 API (`src/backend`)
- **Shared Layer**: 공통 유틸리티, UI 컴포넌트, 훅 (`src/lib`, `src/components/ui`, `src/hooks`)

### 코딩 원칙
- **TypeScript**: 타입 안전성 및 명시적 타입 선언 (`any` 사용 금지)
- **Functional Programming**: 불변성, 순수 함수, 컴포지션 지향
- **클라이언트 컴포넌트**: 모든 컴포넌트는 `"use client"` 명시
- **Hono 라우터**: `/api` 접두사 필수 포함
- **Supabase**: RLS 비활성화, 명시적 관계 조인 (`users!messages_user_id_fkey`)
- **에러 처리**: `{code, message}` 구조의 일관된 API 에러 응답

## 📦 핵심 라이브러리

- `@tanstack/react-query`: 서버 상태 관리
- `zustand`: 전역 클라이언트 상태
- `zod`: 스키마 검증
- `hono`: 백엔드 API
- `supabase`: 데이터베이스
- `shadcn-ui`: UI 컴포넌트
- `tailwindcss`: 스타일링
- `react-hook-form`: 폼 관리
- `lucide-react`: 아이콘

## 📂 디렉토리 구조

```
src/
├── app/                   # Next.js App Router (Presentation Layer)
├── features/[feature]/    # 기능별 폴더 (Feature Layer)
│   ├── components/        # UI 컴포넌트
│   ├── hooks/             # React Query 훅
│   ├── backend/           # Hono 라우터, 서비스, 스키마
│   └── lib/               # DTO 재노출
├── backend/               # Hono 앱, 미들웨어, 설정 (Backend Layer)
├── lib/                   # 공통 유틸리티 (Shared Layer)
├── components/ui/         # Shadcn-ui 컴포넌트 (Shared Layer)
├── hooks/                 # 공통 훅 (Shared Layer)
└── constants/             # 공통 상수 (Shared Layer)
```

## 🛠️ 개발 환경 설정

### 1. 프로젝트 클론
```bash
git clone [YOUR_REPOSITORY_URL]
cd SuperChat
```

### 2. 의존성 설치
```bash
npm install
```

### 3. 환경 변수 설정
`.env.local` 파일을 생성하고 Supabase 프로젝트에서 발급받은 환경 변수를 설정합니다.
```
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
```

### 4. Supabase 마이그레이션 적용
`supabase/migrations` 디렉토리의 SQL 파일들을 Supabase 대시보드의 SQL Editor에서 순서대로 실행하여 데이터베이스 스키마를 설정합니다. 특히 `0008_update_get_messages_with_likes_rpc.sql` 파일의 내용을 실행하여 RPC 함수를 생성해야 합니다.

### 5. 개발 서버 실행
```bash
npm run dev
```
브라우저에서 `http://localhost:3000`으로 접속합니다.

## 🤖 개발 워크플로우 (Prompt-based Development)

본 프로젝트는 프롬프트 기반 개발 워크플로우를 활용하여 기능 개발을 자동화하고 표준화합니다. `prompt/README.md` 파일을 참조하여 상세한 개발 프로세스를 확인할 수 있습니다.

## 🤝 기여 가이드라인

프로젝트의 개발 원칙 및 가이드라인은 `.ruler/` 디렉토리의 문서들을 참조해 주세요.

---
