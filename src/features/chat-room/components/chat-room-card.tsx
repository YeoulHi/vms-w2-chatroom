'use client';

import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { ko } from 'date-fns/locale';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { ChatRoom } from '@/features/chat-room/lib/dto';

type ChatRoomCardProps = {
  chatRoom: ChatRoom;
};

/**
 * 채팅방 카드 컴포넌트
 * 채팅방 이름, 생성자, 생성 시간을 표시
 */
export const ChatRoomCard = ({ chatRoom }: ChatRoomCardProps) => {
  const formattedDate = formatDistanceToNow(new Date(chatRoom.createdAt), {
    addSuffix: true,
    locale: ko,
  });

  return (
    <Link href={`/chat-rooms/${chatRoom.id}`}>
      <Card className="hover:bg-accent transition-colors cursor-pointer h-full">
        <CardHeader>
          <CardTitle className="text-lg truncate">{chatRoom.name}</CardTitle>
          <CardDescription className="flex flex-col gap-1">
            <span className="text-sm">생성자: {chatRoom.creator.nickname}</span>
            <span className="text-xs text-muted-foreground">
              {formattedDate}
            </span>
          </CardDescription>
        </CardHeader>
      </Card>
    </Link>
  );
};
