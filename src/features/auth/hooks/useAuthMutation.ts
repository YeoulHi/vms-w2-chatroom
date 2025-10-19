'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { apiClient } from '@/lib/remote/api-client';
import {
  type LoginPayload,
  type SignUpPayload,
  type AuthResponse,
} from '@/features/auth/lib/dto';
import {
  AUTH_ERRORS,
  AUTH_ERROR_MESSAGES,
} from '@/features/auth/backend/error';

type ErrorResponse = {
  error?: {
    code?: string;
    message?: string;
  };
};

/**
 * 회원가입 API 호출
 */
const signupApi = async (payload: SignUpPayload): Promise<AuthResponse> => {
  const { data } = await apiClient.post<AuthResponse>(
    '/api/auth/signup',
    payload,
  );
  return data;
};

/**
 * 로그인 API 호출
 */
const loginApi = async (payload: LoginPayload): Promise<AuthResponse> => {
  const { data } = await apiClient.post<AuthResponse>(
    '/api/auth/login',
    payload,
  );
  return data;
};

/**
 * 에러 코드에 따른 사용자 메시지 반환
 */
const getErrorMessage = (code?: string): string => {
  if (!code) return AUTH_ERROR_MESSAGES.SIGNUP_FAILED;

  const message = AUTH_ERROR_MESSAGES[
    code as keyof typeof AUTH_ERROR_MESSAGES
  ] as string | undefined;

  return message ?? AUTH_ERROR_MESSAGES.SIGNUP_FAILED;
};

/**
 * 회원가입 Mutation 훅
 */
export const useSignupMutation = () => {
  const router = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signupApi,
    onSuccess: (data) => {
      // 로컬 스토리지 또는 Context에 사용자 정보 저장
      // (실제 구현은 CurrentUserContext에서 처리)
      toast({
        description: `${data.nickname}님, 환영합니다!`,
        duration: 2000,
      });

      // 캐시 무효화
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });

      // 채팅방 목록 페이지로 리디렉션
      router.push('/chatrooms');
    },
    onError: (error: unknown) => {
      const errorResponse = error as ErrorResponse;
      const errorCode = errorResponse.error?.code;
      const message = getErrorMessage(errorCode);

      toast({
        variant: 'destructive',
        description: message,
        duration: 3000,
      });
    },
  });
};

/**
 * 로그인 Mutation 훅
 */
export const useLoginMutation = () => {
  const router = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginApi,
    onSuccess: (data) => {
      // 로컬 스토리지 또는 Context에 사용자 정보 저장
      // (실제 구현은 CurrentUserContext에서 처리)
      toast({
        description: `${data.nickname}님, 로그인되었습니다.`,
        duration: 2000,
      });

      // 캐시 무효화
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });

      // 채팅방 목록 페이지로 리디렉션
      router.push('/chatrooms');
    },
    onError: (error: unknown) => {
      const errorResponse = error as ErrorResponse;
      const errorCode = errorResponse.error?.code;
      const message = getErrorMessage(errorCode);

      toast({
        variant: 'destructive',
        description: message,
        duration: 3000,
      });
    },
  });
};
