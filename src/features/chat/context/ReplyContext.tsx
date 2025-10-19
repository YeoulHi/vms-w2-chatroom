import { createContext, useContext, useState, useMemo } from 'react';
import type { ReactNode } from 'react';
import type { TMessageWithUser } from '@/features/chat/lib/dto';

type ReplyContextValue = {
  replyingTo: TMessageWithUser | null;
  setReplyingTo: (message: TMessageWithUser | null) => void;
};

const ReplyContext = createContext<ReplyContextValue | null>(null);

export const ReplyProvider = ({ children }: { children: ReactNode }) => {
  const [replyingTo, setReplyingTo] = useState<TMessageWithUser | null>(null);

  const value = useMemo(() => ({ 
    replyingTo, 
    setReplyingTo 
  }), [replyingTo]);

  return (
    <ReplyContext.Provider value={value}>
      {children}
    </ReplyContext.Provider>
  );
};

export const useReply = () => {
  const context = useContext(ReplyContext);
  if (!context) {
    throw new Error('useReply must be used within a ReplyProvider');
  }
  return context;
};
