import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/remote/api-client';
import { GetMessagesResponseSchema, TMessageWithUser } from '@/features/chat/lib/dto';

export const getMessages = async (roomId: string): Promise<TMessageWithUser[]> => {
  const response = await apiClient.get(`/api/chat-rooms/${roomId}/messages`);
  const validatedData = GetMessagesResponseSchema.parse(response.data.data);
  return validatedData;
};

export const useGetMessages = (roomId: string) => {
  return useQuery({
    queryKey: ['chat', 'messages', roomId],
    queryFn: () => getMessages(roomId),
    refetchInterval: 2000, // 2초마다 폴링
    staleTime: 1000, // 1초 동안은 캐시된 데이터 사용
    enabled: !!roomId, // roomId가 있을 때만 쿼리 실행
  });
};
