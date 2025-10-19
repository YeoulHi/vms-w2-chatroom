
## 📖 컨텍스트: 상태 관리 전략

이 문서는 채팅방 상세 페이지와 같이 여러 상태(데이터, 로딩, 사용자 입력 등)와 비즈니스 로직이 복잡하게 얽힌 기능을 효율적으로 관리하기 위한 상태 관리 패턴을 제안합니다. 

**`Context API`와 `useReducer`를 결합**하는 이 접근 방식은 프로젝트의 공식 상태 관리 정책([`policies/state-management.md`](../policies/state-management.md))에서 정의한 **'복잡한 비즈니스 로직 중앙화'** 원칙에 부합합니다.

주요 목표는 다음과 같습니다.
- **캡슐화**: 특정 기능에 필요한 모든 상태와 비동기 로직을 하나의 `Provider` 컴포넌트 안에 캡슐화합니다.
- **관심사 분리**: UI 컴포넌트는 상태 관리 로직으로부터 분리되어, 단순히 `Context`가 제공하는 상태를 표시하고 함수를 호출하는 역할만 담당합니다.
- **예측 가능성**: `reducer`를 통해 상태 변경 로직을 중앙에서 관리하여, 상태 흐름을 예측 가능하고 디버깅하기 쉽게 만듭니다.

---

# 채팅방 상세 페이지 상태 관리 설계 (Context + useReducer)

이 문서는 `Context`와 `useReducer`를 결합하여 채팅방 상세 페이지의 상태를 관리하는 방식을 설계합니다.

## 1. 개요

`ChatProvider`라는 컨텍스트 제공자 컴포넌트를 중심으로 상태 관리 로직을 캡슐화합니다.

- **상태 관리:** `useReducer`를 사용하여 채팅 관련 모든 상태(`messages`, `isLoading` 등)를 관리합니다.
- **비즈니스 로직 캡슐화:** 메시지 조회 및 전송과 같은 비동기 API 호출 로직을 내부에 포함합니다.
- **상태 및 함수 제공:** Context를 통해 하위 컴포넌트에게 현재 `state`와 상태 변경 `함수`들을 노출합니다.

## 2. 데이터 흐름 시각화

```mermaid
graph TD
    subgraph ChatProvider
        direction LR
        
        subgraph "Reducer & State"
            Reducer["chatReducer(state, action)"]
            State["State Object"]
            Reducer -- Updates --> State
        end
        
        subgraph "Side Effects"
            API["API 호출 (fetch/send)"]
        end

        Provider_Functions["제공 함수<br/>- fetchMessages<br/>- sendMessage<br/>..."]
        
        Provider_Functions -- 1. dispatch(START_ACTION) --> Reducer
        Provider_Functions -- 2. API 호출 --> API
        API -- 3. 성공/실패 --> Provider_Functions
        Provider_Functions -- 4. dispatch(RESULT_ACTION) --> Reducer
    end

    subgraph "Consumer Components"
        direction TB
        Consumer1["MessageList (View)"]
        Consumer2["MessageInput (View)"]
    end
    
    State -- 5. 데이터 제공 --> Consumer1 & Consumer2
    Consumer1 & Consumer2 -- 0. 함수 호출 --> Provider_Functions

    classDef provider fill:#DDEEFF,stroke:#333,stroke-width:2px;
    classDef consumer fill:#FFFFCC,stroke:#333,stroke-width:2px;
    ChatProvider, Reducer, State, API, Provider_Functions class provider;
    Consumer1, Consumer2 class consumer;
```

### 흐름 설명

