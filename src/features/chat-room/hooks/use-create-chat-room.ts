'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiClient } from '@/lib/remote/api-client';
import type {
  ChatRoom,
  CreateChatRoomPayload,
} from '@/features/chat-room/lib/dto';

type ErrorResponse = {
  error?: {
    code?: string;
    message?: string;
  };
};

/**
 * 채팅방 생성 API 호출
 */
const createChatRoomApi = async (
  payload: CreateChatRoomPayload,
): Promise<ChatRoom> => {
  const { data } = await apiClient.post<ChatRoom>('/api/chatrooms', payload);
  return data;
};

/**
 * 채팅방 생성 Mutation 훅
 * 성공 시 채팅방 목록 갱신 및 토스트 메시지 표시
 */
export const useCreateChatRoom = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createChatRoomApi,
    onSuccess: () => {
      // 채팅방 목록 캐시 무효화 (자동 갱신)
      queryClient.invalidateQueries({ queryKey: ['chat-rooms', 'list'] });

      // 성공 토스트
      toast({
        description: '채팅방이 생성되었습니다.',
        duration: 2000,
      });
    },
    onError: (error: unknown) => {
      const errorResponse = error as ErrorResponse;
      const message =
        errorResponse.error?.message ?? '채팅방 생성에 실패했습니다.';

      toast({
        variant: 'destructive',
        description: message,
        duration: 3000,
      });
    },
  });
};
