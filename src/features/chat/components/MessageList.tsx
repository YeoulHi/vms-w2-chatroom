import { useEffect, useRef } from 'react';
import { useGetMessages } from '@/features/chat/hooks/useGetMessages';
import { MessageItem } from './MessageItem';

type MessageListProps = {
  roomId: string;
};

export const MessageList = ({ roomId }: MessageListProps) => {
  const { data: messages, isLoading, isError, error } = useGetMessages(roomId);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 메시지 목록이 변경될 때마다 맨 아래로 스크롤
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  if (isLoading) {
    return <div className="flex-grow flex items-center justify-center">메시지를 불러오는 중...</div>;
  }

  if (isError) {
    return <div className="flex-grow flex items-center justify-center">에러가 발생했습니다: {error.message}</div>;
  }

  return (
    <div className="flex-grow p-4 space-y-4 overflow-y-auto">
      {messages && messages.map((message) => (
        <MessageItem key={message.id} message={message} roomId={roomId} />
      ))}
      <div ref={scrollRef} />
    </div>
  );
};
