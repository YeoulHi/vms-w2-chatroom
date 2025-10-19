## 📂 디렉토리 구조

```text
src/
├── app/                   # Next.js App Router
├── features/[feature]/    # 기능별 폴더
│   ├── components/        # UI 컴포넌트
│   ├── hooks/             # React Query 훅
│   ├── backend/           # Hono 라우터, 서비스, 스키마
│   └── lib/               # DTO 재노출
├── backend/               # Hono 앱, 미들웨어, 설정
├── lib/                   # 유틸리티
├── components/ui/         # Shadcn-ui 컴포넌트
├── hooks/                 # 공통 훅
└── constants/             # 공통 상수
```
