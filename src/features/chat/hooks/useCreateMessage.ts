import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/remote/api-client';
import { CreateMessageSchema } from '@/features/chat/lib/dto';
import type { z } from 'zod';

type CreateMessagePayload = z.infer<typeof CreateMessageSchema>;

export const createMessage = async (roomId: string, payload: CreateMessagePayload) => {
  const response = await apiClient.post(`/api/chat-rooms/${roomId}/messages`, payload);
  return response.data;
};

export const useCreateMessage = (roomId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateMessagePayload) => createMessage(roomId, payload),
    onSuccess: () => {
      // 메시지 전송 성공 시, 해당 채팅방의 메시지 목록 쿼리를 무효화하여
      // useGetMessages가 즉시 새로운 데이터를 가져오도록 함
      return queryClient.invalidateQueries({
        queryKey: ['chat', 'messages', roomId],
      });
    },
    // TODO: onError 핸들링 (e.g., 토스트 메시지 표시)
  });
};
