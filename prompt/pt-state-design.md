설계된 `plan.md`를 기반으로, 해당 페이지의 상태 관리를 위한 상세 설계를 진행하라.

Flux 아키텍처에 따라 Context API와 `useReducer` Hook을 사용하는 것을 전제로 한다.

다음 내용을 포함하여 `/docs/state/context-[페이지명].md` 파일로 생성하라.

1.  **상태(State) 인터페이스**: `type State = { ... }` 형태로 상태 객체의 타입을 정의하라.
2.  **액션(Action) 타입**: `type Action = { type: 'ACTION_TYPE'; payload?: any; } | ...` 형태로 모든 액션의 타입을 정의하라.
3.  **리듀서(Reducer) 함수**: 상태와 액션을 받아 새로운 상태를 반환하는 리듀서 함수의 기본 구조를 설명하라.
4.  **컨텍스트(Context) Provider**:
    -   하위 컴포넌트에 노출할 상태(state)와 디스패치(dispatch) 함수를 포함하는 컨텍스트의 인터페이스를 정의하라.
    -   데이터를 불러오고 관리하는 흐름을 Mermaid 문법을 사용하여 시각화하라.
