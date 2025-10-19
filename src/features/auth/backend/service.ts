import type { SupabaseClient } from '@supabase/supabase-js';
import { compare, hash } from 'bcryptjs';
import {
  failure,
  success,
  type HandlerResult,
} from '@/backend/http/response';
import {
  AuthResponseSchema,
  LoginPayload,
  SignUpPayload,
  UserRowSchema,
  type AuthResponse,
  type UserRow,
} from '@/features/auth/backend/schema';
import {
  AUTH_ERRORS,
  AUTH_ERROR_MESSAGES,
} from '@/features/auth/backend/error';

const USERS_TABLE = 'users';
const HASH_ROUNDS = 10;

/**
 * 사용자 회원가입
 * 이메일과 닉네임 중복 확인 후 사용자 정보를 DB에 저장
 */
export const signupUser = async (
  client: SupabaseClient,
  payload: SignUpPayload,
): Promise<
  HandlerResult<
    AuthResponse,
    (typeof AUTH_ERRORS)[keyof typeof AUTH_ERRORS],
    unknown
  >
> => {
  const { email, nickname, password } = payload;

  // 1. 이메일 중복 확인
  const { data: existingEmail, error: emailError } = await client
    .from(USERS_TABLE)
    .select('id')
    .eq('email', email)
    .maybeSingle<{ id: string }>();

  if (emailError) {
    return failure(
      500,
      AUTH_ERRORS.SIGNUP_FAILED,
      AUTH_ERROR_MESSAGES.SIGNUP_FAILED,
    );
  }

  if (existingEmail) {
    return failure(
      409,
      AUTH_ERRORS.EMAIL_ALREADY_EXISTS,
      AUTH_ERROR_MESSAGES.EMAIL_ALREADY_EXISTS,
    );
  }

  // 2. 닉네임 중복 확인
  const { data: existingNickname, error: nicknameError } = await client
    .from(USERS_TABLE)
    .select('id')
    .eq('nickname', nickname)
    .maybeSingle<{ id: string }>();

  if (nicknameError) {
    return failure(
      500,
      AUTH_ERRORS.SIGNUP_FAILED,
      AUTH_ERROR_MESSAGES.SIGNUP_FAILED,
    );
  }

  if (existingNickname) {
    return failure(
      409,
      AUTH_ERRORS.NICKNAME_ALREADY_EXISTS,
      AUTH_ERROR_MESSAGES.NICKNAME_ALREADY_EXISTS,
    );
  }

  // 3. 비밀번호 해싱
  let hashedPassword: string;
  try {
    hashedPassword = await hash(password, HASH_ROUNDS);
  } catch (hashError) {
    return failure(
      500,
      AUTH_ERRORS.SIGNUP_FAILED,
      AUTH_ERROR_MESSAGES.SIGNUP_FAILED,
    );
  }

  // 4. 사용자 데이터 삽입
  const { data: newUser, error: insertError } = await client
    .from(USERS_TABLE)
    .insert({
      email,
      nickname,
      password: hashedPassword,
    })
    .select('id, email, nickname, created_at')
    .single<Omit<UserRow, 'password' | 'updated_at'>>();

  if (insertError || !newUser) {
    return failure(
      500,
      AUTH_ERRORS.SIGNUP_FAILED,
      AUTH_ERROR_MESSAGES.SIGNUP_FAILED,
    );
  }

  // 5. 응답 포맷팅
  const response = {
    id: newUser.id,
    email: newUser.email,
    nickname: newUser.nickname,
    createdAt: newUser.created_at,
  } satisfies AuthResponse;

  const parsed = AuthResponseSchema.safeParse(response);
  if (!parsed.success) {
    return failure(
      500,
      AUTH_ERRORS.SIGNUP_FAILED,
      AUTH_ERROR_MESSAGES.SIGNUP_FAILED,
      parsed.error.format(),
    );
  }

  return success(parsed.data, 201);
};

/**
 * 사용자 로그인
 * 이메일과 비밀번호 검증
 */
export const loginUser = async (
  client: SupabaseClient,
  payload: LoginPayload,
): Promise<
  HandlerResult<
    AuthResponse,
    (typeof AUTH_ERRORS)[keyof typeof AUTH_ERRORS],
    unknown
  >
> => {
  const { email, password } = payload;

  // 1. 이메일로 사용자 조회
  const { data: user, error: queryError } = await client
    .from(USERS_TABLE)
    .select('id, email, nickname, password, created_at')
    .eq('email', email)
    .maybeSingle<UserRow>();

  if (queryError) {
    return failure(
      500,
      AUTH_ERRORS.SIGNUP_FAILED,
      AUTH_ERROR_MESSAGES.SIGNUP_FAILED,
    );
  }

  if (!user) {
    // 보안: 사용자 없음과 비밀번호 불일치를 구분하지 않음
    return failure(
      401,
      AUTH_ERRORS.INVALID_CREDENTIALS,
      AUTH_ERROR_MESSAGES.INVALID_CREDENTIALS,
    );
  }

  // 2. 비밀번호 검증
  let isPasswordValid = false;
  try {
    isPasswordValid = await compare(password, user.password);
  } catch (compareError) {
    return failure(
      500,
      AUTH_ERRORS.SIGNUP_FAILED,
      AUTH_ERROR_MESSAGES.SIGNUP_FAILED,
    );
  }

  if (!isPasswordValid) {
    return failure(
      401,
      AUTH_ERRORS.INVALID_CREDENTIALS,
      AUTH_ERROR_MESSAGES.INVALID_CREDENTIALS,
    );
  }

  // 3. 응답 포맷팅
  const response = {
    id: user.id,
    email: user.email,
    nickname: user.nickname,
    createdAt: user.created_at,
  } satisfies AuthResponse;

  const parsed = AuthResponseSchema.safeParse(response);
  if (!parsed.success) {
    return failure(
      500,
      AUTH_ERRORS.SIGNUP_FAILED,
      AUTH_ERROR_MESSAGES.SIGNUP_FAILED,
      parsed.error.format(),
    );
  }

  return success(parsed.data, 200);
};
