'use client';

import { Loader2 } from 'lucide-react';
import { useGetChatRooms } from '@/features/chat-room/hooks/use-get-chat-rooms';
import { ChatRoomCard } from '@/features/chat-room/components/chat-room-card';

/**
 * 채팅방 목록 컴포넌트
 * 3열 그리드 레이아웃으로 채팅방 카드 표시
 */
export const ChatRoomList = () => {
  const { data: chatRooms, isLoading, isError } = useGetChatRooms();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-destructive">
          채팅방 목록을 불러오는데 실패했습니다.
        </p>
      </div>
    );
  }

  if (!chatRooms || chatRooms.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">
          채팅방이 없습니다. 새로 만들어보세요.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {chatRooms.map((chatRoom) => (
        <ChatRoomCard key={chatRoom.id} chatRoom={chatRoom} />
      ))}
    </div>
  );
};
