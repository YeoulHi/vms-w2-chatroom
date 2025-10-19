import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import { useReply } from '@/features/chat/context/ReplyContext';
import { useToggleMessageLike } from '@/features/chat/hooks/use-toggle-message-like';
import type { TMessageWithUser } from '@/features/chat/lib/dto';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { CornerUpLeft, Heart, Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useDeleteMessage } from '@/features/chat/hooks/useDeleteMessage';

type MessageItemProps = {
  message: TMessageWithUser;
  roomId: string;
};

export const MessageItem = ({ message, roomId }: MessageItemProps) => {
  const { user: currentUser } = useCurrentUser();
  const { setReplyingTo } = useReply();
  const { mutate: toggleLike, isPending: isLikePending } = useToggleMessageLike(roomId);
  const { mutate: deleteMessage, isPending: isDeletePending } = useDeleteMessage(roomId);
  const isCurrentUserMessage = message.user_id === currentUser?.id;

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const handleLikeClick = () => {
    if (!isLikePending) {
      toggleLike(message.id);
    }
  };

  const handleReplyClick = () => {
    setReplyingTo(message);
  };

  const handleDelete = () => {
    if (!isDeletePending) {
      deleteMessage(message.id);
    }
  };

  return (
    <div className={cn('flex items-start gap-3', { 'justify-end': isCurrentUserMessage })}>
      {!isCurrentUserMessage && (
        <Avatar className="h-8 w-8">
          <AvatarImage src={message.avatar_url ?? undefined} alt={message.nickname} />
          <AvatarFallback>{getInitials(message.nickname)}</AvatarFallback>
        </Avatar>
      )}
      <div className={cn('group flex items-end gap-1', { 'flex-row-reverse': isCurrentUserMessage })}>
        <div className={cn(
          'rounded-lg px-3 py-2 max-w-xs md:max-w-md',
          {
            'bg-primary text-primary-foreground': isCurrentUserMessage,
            'bg-muted': !isCurrentUserMessage,
          }
        )}>
          {message.parent_message && (
            <div className="border-l-2 border-primary pl-2 mb-2 text-xs opacity-80">
              <p className="font-semibold">@{message.parent_message.nickname}</p>
              <p className="truncate">{message.parent_message.content}</p>
            </div>
          )}
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        </div>
        <div className={cn('flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity', { 'flex-row-reverse': isCurrentUserMessage })}>
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6 shrink-0"
            onClick={handleReplyClick}
          >
            <CornerUpLeft className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6 shrink-0"
            onClick={handleLikeClick}
            disabled={isLikePending}
          >
            <Heart
              className={cn('h-4 w-4', { 'fill-red-500 stroke-red-500': message.is_liked })}
            />
          </Button>
          {message.like_count > 0 && (
            <span className={cn(
              'text-xs',
              message.is_liked ? 'text-red-500' : 'text-gray-500'
            )}>
              {message.like_count}
            </span>
          )}
          {isCurrentUserMessage && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-6 w-6 shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>메시지를 삭제할까요?</AlertDialogTitle>
                  <AlertDialogDescription>
                    이 동작은 되돌릴 수 없습니다. 메시지는 영구적으로 삭제됩니다.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>취소</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete}>
                    삭제
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>
      {isCurrentUserMessage && (
        <Avatar className="h-8 w-8">
          <AvatarImage src={currentUser?.userMetadata.avatar_url as string ?? undefined} alt={currentUser?.userMetadata.nickname as string} />
          <AvatarFallback>{getInitials(currentUser?.userMetadata.nickname as string ?? 'U')}</AvatarFallback>
        </Avatar>
      )}
    </div>
  );
};
