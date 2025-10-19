## 🤖 서브 에이전트 (Sub-Agents)

### plan-ref-linker

**목적**: `docs/pages/[feature]/plan.md` 문서 상단에 참조 문서 목록을 자동으로 추가

**사용 시점**:
- plan.md 파일을 새로 작성한 후
- 사용자가 "참조 문서 추가해줘" 또는 "plan에 링크 넣어줘" 요청 시
- plan.md를 열고 어떤 spec을 참조하는지 확인이 필요할 때

**입력**: plan.md 파일 경로

**출력**: plan.md 상단에 다음 섹션 추가
```markdown
## 📚 참조 문서

**프로젝트 문서**
- [PRD](../../prd.md)
- [사용자 흐름](../../userflow.md)
- [데이터베이스 설계](../../database.md)
- [프로젝트 목표](../../goal.md)

**관련 기능 명세**
- [004: 메시지 전송](../../004/spec.md)
- [005: 메시지 목록 조회 (Polling)](../../005/spec.md)
```

**처리 로직**:
1. plan.md에서 API 엔드포인트, 테이블명 추출
2. `docs/00[X]/spec.md` 파일들과 매칭
3. 필수 문서 4개(prd, userflow, database, goal) + 관련 spec 링크 생성
4. plan.md 상단에 "📚 참조 문서" 섹션 삽입 (이미 있으면 업데이트)
