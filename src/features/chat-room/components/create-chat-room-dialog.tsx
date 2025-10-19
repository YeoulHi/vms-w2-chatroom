'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useCreateChatRoom } from '@/features/chat-room/hooks/use-create-chat-room';
import {
  CreateChatRoomSchema,
  type CreateChatRoomPayload,
} from '@/features/chat-room/lib/dto';

/**
 * 채팅방 생성 다이얼로그 컴포넌트
 * 채팅방 이름을 입력받아 생성
 */
export const CreateChatRoomDialog = () => {
  const [open, setOpen] = useState(false);
  const { mutate: createChatRoom, isPending } = useCreateChatRoom();

  const form = useForm<CreateChatRoomPayload>({
    resolver: zodResolver(CreateChatRoomSchema),
    defaultValues: {
      name: '',
    },
  });

  const onSubmit = (data: CreateChatRoomPayload) => {
    createChatRoom(data, {
      onSuccess: () => {
        form.reset();
        setOpen(false);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          채팅방 추가하기
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>새 채팅방 만들기</DialogTitle>
          <DialogDescription>
            채팅방 이름을 입력하고 추가 버튼을 눌러주세요.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>채팅방 이름</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="채팅방 이름을 입력하세요"
                      {...field}
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isPending}
              >
                취소
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? '추가 중...' : '추가'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
