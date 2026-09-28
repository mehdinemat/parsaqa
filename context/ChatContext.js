import { createContext, useContext, useState } from "react";

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const [historyType, setHistoryType] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // ====== سنجاق / تغییر نام / حذف (فقط frontend) ======
  const [pinnedIds, setPinnedIds] = useState([]);
  const [renamedTitles, setRenamedTitles] = useState({});
  const [deletedIds, setDeletedIds] = useState([]);
  const [renamingId, setRenamingId] = useState(null);

  // ====== منوی سه‌نقطه / long press ======
  const [menuChatId, setMenuChatId] = useState(null);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, mobile: true });

  const openChatMenu = (id, pos) => {
    setMenuChatId(id);
    setMenuPos(pos);
  };
  const closeChatMenu = () => setMenuChatId(null);

  const togglePin = (id) =>
    setPinnedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const renameChat = (id, title) =>
    setRenamedTitles((prev) => ({ ...prev, [id]: title }));

  const deleteChat = (id) => setDeletedIds((prev) => [...prev, id]);

  const getChatTitle = (item) =>
    renamedTitles[item?.id] !== undefined
      ? renamedTitles[item?.id]
      : item?.title;

  return (
    <ChatContext.Provider
      value={{
        historyType,
        setHistoryType,
        mobileDrawerOpen,
        setMobileDrawerOpen,
        pinnedIds,
        togglePin,
        renamedTitles,
        renameChat,
        deletedIds,
        deleteChat,
        getChatTitle,
        renamingId,
        setRenamingId,
        menuChatId,
        menuPos,
        openChatMenu,
        closeChatMenu,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  return useContext(ChatContext);
}
