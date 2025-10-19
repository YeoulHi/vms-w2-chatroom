'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { getSupabaseBrowserClient } from '@/lib/supabase/browser-client';

/**
 * 로그아웃 API 호출
 */
const logoutApi = async (): Promise<void> => {
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }
};

/**
 * 로그아웃 Mutation 훅
 */
export const useLogoutMutation = () => {
  const router = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutApi,
    onSuccess: () => {
      // 로그아웃 성공 메시지
      toast({
        description: '로그아웃되었습니다.',
        duration: 2000,
      });

      // 모든 캐시 무효화
      queryClient.clear();

      // 루트 페이지로 리디렉션
      router.push('/');
    },
    onError: () => {
      toast({
        variant: 'destructive',
        description: '로그아웃에 실패했습니다.',
        duration: 3000,
      });
    },
  });
};
