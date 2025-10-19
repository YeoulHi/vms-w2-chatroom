/**
 * 인증 관련 에러 코드
 * 모든 에러 응답은 {code, message} 구조로 반환됨
 */
export const AUTH_ERRORS = {
  EMAIL_ALREADY_EXISTS: 'EMAIL_ALREADY_EXISTS',
  NICKNAME_ALREADY_EXISTS: 'NICKNAME_ALREADY_EXISTS',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  SIGNUP_FAILED: 'SIGNUP_FAILED',
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  PASSWORD_MISMATCH: 'PASSWORD_MISMATCH',
} as const;

/**
 * 에러 코드별 사용자 친화적 메시지
 */
export const AUTH_ERROR_MESSAGES: Record<string, string> = {
  EMAIL_ALREADY_EXISTS: '이미 사용 중인 이메일입니다.',
  NICKNAME_ALREADY_EXISTS: '이미 사용 중인 닉네임입니다.',
  INVALID_CREDENTIALS: '이메일 또는 비밀번호를 확인해주세요.',
  SIGNUP_FAILED: '회원가입에 실패했습니다. 잠시 후 다시 시도해주세요.',
  USER_NOT_FOUND: '가입되지 않은 이메일입니다.',
  PASSWORD_MISMATCH: '비밀번호가 일치하지 않습니다.',
};
