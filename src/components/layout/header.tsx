'use client';

import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import { useLogoutMutation } from '@/features/auth/hooks/useLogoutMutation';

/**
 * 공통 헤더 컴포넌트
 * 사용자 정보와 로그아웃 버튼 표시
 */
export const Header = () => {
  const { user, isAuthenticated } = useCurrentUser();
  const { mutate: logout, isPending } = useLogoutMutation();

  if (!isAuthenticated || !user) {
    return null;
  }

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="border-b">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">SuperChat</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end">
            <span className="text-sm font-medium">
              {(user.userMetadata?.nickname as string | undefined) ?? user.email}
            </span>
            <span className="text-xs text-muted-foreground">{user.email}</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            disabled={isPending}
            className="gap-2"
          >
            <LogOut className="h-4 w-4" />
            로그아웃
          </Button>
        </div>
      </div>
    </header>
  );
};
