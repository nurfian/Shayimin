import React, { createContext, useCallback, useContext, useState } from 'react';

export interface ChatTargetProduct {
  id: string;
  name: string;
}

interface ChatContextValue {
  chatOpen: boolean;
  targetProduct: ChatTargetProduct | null;
  openChat: (product?: ChatTargetProduct) => void;
  closeChat: () => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [chatOpen, setChatOpen] = useState(false);
  const [targetProduct, setTargetProduct] = useState<ChatTargetProduct | null>(null);

  const openChat = useCallback((product?: ChatTargetProduct) => {
    setTargetProduct(product || { id: 'custom-umum', name: 'Konsultasi Pesanan Custom' });
    setChatOpen(true);
  }, []);

  const closeChat = useCallback(() => {
    setChatOpen(false);
  }, []);

  return (
    <ChatContext.Provider value={{ chatOpen, targetProduct, openChat, closeChat }}>
      {children}
    </ChatContext.Provider>
  );
};

export function useChat(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}
