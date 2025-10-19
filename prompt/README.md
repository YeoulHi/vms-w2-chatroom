# 프롬프트 기반 개발 워크플로우

이 디렉토리의 프롬프트들은 W2-Concert 프로젝트의 기능 개발 워크플로우를 자동화하고 표준화하기 위해 사용됩니다.
개발 프로세스는 다음 5단계의 프롬프트를 순차적으로 실행하여 진행됩니다.

## 개발 프로세스

### 1. 유스케이스 정의 (`pt-usecase.md`)
- **입력**: `docs/userflow.md`의 특정 기능 번호
- **출력**:
    - 상세 유스케이스, 시나리오, 비즈니스 규칙이 포함된 `docs/00N/spec.md` 파일
    - PlantUML 시퀀스 다이어그램

### 2. 데이터베이스 스키마 설계 (`pt-database-schema.md`)
- **입력**: 확정된 유저플로우 및 기능 명세
- **출력**:
    - 데이터베이스 스키마 정의가 포함된 `docs/database.md` 파일
    - Supabase 마이그레이션을 위한 `supabase/migrations/000N_... .sql` 파일

### 3. 애플리케이션 계획 수립 (`pt-plan.md`)
- **입력**: 페이지 이름, 관련 `spec.md` 문서
- **출력**:
    - 모듈 구조, 다이어그램, 구체적인 구현 계획이 포함된 `docs/pages/[pageName]/plan.md` 파일

### 4. 상태 관리 설계 (`pt-state-design.md`)
- **입력**: `plan.md`에서 정의된 상태 관련 계획
- **출력**:
    - Flux 패턴, Context API, `useReducer`를 사용한 상세 상태 관리 설계 문서 (`docs/state/context-[...].md`)
    - 상태, 액션, 컨텍스트 Provider의 인터페이스 정의

### 5. 기능 구현 (`pt-implement.md`)
- **입력**: 동적으로 참조된 모든 관련 문서 (`spec.md`, `plan.md` 등)
- **출력**:
    - 실제 기능 코드
    - 타입, 린트, 빌드 에러가 없는 최종 결과물
