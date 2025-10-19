'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import { AuthForm } from '@/features/auth/components/AuthForm';

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useCurrentUser();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push('/chatrooms');
    }
  }, [isLoading, isAuthenticated, router]);

  // 로딩 중일 때 표시
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
        <div className="text-slate-300">세션 확인 중...</div>
      </div>
    );
  }

  // 이미 인증된 사용자는 리디렉션되므로 여기 도달하지 않음
  if (isAuthenticated) {
    return null;
  }

  return <AuthForm />;
}
