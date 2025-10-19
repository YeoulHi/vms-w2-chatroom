# 데이터베이스 설계

이 문서는 `userflow.md`에 정의된 기능 흐름을 기반으로, 프로젝트에 필요한 데이터베이스의 흐름과 스키마를 정의합니다.

---

### 1. 데이터 흐름 (Data Flow)

각 기능별 데이터의 흐름은 다음과 같이 요약할 수 있습니다.

- **사용자 회원가입**: `Client` → `INSERT INTO users`
- **사용자 로그인**: `Client` → `SELECT FROM users`
- **채팅방 생성**: `Client` → `INSERT INTO chatrooms`
- **채팅방 목록 조회**: `Client` → `SELECT FROM chatrooms`
- **메시지 전송**: `Client` → `INSERT INTO messages`
- **메시지 목록 조회**: `Client` → `SELECT FROM messages` (필요시 `users`, `message_likes`와 JOIN)
- **메시지 답장**: `Client` → `INSERT INTO messages` (이때 `parent_message_id` 포함)
- **메시지 좋아요**: `Client` → `INSERT/DELETE FROM message_likes`
- **메시지 삭제**: `Client` → `UPDATE messages SET deleted_at = now()` (Soft Delete)

---

### 2. 데이터베이스 스키마

#### 가. `users`
사용자 계정 정보를 저장합니다. `auth.users` 테이블과 동기화됩니다.

| Column | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | **Primary Key**, `default gen_random_uuid()` | 사용자의 고유 식별자 (auth.users.id와 동일) |
| `email` | `text` | **Unique**, `Not Null` | 로그인 시 사용될 이메일 |
| `nickname` | `text` | `Not Null` | 채팅에서 보여질 사용자 닉네임 |
| `avatar_url` | `text` | `Nullable` | 사용자 프로필 이미지 URL |
| `password` | `text` | `Nullable` | 해시하여 저장될 비밀번호 (Supabase Auth 사용 시 null) |
| `created_at` | `timestamptz` | `default now()` | 생성 일시 |
| `updated_at` | `timestamptz` | `default now()` | 마지막 수정 일시 |

<br>

#### 나. `chatrooms`
생성된 채팅방의 정보를 저장합니다.

| Column | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | **Primary Key**, `default gen_random_uuid()` | 채팅방의 고유 식별자 |
| `name` | `text` | `Not Null` | 채팅방 이름 |
| `creator_id` | `uuid` | **Foreign Key** (`users.id`) | 채팅방을 생성한 사용자의 ID |
| `created_at` | `timestamptz` | `default now()` | 생성 일시 |
| `updated_at` | `timestamptz` | `default now()` | 마지막 수정 일시 |

<br>

#### 다. `messages`
채팅 메시지 정보를 저장합니다.

| Column | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | **Primary Key**, `default gen_random_uuid()` | 메시지의 고유 식별자 |
| `chatroom_id` | `uuid` | **Foreign Key** (`chatrooms.id`), `Not Null` | 메시지가 속한 채팅방 ID |
| `user_id` | `uuid` | **Foreign Key** (`users.id`), `Not Null` | 메시지를 작성한 사용자 ID |
| `content` | `text` | | 메시지 내용 (텍스트/이모지) |
| `parent_message_id` | `uuid` | **Foreign Key** (`messages.id`), `Nullable` | **(답장 기능)** 답장할 원본 메시지 ID |
| `deleted_at` | `timestamptz` | `Nullable` | **(삭제 기능)** 삭제된 시간 (Soft Delete) |
| `created_at` | `timestamptz` | `default now()` | 생성 일시 |
| `updated_at` | `timestamptz` | `default now()` | 마지막 수정 일시 |

<br>

#### 라. `message_likes`
메시지 '좋아요' 정보를 저장하는 테이블입니다. (다대다 관계)

| Column | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `message_id` | `uuid` | **Foreign Key** (`messages.id`), **Composite PK** | '좋아요'를 받은 메시지 ID |
| `user_id` | `uuid` | **Foreign Key** (`users.id`), **Composite PK** | '좋아요'를 누른 사용자 ID |
| `created_at` | `timestamptz` | `default now()` | '좋아요'를 누른 시간 |

> **설계 노트**: `message_likes` 테이블에서 `(message_id, user_id)`를 복합 기본 키(Composite Primary Key)로 설정하면, 한 명의 사용자가 동일한 메시지에 '좋아요'를 여러 번 누르는 것을 방지할 수 있습니다.