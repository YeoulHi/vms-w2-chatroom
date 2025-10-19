'use client';

import { Header } from '@/components/layout/header';
import { ChatRoomList } from '@/features/chat-room/components/chat-room-list';
import { CreateChatRoomDialog } from '@/features/chat-room/components/create-chat-room-dialog';

type ChatRoomsPageProps = {
  params: Promise<Record<string, never>>;
};

/**
 * 채팅방 목록 페이지
 * 모든 채팅방을 조회하고 새로운 채팅방을 생성할 수 있음
 */
export default function ChatRoomsPage({ params }: ChatRoomsPageProps) {
  void params;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">채팅방 목록</h1>
            <p className="text-muted-foreground mt-2">
              참여하고 싶은 채팅방을 선택하거나 새로운 채팅방을 만드세요.
            </p>
          </div>
          <CreateChatRoomDialog />
        </div>
        <ChatRoomList />
      </main>
    </div>
  );
}
