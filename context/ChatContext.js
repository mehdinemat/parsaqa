import { createContext, useContext, useState } from "react";

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const [historyType, setHistoryType] = useState(false);

  return (
    <ChatContext.Provider
      value={{
        historyType,
        setHistoryType,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  return useContext(ChatContext);
}