0.  **함수 호출:** 하위 컴포넌트(`MessageInput`)에서 사용자가 '전송' 버튼을 누르면, Context가 제공하는 `sendMessage` 함수를 호출합니다.
1.  **시작 액션 디스패치:** `sendMessage` 함수는 먼저 `SEND_MESSAGE_START` 액션을 `dispatch`하여 `isSendingMessage` 상태를 `true`로 만듭니다.
2.  **API 호출:** `sendMessage` 함수는 실제 메시지 전송 API를 호출합니다.
3.  **API 결과 반환:** API 호출이 성공하거나 실패하면 결과가 `sendMessage` 함수로 돌아옵니다.
4.  **결과 액션 디스패치:** `sendMessage` 함수는 API 결과에 따라 `SEND_MESSAGE_SUCCESS` 또는 `SEND_MESSAGE_FAILURE` 액션을 `dispatch`합니다. Reducer는 이 액션을 받아 `isSendingMessage`를 `false`로 바꾸고, 필요시 `error` 상태를 업데이트합니다.
5.  **상태 전파 및 UI 업데이트:** `State`가 변경되면 `ChatProvider`가 리렌더링되고, Context를 통해 새로운 `state`가 모든 하위 컴포넌트에 전파되어 UI가 최종적으로 업데이트됩니다.

## 3. Context 인터페이스 설계

`ChatProvider`가 하위 컴포넌트에 노출할 `state`와 `함수`들의 명세(인터페이스)입니다.

```typescript:features/chat/context/chat-context.ts
// 채팅 상태 객체의 타입
export type ChatState = {
  messages: Message[];
  newMessageContent: string;
  isLoadingMessages: boolean;
  isSendingMessage: boolean;
  error: string | null;
};

// Context가 제공할 값의 타입
export type ChatContextValue = {
  // 읽기 전용 상태
  state: ChatState;

  // 상태를 변경하는 함수들
  fetchMessages: (roomId: string) => Promise<void>;
  sendMessage: (roomId: string, userId: string, content: string) => Promise<void>;
  updateNewMessageContent: (content: string) => void;
};

// Context 생성 (초기값은 null)
export const ChatContext = createContext<ChatContextValue | null>(null);

// 하위 컴포넌트에서 타입을 보장하며 쉽게 사용하기 위한 커스텀 훅
export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}
```

## 4. 노출되는 변수 및 함수 명세

`ChatProvider`의 하위 컴포넌트들은 `useChat()` 훅을 통해 아래의 값들에 접근할 수 있습니다.

| 이름 | 타입 | 설명 |
| :--- | :--- | :--- |
| **`state`** | `ChatState` | 채팅과 관련된 모든 읽기 전용 상태를 포함하는 객체입니다. |
| `state.messages` | `Message[]` | 화면에 표시될 메시지 목록입니다. |
| `state.newMessageContent` | `string` | `MessageInput`에 바인딩될 입력값입니다. |
| `state.isLoadingMessages` | `boolean` | 메시지 목록을 로딩 중일 때 `true`가 됩니다. (스켈레톤 UI 표시에 사용) |
| `state.isSendingMessage` | `boolean` | 메시지를 전송 중일 때 `true`가 됩니다. (전송 버튼 비활성화에 사용) |
| `state.error` | `string \| null` | API 에러 발생 시 에러 메시지를 담습니다. (토스트 표시에 사용) |
| | | |
| **`fetchMessages`** | `(roomId) => Promise<void>` | 특정 채팅방의 메시지 목록을 비동기적으로 불러옵니다. 내부적으로 `FETCH_MESSAGES_START`, `SUCCESS`/`FAILURE` 액션을 `dispatch`합니다. |
| **`sendMessage`** | `(roomId, userId, content) => Promise<void>` | 새 메시지를 비동기적으로 전송합니다. 내부적으로 `SEND_MESSAGE_START`, `SUCCESS`/`FAILURE` 액션을 `dispatch`합니다. |
| **`updateNewMessageContent`** | `(content) => void` | 사용자가 입력창에 타이핑할 때마다 호출되어 `newMessageContent` 상태를 업데이트합니다. `UPDATE_NEW_MESSAGE_CONTENT` 액션을 `dispatch`합니다. |
