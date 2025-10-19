import { z } from 'zod';

/**
 * 로그인 폼 스키마
 * 이메일과 비밀번호 필드만 포함
 */
export const LoginSchema = z.object({
  email: z.string().email('유효한 이메일을 입력해주세요.'),
  password: z.string().min(1, '비밀번호를 입력해주세요.'),
});

export type LoginPayload = z.infer<typeof LoginSchema>;

/**
 * 회원가입 폼 스키마
 * PRD 명시 규칙:
 * - 이메일: 올바른 형식
 * - 닉네임: 최대 20자, 영문/숫자/한글만 허용
 * - 비밀번호: 최소 8자 이상, 영문/숫자/특수문자 조합
 */
export const SignUpSchema = z.object({
  email: z
    .string()
    .email('유효한 이메일을 입력해주세요.')
    .min(1, '이메일을 입력해주세요.'),
  nickname: z
    .string()
    .min(1, '닉네임을 입력해주세요.')
    .max(20, '닉네임은 최대 20자까지 입력 가능합니다.')
    .regex(/^[a-zA-Z0-9가-힣]+$/, '닉네임은 영문, 숫자, 한글만 사용 가능합니다.'),
  password: z
    .string()
    .min(8, '비밀번호는 최소 8자 이상이어야 합니다.')
    .regex(/^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*])/, '비밀번호는 영문, 숫자, 특수문자를 포함해야 합니다.'),
});

export type SignUpPayload = z.infer<typeof SignUpSchema>;

/**
 * API 응답 스키마
 */
export const AuthResponseSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  nickname: z.string(),
  createdAt: z.string(),
});

export type AuthResponse = z.infer<typeof AuthResponseSchema>;

/**
 * 데이터베이스 행 스키마
 */
export const UserRowSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  nickname: z.string(),
  password: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type UserRow = z.infer<typeof UserRowSchema>;
