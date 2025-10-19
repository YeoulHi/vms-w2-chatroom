/**
 * 채팅방 기능 관련 에러 코드
 */
export const CHAT_ROOM_ERRORS = {
  CREATE_FAILED: 'CHAT_ROOM_CREATE_FAILED',
  FETCH_FAILED: 'CHAT_ROOM_FETCH_FAILED',
  NOT_FOUND: 'CHAT_ROOM_NOT_FOUND',
} as const;

/**
 * 에러 메시지
 */
export const CHAT_ROOM_ERROR_MESSAGES = {
  CREATE_FAILED: '채팅방 생성에 실패했습니다.',
  FETCH_FAILED: '채팅방 목록을 불러오는데 실패했습니다.',
  NOT_FOUND: '채팅방을 찾을 수 없습니다.',
} as const;
