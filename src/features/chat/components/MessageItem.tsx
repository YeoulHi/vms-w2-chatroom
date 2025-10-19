import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import { TMessageWithUser } from '@/features/chat/lib/dto';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

type MessageItemProps = {
  message: TMessageWithUser;
};

export const MessageItem = ({ message }: MessageItemProps) => {
  const { user: currentUser } = useCurrentUser();
  const isCurrentUserMessage = message.user_id === currentUser?.id;

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className={cn('flex items-start gap-3', { 'justify-end': isCurrentUserMessage })}>
      {!isCurrentUserMessage && (
        <Avatar className="h-8 w-8">
          <AvatarImage src={message.users.avatar_url ?? undefined} alt={message.users.nickname} />
          <AvatarFallback>{getInitials(message.users.nickname)}</AvatarFallback>
        </Avatar>
      )}
      <div className={cn('flex flex-col gap-1', { 'items-end': isCurrentUserMessage })}>
        <div className="flex items-center gap-2">
          {!isCurrentUserMessage && (
            <span className="text-sm font-semibold">{message.users.nickname}</span>
          )}
          <time className="text-xs text-gray-500">
            {format(new Date(message.created_at), 'p')}
          </time>
        </div>
        <div className={cn(
          'rounded-lg px-3 py-2 max-w-xs md:max-w-md',
          {
            'bg-primary text-primary-foreground': isCurrentUserMessage,
            'bg-muted': !isCurrentUserMessage,
          }
        )}>
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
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
