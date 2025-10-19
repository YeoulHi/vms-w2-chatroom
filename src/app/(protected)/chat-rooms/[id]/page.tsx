'use client';

import { useParams } from 'next/navigation';
import { MessageList } from '@/features/chat/components/MessageList';
import { MessageInput } from '@/features/chat/components/MessageInput';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

import { ReplyProvider } from '@/features/chat/context/ReplyContext';

export default function ChatRoomPage() {
  const params = useParams();
  const roomId = Array.isArray(params.id) ? params.id[0] : params.id;

  if (!roomId) {
    return <div>유효하지 않은 채팅방입니다.</div>;
  }

  return (
    <ReplyProvider>
      <div className="flex justify-center items-center h-screen bg-gray-100">
        <Card className="w-full max-w-2xl h-[90vh] flex flex-col">
          <CardHeader className="border-b flex flex-row items-center justify-between">
              <div className='flex items-center gap-2'>
                  <Button asChild variant="ghost" size="icon">
                      <Link href="/chatrooms">
                          <ArrowLeft className="h-4 w-4" />
                      </Link>
                  </Button>
                  <CardTitle>채팅방</CardTitle>
              </div>
          </CardHeader>
          <CardContent className="flex-grow p-0 flex flex-col">
            <MessageList roomId={roomId} />
          </CardContent>
          <CardFooter className="p-0">
            <MessageInput roomId={roomId} />
          </CardFooter>
        </Card>
      </div>
    </ReplyProvider>
  );
}
