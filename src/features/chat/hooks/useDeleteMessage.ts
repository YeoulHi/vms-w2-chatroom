import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/remote/api-client';
import { useToast } from '@/hooks/use-toast';

export function useDeleteMessage(roomId: string) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (messageId: string) => {
      return apiClient.delete(`/api/messages/${messageId}`);
    },
    onSuccess: () => {
      // Refresh messages list
      queryClient.invalidateQueries({ queryKey: ['chat', 'messages', roomId] });
    },
    onError: (error) => {
      toast({
        title: '삭제 실패',
        description: '메시지를 삭제할 수 없습니다.',
        variant: 'destructive',
      });
      console.error('Failed to delete message:', error);
    },
  });
}

