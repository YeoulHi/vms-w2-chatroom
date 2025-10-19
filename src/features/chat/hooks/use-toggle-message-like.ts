import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/remote/api-client';
import { useToast } from '@/hooks/use-toast';

export function useToggleMessageLike(roomId: string) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (messageId: string) => apiClient.post(`/api/messages/${messageId}/like`, {}),
    onSuccess: () => {
      // Invalidate the messages query to refetch the data with updated like status
      queryClient.invalidateQueries({ queryKey: ['chat', 'messages', roomId] });
    },
    onError: (error) => {
      toast({
        title: '오류',
        description: '요청에 실패했습니다.',
        variant: 'destructive',
      });
      console.error('Failed to toggle message like:', error);
    },
  });
}
