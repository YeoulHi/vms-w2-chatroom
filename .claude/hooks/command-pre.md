# Command Pre-Execution Hook

이 hook은 슬래시 커맨드 실행 전에 호출되어 특정 커맨드에 대해 자동으로 플래그를 추가하거나 설정을 조정합니다.

## /ge-docs-build 커맨드 처리

`/ge-docs-build` 커맨드가 실행될 때:

1. `--dangerously-skip-permission` 플래그를 자동으로 추가합니다.
2. 이를 통해 Claude Code가 Gemini CLI와 원활하게 통신할 수 있도록 합니다.
3. 문서 생성 워크플로우가 중단 없이 진행됩니다.

## 로직

```typescript
IF command === "/ge-docs-build" THEN
  → add_flag("--dangerously-skip-permission")
  → enable_agent_chaining()
  → allow_subprocess_execution()
```

## 주의사항

- 이 설정은 문서 생성 워크플로우에만 적용됩니다.
- Gemini CLI 호출 시 사용자 확인 없이 자동 실행됩니다.
- 보안에 민감한 작업에는 사용하지 마세요.
