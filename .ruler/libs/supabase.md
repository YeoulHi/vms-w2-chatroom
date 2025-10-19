# Supabase Library

## 목적
Supabase 클라이언트 사용 및 Migration 관리

---

## 필수 규칙 (Must)

- ✅ Migration은 `supabase/migrations/` SQL 파일로 관리
- ✅ RLS(Row Level Security) 비활성화
- ✅ 서버/브라우저 클라이언트 구분 사용
- ✅ 로컬 Supabase 실행 금지 (원격만 사용)

---

## 클라이언트 구분

### 1. 백엔드 (Service Role)
```typescript
// src/backend/supabase/client.ts
// service-role 키 사용 (RLS 무시)
c.get('supabase')
```

### 2. 프론트엔드 (Anon Key)
```typescript
// src/lib/supabase/client.ts
// anon 키 사용 (브라우저)
import { createBrowserClient } from '@supabase/ssr'
```

### 3. 서버 컴포넌트 (SSR)
```typescript
// src/lib/supabase/server-client.ts
// 서버 환경 (Next.js App Router)
import { createServerClient } from '@supabase/ssr'
```

---

## Migration 규칙

### 파일 명명
- `0001_create_users_table.sql`
- `0002_add_chat_messages.sql`

### 필수 패턴
```sql
-- Idempotent: 중복 실행 가능
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS 비활성화
ALTER TABLE users DISABLE ROW LEVEL SECURITY;

-- updated_at 트리거
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

---

## Migration 적용

```bash
# 로컬 적용 불가 - Supabase 대시보드에서 직접 실행
# 또는 CLI 사용 (원격 프로젝트에 연결)
```

---

## 참조

- [Backend Layer](../layers/backend.md) - 백엔드 클라이언트 주입
- [Features](../layers/features.md) - service.ts에서 Supabase 접근

---

## 마이그레이션 적용 절차 (2-Step Process)

**핵심 원칙**: 데이터베이스 스키마 변경은 반드시 **파일 생성**과 **DB 적용**의 2단계를 거칩니다. 이 절차를 누락하면 애플리케이션과 DB 스키마가 불일치하여 런타임 에러가 발생합니다. (예: `function not found`)

### 1단계: 마이그레이션 파일 생성
- **작업**: 스키마 변경(테이블 생성, 함수 추가 등)이 필요할 때, `supabase/migrations/` 디렉토리에 `000X_description.sql` 형식의 새 SQL 파일을 작성합니다.
- **목적**: 프로젝트의 모든 데이터베이스 변경 이력을 코드로 관리하고 추적합니다.

### 2단계: 데이터베이스에 직접 적용
- **작업**: 생성한 SQL 파일의 내용을 복사하여, **Supabase 대시보드의 `SQL Editor`에서 직접 실행**합니다.
- **목적**: 실제 원격 데이터베이스의 스키마를 최신 상태로 업데이트합니다.
- **주의**: 이 프로젝트는 원격 DB만 사용하므로, 로컬 파일 생성만으로는 DB에 아무런 변화도 일어나지 않습니다. 반드시 수동으로 DB에 적용해야 합니다.