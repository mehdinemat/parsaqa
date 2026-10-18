import {
  Box,
  Button,
  HStack,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalOverlay,
  Text,
  VStack,
} from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { RiPushpinFill } from "react-icons/ri";
import { IoEllipsisHorizontalSharp } from "react-icons/io5";
import { useChat } from "@/context/ChatContext";

const MENU_WIDTH = 176;

const ChatSidebarList = ({
  dataHistory,
  chatSelected,
  setChatSelected,
  setChatSession,
  isUserLogin,
  openSlide,
}) => {
  const { t } = useTranslation();
  const {
    pinnedIds,
    deletedIds,
    togglePin,
    deleteChat,
    renameChat,
    getChatTitle,
    renamingId,
    setRenamingId,
    menuChatId,
    menuPos,
    openChatMenu,
    closeChatMenu,
  } = useChat();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const menuRef = useRef(null);

  const allSessions = (dataHistory?.data?.chat_sessions || []).filter(
    (s) => !deletedIds.includes(s?.id),
  );
  const pinnedSessions = allSessions.filter((s) => pinnedIds.includes(s?.id));
  const normalSessions = allSessions.filter((s) => !pinnedIds.includes(s?.id));

  const commitRename = (item, value) => {
    const clean = (value || "").trim();
    renameChat(item?.id, clean || getChatTitle(item) || t("no_name"));
    setRenamingId(null);
  };

  const openMenuNearEllipsis = (item, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const left = Math.max(
      8,
      Math.min(rect.left, window.innerWidth - MENU_WIDTH - 8),
    );
    const top = Math.max(
      8,
      Math.min(rect.bottom + 6, window.innerHeight - 220),
    );
    openChatMenu(item?.id, { top, left, mobile: false });
  };

  useEffect(() => {
    if (!menuChatId) return;
    const handleDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        closeChatMenu();
      }
    };
    document.addEventListener("mousedown", handleDown);
    return () => document.removeEventListener("mousedown", handleDown);
  }, [menuChatId]);

  if (!isUserLogin || !openSlide) return null;

  // تشخیص جهت متن بر اساس محتوای آن (نه بر اساس زبان سایت)
  const PERSIAN_ARABIC_REGEX = /[\u0600-\u06FF\u0750-\u077F]/;

  const getTextDirection = (text) => {
    if (!text) return "rtl";
    return PERSIAN_ARABIC_REGEX.test(text) ? "rtl" : "ltr";
  };

  const renderItem = (item) => {
    const isRenaming = renamingId === item?.id;
    const isPinned = pinnedIds.includes(item?.id);
    const isActive = String(chatSelected) === String(item?.id);

    return (
      <Box
        key={item?.id}
        position="relative"
        w="100%"
        borderRadius="20px"
        bgColor={isActive ? "#FFFFFF" : "#FFFFFF4D"}
        boxShadow={isActive ? `0px 16px 14.7px 0px #00000011` : "sm"}
        _hover={{
          bgColor: "#FFFFFF",
          boxShadow: `0px 16px 14.7px 0px #0000001A`,
        }}
        transition={"all 0.5s ease"}
        cursor="pointer"
        px="12px"
        py="8px"
        onClick={(e) => {
          setChatSelected(item?.id);
          setChatSession(item?.id);
        }}
      >
        {isRenaming ? (
          <Input
            autoFocus
            defaultValue={getChatTitle(item) || ""}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitRename(item, e.currentTarget.value);
              }
            }}
            onBlur={(e) => {
              if (renamingId === item?.id) {
                commitRename(item, e.currentTarget.value);
              }
            }}
            onClick={(e) => e.stopPropagation()}
            size="sm"
            borderRadius="10px"
            bgColor="white"
          />
        ) : (
          <HStack justify="space-between" align="center" w="100%">
            <HStack spacing="6px" minW={0} overflow="hidden" py="3px" flex="1">
              <Text
                color="#000000"
                fontSize="14px"
                fontWeight={"500"}
                fontFamily="iransans"
                isTruncated
                w="100%"
                dir={getTextDirection(getChatTitle(item))}
                textAlign={
                  getTextDirection(getChatTitle(item)) === "rtl"
                    ? "right"
                    : "left"
                }
              >
                {getChatTitle(item) ? getChatTitle(item) : "بدون نام"}
              </Text>
              {isPinned && <RiPushpinFill size="20px" color="#3646B3" />}
            </HStack>
            <Box
              flexShrink={0}
              cursor="pointer"
              borderRadius="md"
              _hover={{ bg: "#0000000a" }}
              p="2px"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                if (menuChatId === item?.id) {
                  closeChatMenu();
                } else {
                  openMenuNearEllipsis(item, e);
                }
              }}
            >
              <IoEllipsisHorizontalSharp color="#3647b3be" size="18px" />
            </Box>
          </HStack>
        )}
      </Box>
    );
  };

  return (
    <>
      {pinnedSessions.length > 0 && (
        <Text
          position="sticky"
          top="0"
          zIndex={10}
          backdropFilter="blur(6px)"
          WebkitBackdropFilter="blur(6px)"
          bg={{ base: "#e8e9ec", md: "#fafafa" }}
          py="8px"
          w="100%"
          px="10px"
          fontSize="12px"
          fontWeight="700"
          color="#3646B3"
          fontFamily="iransans"
        >
          {t("pinned")}
        </Text>
      )}
      {pinnedSessions.map(renderItem)}
      {normalSessions.length > 0 && (
        <Text
          position="sticky"
          top="0"
          zIndex={10}
          backdropFilter="blur(6px)"
          WebkitBackdropFilter="blur(6px)"
          bg={{ base: "#e8e9ec", md: "#f7f8fa" }}
          py="5px"
          w="100%"
          px="10px"
          fontSize="12px"
          fontWeight="700"
          color="#3646B3"
          fontFamily="iransans"
        >
          {t("recent_chats")}
        </Text>
      )}
      {normalSessions.map(renderItem)}

      <Modal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        isCentered
      >
        <ModalOverlay />
        <ModalContent
          bg="white"
          borderRadius="20px"
          p="24px"
          w="85%"
          maxW="340px"
          mx="auto"
        >
          <ModalBody p="0">
            <VStack spacing="20px">
              <Text
                fontSize="16px"
                fontWeight="700"
                color="#333"
                fontFamily="iransans"
                textAlign="center"
              >
                {t("confirm_delete_chat")}
              </Text>
              <HStack w="100%" spacing="12px">
                <Button
                  flex="1"
                  bgColor="#EEEEEE"
                  color="#333"
                  borderRadius="12px"
                  h="40px"
                  onClick={() => {
                    setConfirmOpen(false);
                    setDeleteId(null);
                  }}
                  cursor={"pointer"}
                >
                  {t("cancel")}
                </Button>
                <Button
                  flex="1"
                  bgColor="#E53E3E"
                  color="white"
                  borderRadius="12px"
                  h="40px"
                  onClick={() => {
                    deleteChat(deleteId);
                    setConfirmOpen(false);
                    setDeleteId(null);
                  }}
                  cursor={"pointer"}
                >
                  {t("confirm")}
                </Button>
              </HStack>
            </VStack>
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
};

export default ChatSidebarList;
