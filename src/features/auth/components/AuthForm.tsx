'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import {
  LoginSchema,
  SignUpSchema,
  type LoginPayload,
  type SignUpPayload,
} from '@/features/auth/lib/dto';
import { useLoginMutation, useSignupMutation } from '@/features/auth/hooks/useAuthMutation';

export const AuthForm = () => {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  const emailFromSignup = searchParams.get('email');

  const loginForm = useForm<LoginPayload>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: emailFromSignup || '',
      password: '',
    },
  });

  // 회원가입 후 로그인 탭으로 전환
  useEffect(() => {
    if (emailFromSignup) {
      setActiveTab('login');
    }
  }, [emailFromSignup]);

  const signupForm = useForm<SignUpPayload>({
    resolver: zodResolver(SignUpSchema),
    defaultValues: {
      email: '',
      nickname: '',
      password: '',
    },
  });

  const loginMutation = useLoginMutation();
  const signupMutation = useSignupMutation();

  const handleLoginSubmit = (data: LoginPayload) => {
    loginMutation.mutate(data);
  };

  const handleSignupSubmit = (data: SignUpPayload) => {
    signupMutation.mutate(data);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
      <div className="w-full max-w-md rounded-lg border border-slate-700 bg-slate-900/80 p-8 shadow-xl">
        <h1 className="mb-8 text-center text-2xl font-bold text-white">
          SuperChat
        </h1>

        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as 'login' | 'signup')}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="login">로그인</TabsTrigger>
            <TabsTrigger value="signup">회원가입</TabsTrigger>
          </TabsList>

          {/* 로그인 탭 */}
          <TabsContent value="login" className="space-y-4">
            <Form {...loginForm}>
              <form
                onSubmit={loginForm.handleSubmit(handleLoginSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={loginForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <Label htmlFor="login-email" className="text-slate-200">
                        이메일
                      </Label>
                      <FormControl>
                        <Input
                          id="login-email"
                          type="email"
                          placeholder="example@email.com"
                          className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-400"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={loginForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <Label
                        htmlFor="login-password"
                        className="text-slate-200"
                      >
                        비밀번호
                      </Label>
                      <FormControl>
                        <Input
                          id="login-password"
                          type="password"
                          placeholder="••••••••"
                          className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-400"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-red-400" />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
                  disabled={loginMutation.isPending}
                >
                  {loginMutation.isPending ? '로그인 중...' : '로그인'}
                </Button>
              </form>
            </Form>
          </TabsContent>

          {/* 회원가입 탭 */}
          <TabsContent value="signup" className="space-y-4">
            <Form {...signupForm}>
              <form
                onSubmit={signupForm.handleSubmit(handleSignupSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={signupForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <Label
                        htmlFor="signup-email"
                        className="text-slate-200"
                      >
                        이메일
                      </Label>
                      <FormControl>
                        <Input
                          id="signup-email"
                          type="email"
                          placeholder="example@email.com"
                          className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-400"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={signupForm.control}
                  name="nickname"
                  render={({ field }) => (
                    <FormItem>
                      <Label
                        htmlFor="signup-nickname"
                        className="text-slate-200"
                      >
                        닉네임
                      </Label>
                      <FormControl>
                        <Input
                          id="signup-nickname"
                          type="text"
                          placeholder="닉네임 (최대 20자)"
                          className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-400"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={signupForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <Label
                        htmlFor="signup-password"
                        className="text-slate-200"
                      >
                        비밀번호
                      </Label>
                      <FormControl>
                        <Input
                          id="signup-password"
                          type="password"
                          placeholder="••••••••"
                          className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-400"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-red-400 text-xs" />
                    </FormItem>
                  )}
                />

                <div className="rounded bg-slate-800 p-3 text-xs text-slate-300 space-y-1">
                  <p>비밀번호 요구사항:</p>
                  <ul className="list-disc list-inside space-y-0.5">
                    <li>최소 8자 이상</li>
                    <li>영문, 숫자, 특수문자(!@#$%^&*) 포함</li>
                  </ul>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
                  disabled={signupMutation.isPending}
                >
                  {signupMutation.isPending ? '가입 중...' : '회원가입'}
                </Button>
              </form>
            </Form>
          </TabsContent>
        </Tabs>

        <p className="mt-6 text-center text-xs text-slate-400">
          모든 사용자가 모든 채팅방에 접근할 수 있습니다.
        </p>
      </div>
    </div>
  );
};
