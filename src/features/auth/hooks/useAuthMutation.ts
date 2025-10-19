'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { getSupabaseBrowserClient } from '@/lib/supabase/browser-client';
import {
  type LoginPayload,
  type SignUpPayload,
  type AuthResponse,
} from '@/features/auth/lib/dto';

type SupabaseError = {
  message: string;
  status?: number;
};

/**
 * 회원가입 API 호출
 * Supabase Auth만 사용
 */
const signupApi = async (payload: SignUpPayload): Promise<AuthResponse> => {
  const supabase = getSupabaseBrowserClient();

  // Supabase Auth에 사용자 등록
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: payload.email,
    password: payload.password,
    options: {
      data: {
        nickname: payload.nickname,
      },
    },
  });

  if (authError) {
    throw authError;
  }

  if (!authData.user) {
    throw new Error('사용자 생성에 실패했습니다.');
  }

  return {
    id: authData.user.id,
    email: authData.user.email ?? payload.email,
    nickname: payload.nickname,
    createdAt: authData.user.created_at ?? new Date().toISOString(),
  };
};

/**
 * 로그인 API 호출
 * Supabase Auth만 사용
 */
const loginApi = async (payload: LoginPayload): Promise<AuthResponse> => {
  const supabase = getSupabaseBrowserClient();

  // Supabase Auth로 로그인
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: payload.email,
    password: payload.password,
  });

  if (authError) {
    throw authError;
  }

  if (!authData.user) {
    throw new Error('로그인에 실패했습니다.');
  }

  return {
    id: authData.user.id,
    email: authData.user.email ?? payload.email,
    nickname: (authData.user.user_metadata?.nickname as string) ?? authData.user.email ?? '',
    createdAt: authData.user.created_at ?? new Date().toISOString(),
  };
};

/**
 * Supabase 에러 메시지를 사용자 친화적으로 변환
 */
const getErrorMessage = (error: unknown): string => {
  const supabaseError = error as SupabaseError;
  const message = supabaseError.message?.toLowerCase() ?? '';

  if (message.includes('invalid login credentials') || message.includes('invalid') || message.includes('credentials')) {
    return '이메일 또는 비밀번호를 확인해주세요.';
  }

  if (message.includes('user already registered') || message.includes('already')) {
    return '이미 가입된 이메일입니다.';
  }

  if (message.includes('email') && message.includes('invalid')) {
    return '유효한 이메일 주소를 입력해주세요.';
  }

  if (message.includes('password')) {
    return '비밀번호는 최소 6자 이상이어야 합니다.';
  }

  return supabaseError.message ?? '요청 처리에 실패했습니다.';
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
      // 회원가입 성공 메시지
      toast({
        description: '회원가입이 완료되었습니다.',
        duration: 3000,
      });

      // 캐시 무효화하여 자동 로그인 상태 반영
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });

      // 채팅방 목록 페이지로 리디렉션 (Supabase Auth가 자동으로 세션 생성)
      router.push('/chatrooms');
    },
    onError: (error: unknown) => {
      const message = getErrorMessage(error);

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
      // 로그인 성공 메시지
      toast({
        description: `${data.nickname}님, 로그인되었습니다.`,
        duration: 2000,
      });

      // 캐시 무효화하여 인증 상태 업데이트
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });

      // 채팅방 목록 페이지로 리디렉션
      router.push('/chatrooms');
    },
    onError: (error: unknown) => {
      const message = getErrorMessage(error);

      toast({
        variant: 'destructive',
        description: message,
        duration: 3000,
      });
    },
  });
};
