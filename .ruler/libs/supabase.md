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