import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { useCreateMessage } from '@/features/chat/hooks/useCreateMessage';
import { CreateMessageSchema } from '@/features/chat/lib/dto';
import { SendHorizonal } from 'lucide-react';

type MessageInputProps = {
  roomId: string;
};

export const MessageInput = ({ roomId }: MessageInputProps) => {
  const form = useForm<z.infer<typeof CreateMessageSchema>>({
    resolver: zodResolver(CreateMessageSchema),
    defaultValues: {
      content: '',
    },
  });

  const { mutate: createMessage, isPending } = useCreateMessage(roomId);

  const onSubmit = (values: z.infer<typeof CreateMessageSchema>) => {
    createMessage(values, {
      onSuccess: () => {
        form.reset();
      },
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-center gap-2 p-2 border-t">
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
  );
};
