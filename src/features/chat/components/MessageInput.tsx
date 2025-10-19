import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { useCreateMessage } from '@/features/chat/hooks/useCreateMessage';
import { CreateMessageSchema } from '@/features/chat/lib/dto';
import { SendHorizonal, X } from 'lucide-react';
import { useReply } from '@/features/chat/context/ReplyContext';

type MessageInputProps = {
  roomId: string;
};

export const MessageInput = ({ roomId }: MessageInputProps) => {
  const { replyingTo, setReplyingTo } = useReply();

  const form = useForm<z.infer<typeof CreateMessageSchema>>({
    resolver: zodResolver(CreateMessageSchema),
    defaultValues: {
      content: '',
      parent_message_id: undefined,
    },
  });

  const { mutate: createMessage, isPending } = useCreateMessage(roomId);

  const onSubmit = (values: z.infer<typeof CreateMessageSchema>) => {
    const payload = {
      ...values,
      parent_message_id: replyingTo?.id,
    };
    createMessage(payload, {
      onSuccess: () => {
        form.reset();
        setReplyingTo(null);
      },
    });
  };

  return (
    <div className="flex flex-col">
      {replyingTo && (
        <div className="p-2 border-t border-b bg-gray-50 text-sm text-gray-600 flex justify-between items-center">
          <span>
            <strong>@{replyingTo.nickname}</strong>님에게 답장하는 중
          </span>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setReplyingTo(null)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-center gap-2 p-2">
          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem className="flex-grow">
                <FormControl>
                  <Input
                    {...field}
                    placeholder="메시지를 입력하세요..."
                    autoComplete="off"
                    disabled={isPending}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={isPending || !form.formState.isValid} size="icon">
            <SendHorizonal className="h-4 w-4" />
            <span className="sr-only">메시지 전송</span>
          </Button>
        </form>
      </Form>
    </div>
  );
};
