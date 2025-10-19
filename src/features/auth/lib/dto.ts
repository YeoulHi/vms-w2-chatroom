/**
 * 프론트엔드 DTO 재노출
 * 백엔드 스키마를 프론트엔드에서 사용할 수 있도록 재노출합니다.
 */

export {
  LoginSchema,
  SignUpSchema,
  type LoginPayload,
  type SignUpPayload,
  type AuthResponse,
} from '@/features/auth/backend/schema';
