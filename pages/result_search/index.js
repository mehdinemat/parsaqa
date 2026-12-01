import {
  Box,
  Button,
  Center,
  Collapse,
  Flex,
  Grid,
  GridItem,
  Heading,
  HStack,
  Icon,
  IconButton,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  Link,
  Modal,
  ModalBody,
  ModalContent,
  ModalOverlay,
  Spinner,
  Stack,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  Textarea,
  Tooltip,
  useBreakpointValue,
  useDisclosure,
  useToast,
  VStack,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
} from "@chakra-ui/react";
import "slick-carousel/slick/slick-theme.css";
import "slick-carousel/slick/slick.css";

import QuestionMCard from "@/components/home/mobile/questionMCard";
// import RecordingWave from "@/components/home/recordingWave";
import { baseUrl } from "@/components/lib/api";
import { encodeMonoWav } from "@/components/lib/wav";
import { buildLoginUrl } from "@/components/lib/redirect";
import LoadingDots from "@/components/loadingDots";
import Pagination from "@/components/pagination";
import QuestionCard from "@/components/questionLineCard";
import { ToastContent } from "@/components/toast";
import TextSlider from "@/components/textSlider";
import axios from "axios";
// import Recorder from "recorder-js";
import Head from "next/head";
import { useRouter } from "next/router";
import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  IoIosArrowDown,
  IoIosList,
  IoMdArrowBack,
  IoMdCheckmarkCircleOutline,
  IoMdClose,
} from "react-icons/io";
import {
  IoAdd,
  IoAddCircleOutline,
  IoArrowBack,
  IoClose,
  IoCloseCircleOutline,
  IoEllipsisHorizontalSharp,
  IoMenu,
  IoMenuOutline,
  IoMic,
  IoOptionsOutline,
  IoSearch,
  IoPin,
  IoCreateOutline,
  IoTrashOutline,
  IoOpenOutline,
  IoCopyOutline,
  IoCheckmark,
} from "react-icons/io5";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import DontLogin from "@/components/dontLogin";
import useSWRInfinite from "swr/infinite";
import { GoHistory } from "react-icons/go";
import { HiOutlineLogin } from "react-icons/hi";
import { stubTrue } from "lodash";
import { useChat } from "@/context/ChatContext";
import { TiPin } from "react-icons/ti";
import { RiPushpinFill, RiUnpinFill } from "react-icons/ri";
import { AnimatePresence, motion } from "framer-motion";
import { LuArrowDown } from "react-icons/lu";
import VoiceRecorder from "@/components/home/VoiceRecorder";

const ArrowRight = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 17 17"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M14.7901 9.27723C14.9082 9.27715 15.0253 9.2538 15.1344 9.20849C15.2436 9.16319 15.3428 9.09683 15.4263 9.0132C15.5098 8.92958 15.576 8.83032 15.6212 8.72109C15.6663 8.61187 15.6895 8.49482 15.6895 8.37663C15.6894 8.25844 15.666 8.14143 15.6207 8.03226C15.5754 7.9231 15.5091 7.82393 15.4254 7.74041C15.3418 7.6569 15.2425 7.59067 15.1333 7.54551C15.0241 7.50035 14.907 7.47715 14.7889 7.47723L14.7901 9.27723ZM13.4335 8.37783V9.27783H13.4341L13.4335 8.37783ZM7.41125 7.47783C7.17256 7.47783 6.94364 7.57265 6.77486 7.74144C6.60607 7.91022 6.51125 8.13914 6.51125 8.37783C6.51125 8.61653 6.60607 8.84545 6.77486 9.01423C6.94364 9.18301 7.17256 9.27783 7.41125 9.27783V7.47783ZM7.40015 9.27783C7.63885 9.27783 7.86777 9.18301 8.03655 9.01423C8.20533 8.84545 8.30015 8.61653 8.30015 8.37783C8.30015 8.13914 8.20533 7.91022 8.03655 7.74144C7.86777 7.57265 7.63885 7.47783 7.40015 7.47783V9.27783ZM0.900052 7.47783C0.661358 7.47783 0.432438 7.57265 0.263656 7.74144C0.0948725 7.91022 5.24521e-05 8.13914 5.24521e-05 8.37783C5.24521e-05 8.61653 0.0948725 8.84545 0.263656 9.01423C0.432438 9.18301 0.661358 9.27783 0.900052 9.27783V7.47783ZM14.7889 7.47723H14.7664L14.7673 9.27723H14.7901L14.7889 7.47723ZM14.7664 7.47723H14.4994L14.5009 9.27723H14.7673L14.7664 7.47723ZM14.4994 7.47723H14.233L14.2342 9.27723H14.5009L14.4994 7.47723ZM14.233 7.47723L13.966 7.47753L13.9675 9.27753L14.2342 9.27723L14.233 7.47723ZM13.966 7.47753L13.6996 7.47783L13.7008 9.27783L13.9675 9.27753L13.966 7.47753ZM13.6996 7.47783H13.4329L13.4341 9.27783H13.7008L13.6996 7.47783ZM13.4335 7.47783H7.41125V9.27783H13.4335V7.47783ZM7.40015 7.47783L0.900052 7.47783V9.27783L7.40015 9.27783V7.47783Z"
      fill="#3646B3"
    />
    <path
      d="M8.36748 15.8335L14.7203 9.4804C14.8665 9.33414 14.9826 9.16051 15.0617 8.96941C15.1409 8.77831 15.1816 8.57349 15.1816 8.36665C15.1816 8.1598 15.1409 7.95498 15.0617 7.76388C14.9826 7.57278 14.8665 7.39915 14.7203 7.2529L8.36718 0.900096"
      stroke="#3646B3"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

const SearchIcon = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 17 17"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M0.84587 16.0765L3.80732 13.115M4.23038 6.76909C4.23038 7.54689 4.38358 8.31708 4.68123 9.03568C4.97889 9.75428 5.41517 10.4072 5.96516 10.9572C6.51515 11.5072 7.16808 11.9435 7.88668 12.2411C8.60528 12.5388 9.37547 12.692 10.1533 12.692C10.9311 12.692 11.7013 12.5388 12.4199 12.2411C13.1385 11.9435 13.7914 11.5072 14.3414 10.9572C14.8914 10.4072 15.3277 9.75428 15.6253 9.03568C15.923 8.31708 16.0762 7.54689 16.0762 6.76909C16.0762 5.19824 15.4522 3.69173 14.3414 2.58097C13.2306 1.47021 11.7241 0.846191 10.1533 0.846191C8.58243 0.846191 7.07592 1.47021 5.96516 2.58097C4.8544 3.69173 4.23038 5.19824 4.23038 6.76909Z"
      stroke="black"
      stroke-width="1.69226"
      stroke-linecap="round"
    />
  </svg>
);

export const fetcherWithTiming = async (url) => {
  const startTime = performance.now();
  const response = await fetch(baseUrl + url);
  const endTime = performance.now();
  const duration = endTime - startTime;

  if (!response.ok) throw new Error("Request failed");

  const data = await response.json();

  return { data, duration };
};

const postRequest = (url, { arg }) => {
  return axios.post(baseUrl + url, arg, { skipSuccessToast: true });
};

const postRequest1 = (url, { arg: { id, ...data } }) => {
  return axios.post(baseUrl + url + `${id}/like`, data);
};

const sendAudio = async (url, { arg }) => {
  const formData = new FormData();
  formData.append("file", arg, "voice.wav");

  const doFetch = () =>
    fetch(baseUrl + url, {
      method: "POST",
      body: formData,
    });

  let res;

  try {
    res = await doFetch();
  } catch (error) {
    // یک بار تلاش مجدد برای خطاهای شبکه‌ایِ گذرا (مثلاً تداخل سرویس‌ورکر)
    res = await doFetch();
  }

  if (!res.ok) throw new Error("Failed to upload audio");
  return res.json();
};

// new recorder
const convertBlobToMonoWav = async (blob) => {
  const AudioContext = window.AudioContext || window.webkitAudioContext;

  const audioContext = new AudioContext();

  try {
    const arrayBuffer = await blob.arrayBuffer();

    const decodedBuffer = await audioContext.decodeAudioData(arrayBuffer);

    const monoBuffer = audioContext.createBuffer(
      1,
      decodedBuffer.length,
      decodedBuffer.sampleRate,
    );

    monoBuffer.copyToChannel(decodedBuffer.getChannelData(0), 0);

    return encodeMonoWav(monoBuffer);
  } finally {
    try {
      if (audioContext.state !== "closed") {
        await audioContext.close();
      }
    } catch {}
  }
};

const TEXTAREA_MIN_HEIGHT = 63;
const TEXTAREA_MAX_HEIGHT = 196;

// استخراج متن از ساختارهای مختلفِ پاسخ ASR
const extractTranscript = (response) => {
  if (!response) return "";

  if (typeof response === "string") return response.trim();

  if (typeof response.data === "string") return response.data.trim();

  if (response.data && typeof response.data === "object") {
    const d = response.data;

    if (typeof d.text === "string") return d.text.trim();
    if (typeof d.transcript === "string") return d.transcript.trim();
    if (typeof d.result === "string") return d.result.trim();
  }

  if (typeof response.text === "string") return response.text.trim();
  if (typeof response.transcript === "string")
    return response.transcript.trim();
  if (typeof response.result === "string") return response.result.trim();

  return "";
};

const ThinkingStepper = ({
  thinking,
  thinkingDone,
  isStreaming,
  isOpen,
  onToggle,
}) => {
  const { t } = useTranslation();

  const steps = [
    // {
    //   id: 1,
    //   title: "بررسی سؤال",
    //   icon: "🔍",
    // },
    // {
    //   id: 2,
    //   title: "بررسی اطلاعات مرتبط",
    //   icon: "📚",
    // },
    // {
    //   id: 3,
    //   title: "تحلیل اطلاعات",
    //   icon: "🧠",
    // },
    // {
    //   id: 4,
    //   title: "آماده‌سازی پاسخ",
    //   icon: "✦",
    // },
  ];

  const activeStep = thinkingDone ? 4 : 3;

  return (
    <Box
      mb="15px"
      borderRadius="18px"
      // bg="#F7F7F8"
      // border="1px solid"
      // borderColor="#E8E8E8"
      overflow="hidden"
    >
      {/* HEADER */}

      <Flex
        align="center"
        justify="space-between"
        px="10px"
        pb="13px"
        cursor="pointer"
        onClick={onToggle}
      >
        <HStack spacing="9px">
          <Image
            src="/thinking.png"
            w={"18px"}
            className={!thinkingDone ? "thinking-shimmer-icon" : undefined}
          />

          <Text
            fontSize={{
              base: "13px",
              md: "14px",
            }}
            fontWeight="600"
            color="#3646B3"
            fontFamily={"iransans"}
            className={!thinkingDone ? "thinking-shimmer-text" : undefined}
          >
            {thinkingDone ? t("thinking_process") : t("thinking_now")}
          </Text>
          <Text
            fontSize="12px"
            color="#3646B3"
            transition="transform 0.25s ease"
            transform={isOpen ? "rotate(0deg)" : "rotate(90deg)"}
          >
            <IoIosArrowDown fontSize={"22px"} />
          </Text>
        </HStack>

        {/* DROPDOWN ICON */}
      </Flex>

      {/* DROPDOWN CONTENT */}
      <Collapse in={isOpen} animateOpacity>
        <>
          {/* STEPPER */}
          <Box>
            {steps.map((step, index) => {
              const isCompleted = thinkingDone || step.id < activeStep;

              const isActive = !thinkingDone && step.id === activeStep;

              const isLast = index === steps.length - 1;

              return (
                <Flex
                  key={step.id}
                  position="relative"
                  minH={isLast ? "35px" : "55px"}
                >
                  {/* VERTICAL LINE */}
                  {!isLast && (
                    <Box
                      position="absolute"
                      top="30px"
                      left="14px"
                      width="1px"
                      height="30px"
                      bg={isCompleted ? "#3646B3" : "#D9D9D9"}
                    />
                  )}

                  {/* ICON */}
                  <Box
                    position="relative"
                    zIndex={2}
                    w="30px"
                    h="30px"
                    flexShrink={0}
                    borderRadius="50%"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    bg={
                      isCompleted ? "#3646B3" : isActive ? "#E9EBFF" : "#EEEEEE"
                    }
                    border={isActive ? "2px solid #3646B3" : "none"}
                  >
                    {isCompleted ? (
                      <Text color="white" fontSize="13px" fontWeight="700">
                        ✓
                      </Text>
                    ) : (
                      <Text
                        fontSize="13px"
                        color={isActive ? "#3646B3" : "#999"}
                      >
                        {step.icon}
                      </Text>
                    )}
                  </Box>

                  {/* TEXT */}
                  <Box mr="12px" pt="4px">
                    <Text
                      fontSize={{
                        base: "12px",
                        md: "14px",
                      }}
                      fontWeight={isActive ? "600" : "400"}
                      color={
                        isActive ? "#3646B3" : isCompleted ? "#555" : "#999"
                      }
                    >
                      {step.title}
                    </Text>

                    {isActive && isStreaming && (
                      <Text fontSize="11px" color="#999" mt="2px">
                        {t("processing")}
                      </Text>
                    )}
                  </Box>
                </Flex>
              );
            })}
          </Box>

          {/* THINKING TEXT */}
          {thinking && (
            <Box
              mx="18px"
              mr={"40px"}
              mb="16px"
              borderRadius="12px"
              minW={0}
              // bg="white"
              // border="1px solid"
              // borderColor="#EEEEEE"
            >
              <Text
                fontSize={{
                  base: "11px",
                  md: "13px",
                }}
                lineHeight="1.8"
                color="#777"
                whiteSpace="pre-wrap"
                overflowWrap="break-word"
                wordBreak="break-word"
              >
                {thinking}
              </Text>
            </Box>
          )}
        </>
      </Collapse>
    </Box>
  );
};

const Index = ({
  children,
  filters,
  setFilters,
  source,
  handleClickAiSearch,
  handleClickSemanticSearch,
  handleClickSearch,
  isUserLogin,
  chatType,
  chatSelected,
  setChatSelected,
  chatSession,
  setChatSession,
  onOpen,
  setChatHistory,
  chatHistory,
  setIsOpen,
  isOpen,
  isChatLanding,
  showSearchResults,
  questions,
  isValidating,
  questionsSize,
  setQuestionsSize,
  historySearch,
  setHistorySearch,
}) => {
  const { t } = useTranslation();

  const size = useBreakpointValue({ base: "base", md: "md", xl: "xl" });

  const router = useRouter();

  const { locale } = useRouter();

  const toast = useToast();

  const [page, setPage] = useState(1);
  const scrollRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [showMore, setShowMore] = useState(false);
  const [botStream, setBotStream] = useState("");
  const [aiMessage, setAiMessage] = useState("");
  const [filter, setFilter] = useState(false);
  const [conditionStream, setConditionStream] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [continueQuestion, setContinueQuestion] = useState(false);
  const [chatDone, setChatDone] = useState(false);
  const [input, setInput] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [metaData, setMetaData] = useState("");

  // کپی و ویرایش کردن پیام کاربر
  const [hoveredMessageId, setHoveredMessageId] = useState(null);

  const hideMessageActionsTimerRef = useRef(null);

  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editingMessageText, setEditingMessageText] = useState("");
  const [copiedMessageId, setCopiedMessageId] = useState(null);

  // برای فرایند فکر کردن
  const [openThinking, setOpenThinking] = useState({});

  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const abortControllerRef = useRef(null);

  const [isRecording, setIsRecording] = useState(false);
  // new recorder
  const [isAudioProcessing, setIsAudioProcessing] = useState(false);

  const inputRef = useRef(null);
  // const audioContextRef = useRef(null);
  // const streamRef = useRef(null);
  // const recorderRef = useRef(null);

  // new recorder
  const voiceRecorderRef = useRef(null);

  const currentSize = useBreakpointValue({ base: "base", md: "md", lg: "lg" });

  const [isResultsOpen, setIsResultsOpen] = useState(false);
  const resultsRef = useRef(null);

  const {
    historyType,
    setHistoryType,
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
  const longPressTimerRef = useRef(null);
  const longPressTriggeredRef = useRef(false);
  const suppressOutsideCloseRef = useRef(0);

  const MENU_WIDTH = 176;
  const LONG_PRESS_DELAY = 500;

  // کپی و ویرایش کردن پیام کاربر
  const handleCopyUserMessage = async (messageId, text) => {
    try {
      await navigator.clipboard.writeText(text || "");

      setCopiedMessageId(messageId);

      setTimeout(() => {
        setCopiedMessageId((current) =>
          current === messageId ? null : current,
        );
      }, 2000);
    } catch (error) {
      console.error("Failed to copy user message:", error);
    }
  };

  const startEditMessage = (message) => {
    setEditingMessageId(message.id);
    setEditingMessageText(message.content || "");
  };

  const cancelEditMessage = () => {
    setEditingMessageId(null);
    setEditingMessageText("");
  };

  const saveEditedMessage = (messageId) => {
    const cleanText = editingMessageText.trim();

    if (!cleanText) return;

    setChatHistory((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? {
              ...msg,
              content: cleanText,
            }
          : msg,
      ),
    );

    setEditingMessageId(null);
    setEditingMessageText("");
  };

  const showMessageActions = (messageId) => {
    if (hideMessageActionsTimerRef.current) {
      clearTimeout(hideMessageActionsTimerRef.current);
      hideMessageActionsTimerRef.current = null;
    }

    setHoveredMessageId(messageId);
  };

  const hideMessageActions = (messageId) => {
    if (hideMessageActionsTimerRef.current) {
      clearTimeout(hideMessageActionsTimerRef.current);
    }

    hideMessageActionsTimerRef.current = setTimeout(() => {
      setHoveredMessageId((current) =>
        current === messageId ? null : current,
      );
    }, 1500);
  };

  // ثبت تغییر نام
  const commitRename = (item, value) => {
    const clean = (value || "").trim();
    renameChat(item?.id, clean || getChatTitle(item) || t("no_name"));
    setRenamingId(null);
  };

  // بستن منو با کلیک/لمس خارج از آن (بدون بلوکه کردن آیتم‌های دیگر)
  useEffect(() => {
    if (!menuChatId) return;
    const handleDown = (e) => {
      if (Date.now() < suppressOutsideCloseRef.current) {
        return;
      }
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        closeChatMenu();
      }
    };
    document.addEventListener("mousedown", handleDown);
    document.addEventListener("touchstart", handleDown);
    return () => {
      document.removeEventListener("mousedown", handleDown);
      document.removeEventListener("touchstart", handleDown);
    };
  }, [menuChatId]);

  // موبایل: لمس طولانی عنوان چت → باز شدن منو زیر همان چت
  const handleChatTouchStart = (e, item) => {
    const target = e.currentTarget;
    longPressTriggeredRef.current = false;
    longPressTimerRef.current = setTimeout(() => {
      longPressTriggeredRef.current = true;
      const rect = target.getBoundingClientRect();
      const left = Math.max(
        8,
        Math.min(rect.left, window.innerWidth - MENU_WIDTH - 8),
      );
      const top = Math.max(
        8,
        Math.min(rect.bottom + 6, window.innerHeight - 200),
      );
      openChatMenu(item?.id, {
        top,
        left,
        mobile: true,
      });
      setChatSelected(item?.id);
      setChatSession(item?.id);
    }, LONG_PRESS_DELAY);
  };

  const handleChatTouchMove = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleChatTouchEnd = (item) => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    if (longPressTriggeredRef.current) {
      // جلوگیری از بسته شدن منو توسط رویداد mousedown مصنوعی بعد از long press
      suppressOutsideCloseRef.current = Date.now() + 600;
    } else {
      setChatSelected(item?.id);
      setChatSession(item?.id);
    }
  };

  const renderChatItem = (item) => {
    const isRenaming = renamingId === item?.id;
    const isPinned = pinnedIds.includes(item?.id);
    return (
      <Box
        key={item?.id}
        as={Stack}
        w={{ base: "100%", md: "140px" }}
        minH="60px"
        position="relative"
        _hover={{ bgColor: "#FFFFFF" }}
        bgColor={chatSelected == item?.id ? "#FFFFFF" : "none"}
        borderRadius="30px"
        boxShadow={
          chatSelected == item?.id
            ? "0px 23.87px 21.93px 0px #0000001A"
            : "none"
        }
        alignItems="start"
        justifyContent="center"
        cursor="pointer"
        overflow="hidden"
        transition="all 0.3s ease"
        onClick={(e) => {
          setChatSelected(item?.id);
          setChatSession(item?.id);
        }}
        onTouchStart={
          isRenaming ? undefined : (e) => handleChatTouchStart(e, item)
        }
        onTouchMove={isRenaming ? undefined : handleChatTouchMove}
        onTouchEnd={isRenaming ? undefined : () => handleChatTouchEnd(item)}
        onContextMenu={(e) => e.preventDefault()}
        p={"15px"}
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
          <HStack spacing="8px" justify="center" align="center">
            <Text
              textAlign={locale === "en" ? "ltr" : "rtl"}
              color="#000000"
              fontSize="18px"
            >
              {getChatTitle(item)
                ? `${getChatTitle(item)?.slice(0, showHistory ? 10 : 1060)}`
                : t("no_name")}
            </Text>
            {isPinned && <RiPushpinFill size="25px" color="#00000080" />}
          </HStack>
        )}
      </Box>
    );
  };

  useEffect(() => {
    if (!isResultsOpen) return;

    function handleClickOutside(e) {
      if (resultsRef.current && !resultsRef.current.contains(e.target)) {
        setIsResultsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isResultsOpen]);

  const { register, setValue, watch, reset } = useForm();

  const searchValue = watch("search");

  // useEffect(() => {
  //   const el = document.getElementById("search_box");
  //   if (!el) return;

  //   el.style.minHeight = "0px";
  //   el.style.height = "auto";
  //   el.style.paddingTop = "0px";
  //   el.style.paddingBottom = "0px";

  //   const natural = el.scrollHeight;
  //   const PAD = 12;

  //   if (natural <= TEXTAREA_MIN_HEIGHT) {
  //     const pad = (TEXTAREA_MIN_HEIGHT - natural) / 2;
  //     el.style.paddingTop = `${pad}px`;
  //     el.style.paddingBottom = `${pad}px`;
  //     el.style.height = `${TEXTAREA_MIN_HEIGHT}px`;
  //   } else {
  //     el.style.paddingTop = `${PAD}px`;
  //     el.style.paddingBottom = `${PAD}px`;
  //     el.style.height = `${Math.min(natural + PAD * 2, TEXTAREA_MAX_HEIGHT)}px`;
  //   }

  //   el.style.minHeight = `${TEXTAREA_MIN_HEIGHT}px`;
  // }, [searchValue]);

  // new recorder
  useEffect(() => {
    const el = document.getElementById("search_box");
    if (!el) return;

    el.style.minHeight = "0px";
    el.style.height = "auto";
    el.style.paddingTop = "0px";
    el.style.paddingBottom = "0px";

    const natural = el.scrollHeight;
    const PAD = 12;

    if (natural <= TEXTAREA_MIN_HEIGHT) {
      const pad = (TEXTAREA_MIN_HEIGHT - natural) / 2;

      el.style.paddingTop = `${pad}px`;
      el.style.paddingBottom = `${pad}px`;
      el.style.height = `${TEXTAREA_MIN_HEIGHT}px`;
    } else {
      el.style.paddingTop = `${PAD}px`;
      el.style.paddingBottom = `${PAD}px`;
      el.style.height = `${Math.min(natural + PAD * 2, TEXTAREA_MAX_HEIGHT)}px`;
    }

    el.style.minHeight = `${TEXTAREA_MIN_HEIGHT}px`;
  }, [searchValue, isRecording, isAudioProcessing]);

  const { trigger: triggerLike, isLoading: isLoadingLike } = useSWRMutation(
    isUserLogin && `user/chat/`,
    postRequest1,
  );

  const { data: dataHistory, isLoading: isLoadingHistory } = useSWR(
    isUserLogin && `user/chat/session?title__icontains=${historySearch || ""}`,
  );

  // جدا کردن لیست‌ها: حذف‌شده‌ها نیایند / پین‌شده‌ها بالا
  const allSessions = (dataHistory?.data?.chat_sessions || []).filter(
    (s) => !deletedIds.includes(s?.id),
  );
  const pinnedSessions = allSessions.filter((s) => pinnedIds.includes(s?.id));
  const normalSessions = allSessions.filter((s) => !pinnedIds.includes(s?.id));

  const { data: dataSessionChat, isLoading: isLoadingSessionChat } = useSWR(
    isUserLogin && chatSelected && `user/chat/${chatSelected}`,
    null,
    {
      revalidateOnFocus: false,
      revalidateIfStale: false,
    },
  );

  useEffect(() => {
    if (dataSessionChat?.data?.chats) {
      setChatHistory(dataSessionChat.data.chats.slice().reverse());
    }
  }, [dataSessionChat]);
  const { trigger: triggerSession, isMutating: isSessionCreating } =
    useSWRMutation(`user/chat/session`, postRequest, {
      onSuccess: async (data) => {
        const sessionId = data?.data?.data?.id;

        setChatSession(sessionId);
        setIsStreaming(true);
        setChatDone(false);

        const userId = Date.now();
        const streamId = userId + 1;

        let botMessage = "";
        let thinkingMessage = "";

        // ==========================================
        // DON'T CLEAR CHAT HISTORY
        // ==========================================

        // ❌ REMOVE THIS:
        // setChatHistory([]);

        // ==========================================
        // ADD USER MESSAGE
        // ==========================================

        const newUserMsg = {
          id: userId,
          role: 2,
          content: pendingContentRef.current || filters?.search,
          level: (chatHistory?.length ?? 0) + 1,
        };

        setChatHistory((prev) => {
          const base = Array.isArray(prev) ? prev : [];

          return [...base, newUserMsg];
        });

        // ==========================================
        // ADD BOT PLACEHOLDER
        // ==========================================

        setChatHistory((prev) => {
          const base = Array.isArray(prev) ? prev : [];

          return [
            ...base,
            {
              id: streamId,
              role: 3,
              content: "",
              thinking: "",
              thinkingSteps: [],
              thinkingDone: false,
              level: base.length + 1,
              is_like: "null",
            },
          ];
        });

        setBotStream("");
        setAiMessage("");
        setInput("");

        // ==========================================
        // REQUEST
        // ==========================================

        const controller = new AbortController();
        abortControllerRef.current = controller;

        try {
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/user/chat/${sessionId}?project_name=parsaqa`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`,
              },
              signal: controller.signal,
              body: JSON.stringify({
                content: pendingContentRef.current || filters?.search,
                ...(metaData
                  ? {
                      metadata: metaData,
                    }
                  : {}),
              }),
            },
          );

          if (!res.body) {
            console.error("No streaming body in response");

            setIsStreaming(false);

            return;
          }

          const reader = res.body.getReader();
          const decoder = new TextDecoder("utf-8");

          let buffer = "";
          let done = false;

          // ==========================================
          // STREAM
          // ==========================================

          while (!done) {
            const { value, done: doneReading } = await reader.read();

            done = !!doneReading;

            if (value) {
              buffer += decoder.decode(value, {
                stream: true,
              });
            }

            const lines = buffer.split(/\r?\n/);

            // Keep incomplete SSE line
            buffer = lines.pop() ?? "";

            for (const rawLine of lines) {
              const line = rawLine.trim();

              if (!line.startsWith("data:")) {
                continue;
              }

              const jsonStr = line.replace(/^data:\s*/, "");

              if (!jsonStr) {
                continue;
              }

              // ======================================
              // DONE SIGNAL
              // ======================================

              if (jsonStr === "[DONE]") {
                done = true;
                break;
              }

              try {
                const parsed = JSON.parse(jsonStr);

                console.log("SESSION STREAM:", parsed);

                // ======================================
                // ERROR
                // ======================================

                if (parsed?.error) {
                  console.error("Stream error:", parsed.error);

                  setIsStreaming(false);

                  done = true;

                  break;
                }

                // ======================================
                // THINKING
                // ======================================

                if (parsed?.state === "thinking" && parsed?.chunk) {
                  thinkingMessage += parsed.chunk;

                  // ------------------------------------
                  // Create thinking steps
                  // ------------------------------------

                  const thinkingSteps = thinkingMessage
                    .split(/\n+/)
                    .map((item) => item.trim())
                    .filter(Boolean);

                  // setConditionStream("thinking");

                  setChatHistory((prev) =>
                    prev.map((msg) =>
                      msg.id === streamId
                        ? {
                            ...msg,
                            thinking: thinkingMessage,
                            thinkingSteps: thinkingSteps,
                            thinkingDone: false,
                          }
                        : msg,
                    ),
                  );

                  continue;
                }

                // ======================================
                // FINAL ANSWER
                // ======================================

                if (parsed?.state !== "thinking" && parsed?.chunk) {
                  // ------------------------------------
                  // Thinking finished
                  // ------------------------------------

                  setConditionStream("");

                  setChatHistory((prev) =>
                    prev.map((msg) =>
                      msg.id === streamId
                        ? {
                            ...msg,
                            thinkingDone: true,
                          }
                        : msg,
                    ),
                  );

                  // ------------------------------------
                  // Add answer chunk
                  // ------------------------------------

                  botMessage += parsed.chunk;

                  setChatHistory((prev) =>
                    prev.map((msg) =>
                      msg.id === streamId
                        ? {
                            ...msg,
                            content: botMessage,
                          }
                        : msg,
                    ),
                  );

                  setAiMessage(botMessage);

                  continue;
                }

                // ======================================
                // STATE WITHOUT CHUNK
                // ======================================

                if (!parsed?.chunk && parsed?.state) {
                  setConditionStream(parsed.state);
                }

                // ======================================
                // METADATA
                // ======================================

                if (parsed?.state === "is_metadata") {
                  setMetaData(parsed.metadata);
                }

                // ======================================
                // STREAM DONE
                // ======================================

                if (parsed?.done) {
                  setChatHistory((prev) =>
                    prev.map((msg) =>
                      msg.id === streamId
                        ? {
                            ...msg,
                            thinkingDone: true,
                            is_like: "null",
                          }
                        : msg,
                    ),
                  );

                  setChatDone(true);
                  setIsStreaming(false);
                  setConditionStream("");

                  done = true;

                  break;
                }
              } catch (err) {
                console.error("Could not parse stream JSON:", jsonStr, err);
              }
            }
          }

          // ==========================================
          // STREAM FINISHED
          // ==========================================

          setIsStreaming(false);
          setConditionStream("");
          setBotStream("");

          setChatHistory((prev) =>
            prev.map((msg) =>
              msg.id === streamId
                ? {
                    ...msg,
                    thinkingDone: true,
                  }
                : msg,
            ),
          );
        } catch (error) {
          if (error?.name === "AbortError") {
            setIsStreaming(false);
            setConditionStream("");
            setBotStream("");

            setChatHistory((prev) =>
              prev.map((msg) =>
                msg.id === streamId
                  ? {
                      ...msg,
                      thinkingDone: true,
                    }
                  : msg,
              ),
            );
            return;
          }

          console.error("Session chat stream error:", error);

          setIsStreaming(false);
          setConditionStream("");

          setChatHistory((prev) =>
            prev.map((msg) =>
              msg.id === streamId
                ? {
                    ...msg,
                    content: t("error_fetching_response"),
                    thinkingDone: true,
                  }
                : msg,
            ),
          );
        }
      },
    });

  const handleSubmit = async (type = "", contentValue = "") => {
    const content = (contentValue || filters?.search || "").trim();
    if (!content) return;

    setInput("");
    setIsStreaming(true);
    setChatDone(false);

    const userId = Date.now();
    const streamId = userId + 1;

    // ==========================================
    // USER MESSAGE
    // ==========================================

    const newUserMsg = {
      id: userId,
      role: 2,
      content: contentValue || filters?.search,
      level: (chatHistory?.length ?? 0) + 1,
    };

    setChatHistory((prev) => {
      const base = Array.isArray(prev) ? prev : [];

      return [...base, newUserMsg];
    });

    // ==========================================
    // BOT PLACEHOLDER
    // ==========================================

    let botMessage = "";
    let thinkingMessage = "";

    setChatHistory((prev) => {
      const base = Array.isArray(prev) ? prev : [];

      return [
        ...base,
        {
          id: streamId,
          role: 3,

          // Answer
          content: "",

          // Thinking
          thinking: "",
          thinkingSteps: [],
          thinkingDone: false,

          level: base.length + 1,
          is_like: "null",
        },
      ];
    });

    setBotStream("");
    setAiMessage("");

    // ==========================================
    // REQUEST
    // ==========================================

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/user/chat/${chatSession}?project_name=parsaqa${
          type === "deep" ? `&always_search=false&deeper_search=true` : ""
        }`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          signal: controller.signal,
          body: JSON.stringify({
            content: contentValue || filters?.search,
            ...(metaData
              ? {
                  metadata: metaData,
                }
              : {}),
          }),
        },
      );

      if (!res.body) {
        setIsStreaming(false);

        console.error("No streaming body in response");

        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8");

      let buffer = "";
      let done = false;

      // ==========================================
      // STREAM
      // ==========================================

      while (!done) {
        const { value, done: doneReading } = await reader.read();

        done = !!doneReading;

        if (value) {
          buffer += decoder.decode(value, {
            stream: true,
          });
        }

        const lines = buffer.split(/\r?\n/);

        // Keep incomplete line
        buffer = lines.pop() ?? "";

        for (const rawLine of lines) {
          const line = rawLine.trim();

          if (!line.startsWith("data:")) {
            continue;
          }

          const jsonStr = line.replace(/^data:\s*/, "");

          if (!jsonStr) {
            continue;
          }

          // ========================================
          // STREAM DONE SIGNAL
          // ========================================

          if (jsonStr === "[DONE]") {
            done = true;
            break;
          }

          try {
            const parsed = JSON.parse(jsonStr);

            // ======================================
            // ERROR
            // ======================================

            if (parsed?.error) {
              console.error("Stream error:", parsed.error);

              setIsStreaming(false);

              done = true;

              break;
            }

            // ======================================
            // THINKING
            // ======================================

            if (parsed?.state === "thinking" && parsed?.chunk) {
              // Add chunk to thinking
              thinkingMessage += parsed.chunk;

              // Split thinking into steps
              const thinkingSteps = thinkingMessage
                .split(/\n+/)
                .map((item) => item.trim())
                .filter(Boolean);

              // setConditionStream("thinking");

              setChatHistory((prev) =>
                prev.map((msg) =>
                  msg.id === streamId
                    ? {
                        ...msg,

                        // Keep answer empty
                        content: msg.content,

                        // Update thinking
                        thinking: thinkingMessage,

                        thinkingSteps: thinkingSteps,

                        thinkingDone: false,
                      }
                    : msg,
                ),
              );

              // VERY IMPORTANT:
              // Don't process this chunk
              // as answer content.
              continue;
            }

            // ======================================
            // ANSWER
            // ======================================

            if (parsed?.chunk && parsed?.state !== "thinking") {
              // Thinking is finished
              setConditionStream("");

              setChatHistory((prev) =>
                prev.map((msg) =>
                  msg.id === streamId
                    ? {
                        ...msg,
                        thinkingDone: true,
                      }
                    : msg,
                ),
              );

              // Add answer chunk
              botMessage += parsed.chunk;

              setChatHistory((prev) =>
                prev.map((msg) =>
                  msg.id === streamId
                    ? {
                        ...msg,
                        content: botMessage,
                      }
                    : msg,
                ),
              );

              setAiMessage(botMessage);

              // DON'T do this here:
              //
              // setIsStreaming(false)
              //
              // Streaming is still happening.
            }

            // ======================================
            // OTHER STATES
            // ======================================

            if (!parsed?.chunk && parsed?.state) {
              // setConditionStream(parsed.state);
            }

            // ======================================
            // METADATA
            // ======================================

            if (parsed?.state === "is_metadata") {
              setMetaData(parsed.metadata);
            }

            // ======================================
            // COMPLETE
            // ======================================

            if (parsed?.done) {
              setChatHistory((prev) =>
                prev.map((msg) =>
                  msg.id === streamId
                    ? {
                        ...msg,
                        thinkingDone: true,
                        is_like: "null",
                      }
                    : msg,
                ),
              );

              setChatDone(true);
              setIsStreaming(false);
              setConditionStream("");

              done = true;

              break;
            }
          } catch (err) {
            console.error("Could not parse stream JSON:", jsonStr, err);
          }
        }
      }
    } catch (err) {
      if (err?.name !== "AbortError") {
        console.error("Chat stream error:", err);
      }
    } finally {
      // ==========================================
      // FINISH
      // ==========================================

      setIsStreaming(false);
      setConditionStream("");
      setBotStream("");

      // Make sure thinking is marked finished
      setChatHistory((prev) =>
        prev.map((msg) =>
          msg.id === streamId
            ? {
                ...msg,
                thinkingDone: true,
              }
            : msg,
        ),
      );

      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  };

  const publicChat = async (contentValue = "") => {
    console.log("this is public chat");
    const content = (contentValue || filters?.search || "").trim();
    if (!content) return;

    let botMessage = "";
    let thinkingMessage = "";

    setIsStreaming(true);
    setBotStream("");
    setAiMessage("");
    setChatDone(false);
    setChatHistory([]);

    const userId = Date.now();

    // ---------------------------------------
    // USER MESSAGE
    // ---------------------------------------

    const newUserMsg = {
      id: userId,
      role: 2,
      content: contentValue || filters?.search,
      level: (chatHistory?.length ?? 0) + 1,
    };

    setChatHistory((prev) => {
      const base = Array.isArray(prev) ? prev : [];

      return [...base, newUserMsg];
    });

    // ---------------------------------------
    // ASSISTANT PLACEHOLDER
    // ---------------------------------------

    const streamId = userId + 1;

    setChatHistory((prev) => {
      const base = Array.isArray(prev) ? prev : [];

      return [
        ...base,
        {
          id: streamId,
          role: 3,
          content: "",
          thinking: "",
          thinkingDone: false,
          is_like: "null",
          level: base.length + 1,
        },
      ];
    });

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/user/chat/anonymous?project_name=parsaqa`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          signal: controller.signal,
          body: JSON.stringify({
            messages: [
              {
                content: contentValue || filters?.search,
                role: "user",
              },
            ],
          }),
        },
      );

      if (!res.body) {
        console.error("No streaming body in response");

        setIsStreaming(false);

        return;
      }

      const reader = res.body.getReader();

      const decoder = new TextDecoder("utf-8");

      let buffer = "";
      let done = false;

      while (!done) {
        const { value, done: doneReading } = await reader.read();

        done = doneReading;

        if (value) {
          buffer += decoder.decode(value, {
            stream: true,
          });
        }

        const lines = buffer.split(/\r?\n/);

        // Keep incomplete line
        buffer = lines.pop() || "";

        for (const rawLine of lines) {
          const line = rawLine.trim();

          if (!line.startsWith("data:")) {
            continue;
          }

          const jsonStr = line.replace(/^data:\s*/, "");

          if (!jsonStr) {
            continue;
          }

          if (jsonStr === "[DONE]") {
            done = true;
            break;
          }

          try {
            const parsed = JSON.parse(jsonStr);
            

            console.log("STREAM:", parsed);

            // ---------------------------------------
            // ERROR
            // ---------------------------------------

            if (parsed?.error) {
              console.error("Stream error:", parsed.error);

              setIsStreaming(false);

              done = true;

              break;
            }

            // ---------------------------------------
            // THINKING
            // ---------------------------------------

            if (parsed?.state === "thinking" && parsed?.chunk) {
              thinkingMessage += parsed.chunk;

              setConditionStream(t("thinking_now"));

              setChatHistory((prev) =>
                prev.map((msg) =>
                  msg.id === streamId
                    ? {
                        ...msg,
                        thinking: thinkingMessage,
                        thinkingDone: false,
                      }
                    : msg,
                ),
              );

              continue;
            }

            // ---------------------------------------
            // ANSWER
            // ---------------------------------------

            if (parsed?.state !== "thinking" && parsed?.chunk) {
              // Thinking has finished
              setConditionStream("");

              setChatHistory((prev) =>
                prev.map((msg) =>
                  msg.id === streamId
                    ? {
                        ...msg,
                        thinkingDone: true,
                      }
                    : msg,
                ),
              );

              botMessage += parsed.chunk;

              setChatHistory((prev) =>
                prev.map((msg) =>
                  msg.id === streamId
                    ? {
                        ...msg,
                        content: botMessage,
                      }
                    : msg,
                ),
              );

              setAiMessage(botMessage);

              continue;
            }

            // ---------------------------------------
            // STATE WITHOUT CHUNK
            // ---------------------------------------

            if (!parsed?.chunk && parsed?.state) {
              setConditionStream(parsed.state);
            }

            // ---------------------------------------
            // DONE
            // ---------------------------------------

            if (parsed?.done) {
              setChatHistory((prev) =>
                prev.map((msg) =>
                  msg.id === streamId
                    ? {
                        ...msg,
                        thinkingDone: true,
                        is_like: "null",
                      }
                    : msg,
                ),
              );

              setChatDone(true);
              setIsStreaming(false);
              setConditionStream("");

              done = true;

              break;
            }
          } catch (error) {
            console.error("Could not parse SSE JSON:", jsonStr, error);
          }
        }
      }

      setIsStreaming(false);
      setConditionStream("");
      setBotStream("");
    } catch (error) {
      if (error?.name === "AbortError") {
        setIsStreaming(false);
        setConditionStream("");
        setBotStream("");

        setChatHistory((prev) =>
          prev.map((msg) =>
            msg.id === streamId
              ? {
                  ...msg,
                  thinkingDone: true,
                }
              : msg,
          ),
        );
        return;
      }

      console.error("Chat stream error:", error);

      setIsStreaming(false);
      setConditionStream("");

      setChatHistory((prev) =>
        prev.map((msg) =>
          msg.id === streamId
            ? {
                ...msg,
                content: t("error_fetching_response"),
                thinkingDone: true,
              }
            : msg,
        ),
      );
    }
  };

  const userInitiatedSendRef = useRef(false);
  const pendingContentRef = useRef("");
  const initialChatRef = useRef("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    initialChatRef.current = params.get("chat") || "";
  }, []);

  useEffect(() => {
    const userInitiated = userInitiatedSendRef.current;
    userInitiatedSendRef.current = false;

    if (!(filters?.search || "").trim()) return;
    // کاربر پیام را مستقیم در handleAiResponse ارسال کرده است؛
    // این effect فقط برای ارسال‌های برنامه‌ای (لینک‌های اشتراکی) است.
    if (userInitiated) return;
    if (filters?.type !== "ai") return;
    if (!!localStorage.getItem("token") && initialChatRef.current) return;

    setAiMessage("");
    if (!!localStorage.getItem("token")) {
      if (chatType == 1 && !chatSession) {
        triggerSession();
      } else {
        handleSubmit();
      }
    } else {
      publicChat();
    }
  }, [filters?.search]);

  const handleSubmitDeep = () => {
    handleSubmit("deep");
  };

  // const handleAiResponse = () => {
  //   if (isStreaming) return;
  //   const value = (watch("search") || "").trim();
  //   if (!value) return;
  //   userInitiatedSendRef.current = true;
  //   forceScrollRef.current = true;
  //   pendingContentRef.current = value;
  //   handleClickAiSearch(1, value);
  //   reset();

  //   if (!!localStorage.getItem("token")) {
  //     if (chatType == 1 && !chatSession) {
  //       triggerSession();
  //     } else {
  //       handleSubmit("", value);
  //     }
  //   } else {
  //     publicChat(value);
  //   }
  // };

  // new recorder
  const handleAiResponse = (contentOverride = "") => {
    if (isStreaming) return;
    const value = (contentOverride || watch("search") || "").trim();
    if (!value) return;
    userInitiatedSendRef.current = true;
    forceScrollRef.current = true;
    pendingContentRef.current = value;
    handleClickAiSearch(1, value);
    reset();

    if (!!localStorage.getItem("token")) {
      if (chatType == 1 && !chatSession) {
        triggerSession();
      } else {
        handleSubmit("", value);
      }
    } else {
      publicChat(value);
    }
  };

  // new recorder
  const handleComposerSend = () => {
    /*
     * در حالت Recording:
     * همان Send فعلی → stop + ASR + send
     */
    if (isRecording) {
      voiceRecorderRef.current?.send();
      return;
    }

    /*
     * حالت عادی:
     * همان رفتار قبلی
     */
    handleAiResponse();
  };
  // new recorder
  const handleStopResponse = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
    setConditionStream("");
    setBotStream("");
    setChatDone(true);
  };
  // new recorder
  const handleVoiceRecorded = async (blob, action) => {
    if (!blob) return;

    setIsAudioProcessing(true);

    try {
      const monoWavBlob = await convertBlobToMonoWav(blob);

      if (process.env.NODE_ENV === "development") {
        console.log("VOICE BLOB", { type: blob.type, size: blob.size });
        console.log("MONO WAV", {
          type: monoWavBlob.type,
          size: monoWavBlob.size,
        });
      }

      const response = await uploadAudio(monoWavBlob);

      if (process.env.NODE_ENV === "development") {
        console.log("ASR FULL RESPONSE", response);
      }

      const transcript = extractTranscript(response);

      if (process.env.NODE_ENV === "development") {
        console.log("ASR TRANSCRIPT", transcript);
      }

      if (!transcript) {
        throw new Error("ASR returned an empty transcript.");
      }

      setValue("search", transcript, {
        shouldDirty: true,
        shouldTouch: true,
      });

      if (action === "send") {
        handleAiResponse(transcript);
      }
    } catch (error) {
      console.error("Voice processing failed:", error);

      toast({
        title: t("voice_to_text_failed"),
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsAudioProcessing(false);
    }
  };

  // const { trigger: uploadAudio, isMutating: isAudioUploading } = useSWRMutation(
  //   "user/asr",
  //   sendAudio,
  //   {
  //     onSuccess: (data) => {
  //       setValue("search", data?.data);
  //     },
  //   },
  // );

  // new recorder
  const { trigger: uploadAudio } = useSWRMutation("user/asr", sendAudio);

  // new voice-to-text with wavesurfer

  // const handleMicClick = async () => {
  //   if (isRecording) return;

  //   try {
  //     const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  //     const audioContext = new (
  //       window.AudioContext || window.webkitAudioContext
  //     )();
  //     const recorder = new Recorder(audioContext);

  //     await recorder.init(stream);
  //     recorder.start();

  //     audioContextRef.current = audioContext;
  //     streamRef.current = stream;
  //     recorderRef.current = recorder;

  //     setIsRecording(true);
  //   } catch (error) {
  //     console.error("Microphone access denied:", error);
  //   }
  // };

  // const handleStopRecording = async () => {
  //   if (!recorderRef.current || !isRecording) return;

  //   try {
  //     const { blob } = await recorderRef.current.stop();

  //     streamRef.current.getTracks().forEach((track) => track.stop());
  //     setIsRecording(false);

  //     const audioContext = audioContextRef.current;
  //     const arrayBuffer = await blob.arrayBuffer();
  //     const decodedBuffer = await audioContext.decodeAudioData(arrayBuffer);

  //     const monoBuffer = audioContext.createBuffer(
  //       1,
  //       decodedBuffer.length,
  //       decodedBuffer.sampleRate,
  //     );
  //     monoBuffer.copyToChannel(decodedBuffer.getChannelData(0), 0);

  //     const monoWavBlob = encodeMonoWav(monoBuffer);

  //     await uploadAudio(monoWavBlob);
  //   } catch (err) {
  //     console.error("Upload failed:", err);
  //   }
  // };

  useEffect(() => {
    if (chatType == 1) {
      setContinueQuestion(false);
    } else {
      setContinueQuestion(true);
    }
  }, [chatType]);

  // وقتی کاربر «گفتگوی جدید» می‌زند (همه چیز خالی می‌شود)، استریم و لودینگ را متوقف کن
  useEffect(() => {
    const isNewChatState =
      !chatSelected &&
      !chatSession &&
      !(filters?.search || "").trim() &&
      chatHistory?.length === 0;

    if (!isNewChatState) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    setIsStreaming(false);
    setChatDone(false);
    setConditionStream("");
    setBotStream("");
    setAiMessage("");
    setMetaData("");
    pendingContentRef.current = "";
  }, [chatSelected, chatSession, filters?.search, chatHistory?.length]);

  const forceScrollRef = useRef(false);
  const isUserScrolledUpRef = useRef(false);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);

  const handleChatScroll = () => {
    const container = chatContainerRef.current;
    if (!container) return;

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;

    const isScrolledUp = distanceFromBottom > 80;

    isUserScrolledUpRef.current = isScrolledUp;
    setShowScrollToBottom(isScrolledUp);
  };
  // دکمه اسکرول روبه بالا
  const scrollToBottom = () => {
    const container = chatContainerRef.current;

    if (!container) return;

    isUserScrolledUpRef.current = false;
    setShowScrollToBottom(false);

    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const container = chatContainerRef.current;

    if (!container) return;

    if (forceScrollRef.current) {
      forceScrollRef.current = false;
      isUserScrolledUpRef.current = false;
      setShowScrollToBottom(false);

      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });

      return;
    }

    if (isUserScrolledUpRef.current) return;

    container.scrollTo({
      top: container.scrollHeight,
      behavior: "auto",
    });

    setShowScrollToBottom(false);
  }, [chatHistory, isStreaming]);

  const handleLikeChat = (like, id) => {
    if (!isUserLogin) {
      router.push(buildLoginUrl(router.asPath));
      return;
    }
    setChatHistory((prev) =>
      prev.map((msg) => (msg.id === id ? { ...msg, is_like: like } : msg)),
    );
    triggerLike({ is_like: like, id: chatSession });
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        position: "top",
        render: (props) => (
          <ToastContent
            status="copy"
            message={t("copied")}
            onClose={props.onClose}
            duration={3000}
          />
        ),
      });
    } catch (err) {
      console.error("Failed to copy: ", err);
    }
  };

  const continueConversation = () => {
    setContinueQuestion(true);
    setTimeout(() => {
      const element = document.getElementById("search_box");
      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "center", // or "center" depending on where you want it
        });
      }
    }, 500);
  };

  const LoginButtonIcon = () => (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 24 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M8.65342 14.4399C13.3456 14.4399 17.3068 15.212 17.3068 18.1938C17.3068 21.1757 13.3202 21.922 8.65342 21.922C3.96119 21.922 0 21.1487 0 18.1681C0 15.1862 3.98545 14.4399 8.65342 14.4399ZM19.6132 5.76894C20.1858 5.76894 20.6504 6.24136 20.6504 6.82076V8.1779H22.0386C22.6099 8.1779 23.0758 8.65031 23.0758 9.22971C23.0758 9.80911 22.6099 10.2815 22.0386 10.2815H20.6504V11.6399C20.6504 12.2193 20.1858 12.6917 19.6132 12.6917C19.0419 12.6917 18.576 12.2193 18.576 11.6399V10.2815H17.1903C16.6177 10.2815 16.153 9.80911 16.153 9.22971C16.153 8.65031 16.6177 8.1779 17.1903 8.1779H18.576V6.82076C18.576 6.24136 19.0419 5.76894 19.6132 5.76894ZM8.65342 0C11.8316 0 14.3792 2.5806 14.3792 5.79991C14.3792 9.01923 11.8316 11.5998 8.65342 11.5998C5.47522 11.5998 2.92759 9.01923 2.92759 5.79991C2.92759 2.5806 5.47522 0 8.65342 0Z"
        fill="#3646B3"
      />
    </svg>
  );

  const MotionBox = motion(Box);

  return (
    <Stack w={"100%"} scrollSnapAlign="start">
      <Head>
        <title>
          {t("parsa")} :{" "}
          {t(
            filters?.search_type != "search"
              ? "semantic_search_results_for"
              : "literal_search_results_for",
          )}{" "}
          :{filters?.search}
        </title>
        <link rel="icon" href="/logoheader.png" />
      </Head>
      <Box
        w="100%"
        alignItems={"center"}
        justifyContent={"center"}
        maxW="container.xl"
        mx="auto"
        py={"0px"}
        mt={{ base: "0px", md: "0px" }}
      >
        <Grid
          templateColumns={{
            base: "repeat(1, minmax(0, 1fr))",
            md: "repeat(1, minmax(0, 1fr))",
          }}
          overflow={{ base: "visible", md: "hidden" }}
          gap={"20px"}
          w={"100%"}
        >
          <Box
            p={{ base: 0, md: "0" }}
            order={{ base: 1, md: 2 }}
            as={VStack}
            width={"100%"}
            alignItems={"start"}
            colSpan={{ md: 4 }}
            w="100%"
            overflowWrap="break-word"
            wordBreak="break-word"
            maxW={{ base: "calc( 100vw )", md: "100vw" }}
            whiteSpace="normal"
            pr={{ base: 0, md: "0px" }}
          >
            {(filters?.type == "ai" || isChatLanding || chatSelected) && (
              <VStack
                mb={{ base: "0px", md: "0px" }}
                alignItems={"start"}
                w={"100%"}
              >
                {/* <Text fontSize={{ base: "11px", md: "16px" }} color={"#C2C2C2"}>
                  {filters?.search}
                </Text> */}

                <Box
                  w={"100%"}
                  as={Grid}
                  templateColumns={{
                    base: "repeat(1, minmax(0, 1fr))",
                    md: "repeat(5, minmax(0, 1fr))",
                  }}
                  // bgColor={"#F7F7F7"}
                  // borderRadius={"30px"}
                  padding={"15px"}
                  px={"0px"}
                  pb={{ base: "0px", md: "24px" }}
                  alignItems={"start"}
                  overflow={{ base: "visible", md: "hidden" }}
                >
                  {isUserLogin ? (
                    <HStack
                      w={"calc( 100% - 20px )"}
                      display={size == "base" ? "flex" : "none"}
                      justifyContent={"space-between"}
                      position={"sticky"}
                      mx={"10px"}
                      pb={"10px"}
                    >
                      {/* <IconButton
                        fontSize={"25px"}
                        color={"#3646B3"}
                        icon={<GoHistory />}
                        onClick={(e) => setHistoryType(!historyType)}
                      /> */}
                      {/* <IconButton
                        fontSize={"25px"}
                        icon={<IoSearch />}
                        color={"#000000"}
                        opacity={".5"}
                      /> */}

                      {/* <IconButton
                        fontSize={"30px"}
                        icon={<IoAddCircleOutline />}
                        color={"#3646B3"}
                        borderRadius={"50%"}
                        onClick={(e) => setChatHistory([])}
                      /> */}
                    </HStack>
                  ) : (
                    <HStack
                      w={"calc( 100% - 20px )"}
                      display={size == "base" ? "flex" : "none"}
                      justifyContent={"space-between"}
                      position={"sticky"}
                      mx={"10px"}
                      pb={"10px"}
                    >
                      {/* <IconButton
                        fontSize={"25px"}
                        icon={<IoAddCircleOutline />}
                        bgColor={"#3646B3"}
                        color={"white"}
                        borderRadius={"50%"}
                        onClick={(e) => setChatHistory([])}
                      /> */}
                      {/* <IconButton
                        fontSize={"25px"}
                        icon={<HiOutlineLogin />}
                        color={"#3646B3"}
                        border={"1px"}
                        borderColor={"#3646B3"}
                        borderRadius={"50%"}
                        onClick={(e) =>
                          router.push(buildLoginUrl(router.asPath))
                        }
                      /> */}
                    </HStack>
                  )}

                  {size == "base" && showSearchResults && !historyType && (
                    <Box
                      ref={resultsRef}
                      w={"calc( 100% - 20px )"}
                      maxW={"400px"}
                      mx={"10px"}
                      borderRadius={isResultsOpen ? "20px 20px 0 0" : "15px"}
                      // bgColor={"#FFFFFF"}
                      backdrop-filter="blur(10.100000381469727px)"
                      boxShadow={`0px 8.25px 14.9px 0px #0000001A`}
                      // boxShadow={"sm"}
                      position={"relative"}
                      overflow={"visible"}
                      mb={"10px"}
                    >
                      <HStack
                        h={"40px"}
                        px={"14px"}
                        justifyContent={"space-between"}
                        alignItems={"center"}
                        cursor={"pointer"}
                        onClick={() => setIsResultsOpen(!isResultsOpen)}
                      >
                        <HStack>
                          <Icon
                            fontSize={"20px"}
                            color={"#3646B3"}
                            width="6"
                            height="5"
                          >
                            <svg
                              viewBox="0 0 18 16"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M0.858661 0C0.38282 0 0 0.387973 0 0.87022L0 2.61066C0 3.09291 0.38282 3.48088 0.858661 3.48088H2.57598C3.05183 3.48088 3.43464 3.09291 3.43464 2.61066V0.87022C3.43464 0.387973 3.05183 0 2.57598 0L0.858661 0ZM6.29685 0.580147C5.66359 0.580147 5.15197 1.09865 5.15197 1.74044C5.15197 2.38223 5.66359 2.90073 6.29685 2.90073H16.6008C17.234 2.90073 17.7457 2.38223 17.7457 1.74044C17.7457 1.09865 17.234 0.580147 16.6008 0.580147H6.29685ZM6.29685 6.38161C5.66359 6.38161 5.15197 6.90012 5.15197 7.54191C5.15197 8.18369 5.66359 8.7022 6.29685 8.7022H16.6008C17.234 8.7022 17.7457 8.18369 17.7457 7.54191C17.7457 6.90012 17.234 6.38161 16.6008 6.38161H6.29685ZM6.29685 12.1831C5.66359 12.1831 5.15197 12.7016 5.15197 13.3434C5.15197 13.9852 5.66359 14.5037 6.29685 14.5037H16.6008C17.234 14.5037 17.7457 13.9852 17.7457 13.3434C17.7457 12.7016 17.234 12.1831 16.6008 12.1831H6.29685ZM0 6.67169L0 8.41213C0 8.89437 0.38282 9.28235 0.858661 9.28235H2.57598C3.05183 9.28235 3.43464 8.89437 3.43464 8.41213V6.67169C3.43464 6.18944 3.05183 5.80147 2.57598 5.80147H0.858661C0.38282 5.80147 0 6.18944 0 6.67169ZM0.858661 11.6029C0.38282 11.6029 0 11.9909 0 12.4732L0 14.2136C0 14.6958 0.38282 15.0838 0.858661 15.0838H2.57598C3.05183 15.0838 3.43464 14.6958 3.43464 14.2136V12.4732C3.43464 11.9909 3.05183 11.6029 2.57598 11.6029H0.858661Z"
                                fill="#3646B3"
                              />
                            </svg>
                          </Icon>
                          <Text
                            fontSize={"14px"}
                            fontWeight={"800"}
                            fontFamily={"iransans"}
                            color={"#3646B3"}
                          >
                            {t("search_results")}
                          </Text>
                        </HStack>
                        <HStack>
                          <Text
                            fontSize={"13px"}
                            fontWeight={"500"}
                            fontFamily={"iransans"}
                            color={"#00000080"}
                          >
                            {questions?.length} {t("faq")}
                          </Text>
                          {/* <Icon
                            fontSize={"20px"}
                            color={"#3646B3"}
                            transition={"transform 0.25s ease"}
                            transform={
                              isResultsOpen ? "rotate(180deg)" : "rotate(0deg)"
                            }
                          >
                            <IoIosArrowDown />
                          </Icon> */}
                        </HStack>
                      </HStack>

                      {isResultsOpen && (
                        <Box
                          position={"absolute"}
                          top="100%"
                          left={0}
                          right={0}
                          h="min(684px, calc(100vh - 190px))"
                          overflowY={"auto"}
                          overflowX={"hidden"}
                          borderTop={"1px solid"}
                          borderColor={"#EEEEEE"}
                          borderRadius={"0 0 20px 20px"}
                          bgColor={"#F7F7F7"}
                          backdrop-filter="blur(10.100000381469727px)"
                          boxShadow={`0px 8.25px 14.9px 0px #0000001A`}
                          zIndex={100}
                          px={"10px"}
                          py={"10px"}
                          sx={{
                            "&::-webkit-scrollbar": {
                              display: "none",
                            },
                            msOverflowStyle: "none",
                            scrollbarWidth: "none",
                          }}
                        >
                          <VStack gap={"15px"} w={"100%"}>
                            {questions?.map((item, index) => (
                              <QuestionCard
                                key={index}
                                data={item}
                                bgColor={"#FFFFFFB2"}
                                t={t}
                                setFilters={setFilters}
                                filters={filters}
                              />
                            ))}
                            <Stack
                              w={"100%"}
                              justifyContent={"center"}
                              alignItems={"center"}
                              mt={"5px"}
                            >
                              {isValidating && (
                                <Center>
                                  <Spinner />
                                </Center>
                              )}
                              {questions?.length > 0 && (
                                <Button
                                  height={"32px"}
                                  width={"178px"}
                                  bgColor={"#3646B3"}
                                  color={"white"}
                                  borderRadius={"15px"}
                                  fontSize={"16px"}
                                  onClick={() =>
                                    setQuestionsSize(questionsSize + 1)
                                  }
                                >
                                  {t("view_more")}
                                </Button>
                              )}
                            </Stack>
                          </VStack>
                        </Box>
                      )}
                    </Box>
                  )}

                  {historyType ? (
                    <VStack
                      alignItems={"start"}
                      justifyContent={"start"}
                      h={"calc( 100vh - 200px )"}
                      padding={"0px 8px 5px 8px"}
                      overflowY={"auto"}
                    >
                      {/* ====== هدر جدید برای موبایل ====== */}
                      <HStack
                        w={"100%"}
                        justifyContent={"space-between"}
                        alignItems={"center"}
                        px={"5px"}
                        pb={"5px"}
                        display={{ base: "flex", md: "none" }}
                      >
                        {/* سمت چپ: آیکن خروج (بستن تاریخچه) */}
                        <IconButton
                          aria-label="Close History"
                          icon={<ArrowRight />}
                          fontSize={"24px"}
                          color={"#3646B3"}
                          variant="ghost"
                          borderRadius={"50%"}
                          onClick={() => setHistoryType(false)}
                        />

                        {/* وسط: Input جستجو */}
                        <InputGroup>
                          <InputLeftElement>
                            <IconButton
                              // opacity={".5"}
                              fontSize={"25px"}
                              color={"#000000"}
                              icon={<SearchIcon />}
                              mt={"5px"}
                            />
                          </InputLeftElement>
                          <Input
                            bgColor={"#5f63681f"}
                            placeholder={t("search_in_chat_history")}
                            _placeholder={{
                              color: "#000000",
                              fontSize: "14px",
                            }}
                            borderRadius={"20px"}
                            minH={"40px"}
                            onChange={(e) => setHistorySearch(e.target.value)}
                          />
                        </InputGroup>

                        {/* سمت راست: آیکن چت جدید */}
                        <IconButton
                          aria-label="New Chat"
                          icon={<IoAddCircleOutline />}
                          fontSize={"28px"}
                          color={"#3646B3"}
                          variant="ghost"
                          borderRadius={"50%"}
                          onClick={(e) => {
                            setFilters({
                              search: undefined,
                              search_type: undefined,
                              type: undefined,
                            });
                            setChatHistory([]);
                            setChatSelected("");
                            setChatSession("");
                            setHistoryType(false);
                          }}
                        />
                      </HStack>
                      {pinnedSessions.length > 0 && (
                        <Text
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
                      {pinnedSessions.map(renderChatItem)}
                      {normalSessions.length > 0 && (
                        <Text
                          w="100%"
                          px="10px"
                          fontSize="12px"
                          fontWeight="700"
                          color="#3646B3"
                          fontFamily="iransans"
                        >
                          {t("recent")}
                        </Text>
                      )}
                      {normalSessions.map(renderChatItem)}
                    </VStack>
                  ) : (
                    <VStack
                      as={GridItem}
                      position="relative"
                      colSpan={{
                        base: 1,
                        md: showHistory ? 4 : 5,
                      }}
                      justifyContent={"start"}
                      minW={0}
                      height={{
                        base: isChatLanding
                          ? "calc(100vh - 119px)"
                          : "calc(100vh - 169px)",
                        md: "calc(100vh - 187px)",
                      }}
                    >
                      <Box
                        position="relative"
                        w={"100%"}
                        ref={chatContainerRef}
                        id="chat-container"
                        overflowY="auto"
                        overflowX="hidden"
                        onScroll={handleChatScroll}
                        flex="1"
                        minH="0"
                        sx={{
                          direction: "ltr",
                          "&::-webkit-scrollbar": {
                            width: "4px",
                          },
                          "&::-webkit-scrollbar-thumb": {
                            background: "gray.400",
                            borderRadius: "10px",
                          },
                        }}
                      >
                        <Box dir={locale === "en" ? "ltr" : "rtl"} minH="100%">
                          {chatHistory?.length === 0 &&
                            !isSessionCreating &&
                            !isStreaming && (
                              <VStack
                                position="absolute"
                                inset={0}
                                justifyContent="center"
                                alignItems="center"
                                pointerEvents="none"
                                spacing="5px"
                                zIndex={1}
                              >
                                <Image
                                  src="/noquestion-2.png"
                                  w={{
                                    base: "150px",
                                    md: "220px",
                                  }}
                                />

                                <Text
                                  fontFamily="morabba"
                                  fontSize={{
                                    base: "25px",
                                    md: "37.35px",
                                  }}
                                  fontWeight="800"
                                  color="#00000080"
                                  textAlign="center"
                                >
                                  {t("ask_parsa", { name: t("parsa") })
                                    .split(t("parsa"))
                                    .map((part, i, parts) => (
                                      <React.Fragment key={i}>
                                        {part}

                                        {i < parts.length - 1 && (
                                          <Box as="span" color="#3646B3">
                                            {t("parsa")}
                                          </Box>
                                        )}
                                      </React.Fragment>
                                    ))}

                                  <Box
                                    as="svg"
                                    display="inline-block"
                                    verticalAlign="top"
                                    position="relative"
                                    top={{ base: "5px", md: "8px" }}
                                    left={{ base: "6px", md: "10px" }}
                                    ms="4px"
                                    w={{ base: "16px", md: "22px" }}
                                    h={{ base: "16px", md: "22px" }}
                                    viewBox="0 0 29 29"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <path
                                      d="M14.5 0L15.8221 5.56781C16.7186 9.33945 19.6606 12.2814 23.4322 13.178L29 14.5L23.4322 15.8221C19.6606 16.7186 16.7186 19.6606 15.8221 23.4322L14.5 29L13.178 23.4322C12.2814 19.6606 9.33945 16.7186 5.56781 15.8221L0 14.5L5.56781 13.178C9.33945 12.2814 12.2814 9.33945 13.178 5.56781L14.5 0Z"
                                      fill="#29CCCC"
                                    />
                                  </Box>
                                </Text>
                              </VStack>
                            )}

                          {/* ================================= */}
                          {/* LOADING while waiting for the FIRST response */}
                          {/* (request sent but first SSE chunk not yet received) */}
                          {/* ================================= */}
                          {(isStreaming || isSessionCreating) &&
                            chatHistory?.length === 0 && (
                              <Center h="100%" as={VStack}>
                                <Box
                                  py="12px"
                                  px="15px"
                                  border=".3px"
                                  borderRadius="30px"
                                  borderBottomRightRadius="20px"
                                >
                                  <LoadingDots
                                  // conditionStream={conditionStream}
                                  />
                                </Box>
                              </Center>
                            )}
                          {isLoadingSessionChat ? (
                            // Your loading component
                            <></>
                          ) : (
                            chatHistory?.map((chat, index) => {
                              const isLast = index === chatHistory.length - 1;

                              const isThinkingOpen =
                                openThinking[chat.id] ?? false;

                              return (
                                <Box
                                  key={chat.id}
                                  id={chat.role === 2 ? "user" : "bot"}
                                  alignSelf={
                                    chat.role === 2 ? "flex-start" : "flex-end"
                                  }
                                  textAlign={"justify"}
                                  w="100%"
                                  position="relative"
                                  px={{ base: "5px", md: "15px" }}
                                  mb={chat.role === 2 ? "15px" : "0px"}
                                  onMouseEnter={() => {
                                    if (chat.role === 2) {
                                      showMessageActions(chat.id);
                                    }
                                  }}
                                  onMouseLeave={() => {
                                    if (chat.role === 2) {
                                      hideMessageActions(chat.id);
                                    }
                                  }}
                                >
                                  {/* ================================= */}
                                  {/* USER MESSAGE */}
                                  {/* ================================= */}
                                  {chat.role === 2 ? (
                                    editingMessageId === chat.id ? (
                                      <VStack
                                        align="stretch"
                                        spacing="10px"
                                        w="100%"
                                        maxW={{
                                          base: "calc(100vw - 30px)",
                                          md: "600px",
                                        }}
                                      >
                                        <Textarea
                                          value={editingMessageText}
                                          onChange={(e) =>
                                            setEditingMessageText(
                                              e.target.value,
                                            )
                                          }
                                          autoFocus
                                          resize="none"
                                          minH="70px"
                                          fontSize={{
                                            base: "15px",
                                            md: "17px",
                                          }}
                                          lineHeight="1.8"
                                          color="#000000"
                                          bg="#FFFFFF"
                                          border="1px solid #3646B3"
                                          borderRadius="20px"
                                          px="14px"
                                          py="10px"
                                          _focus={{
                                            boxShadow: "0 0 0 1px #3646B3",
                                            borderColor: "#3646B3",
                                          }}
                                          dir={locale === "en" ? "ltr" : "rtl"}
                                          textAlign={
                                            locale === "en" ? "left" : "right"
                                          }
                                        />

                                        <HStack spacing="8px">
                                          <Button
                                            h="32px"
                                            px="15px"
                                            borderRadius="16px"
                                            bg="#EEEEEE"
                                            color="#333333"
                                            fontSize="12px"
                                            onClick={cancelEditMessage}
                                            _hover={{
                                              bg: "#E2E2E2",
                                            }}
                                          >
                                            {t("cancel")}
                                          </Button>

                                          <Button
                                            h="32px"
                                            px="17px"
                                            borderRadius="16px"
                                            bg="#3646B3"
                                            color="white"
                                            fontSize="12px"
                                            onClick={() =>
                                              saveEditedMessage(chat.id)
                                            }
                                            isDisabled={
                                              !editingMessageText.trim()
                                            }
                                            _hover={{
                                              bg: "#2D3A99",
                                            }}
                                          >
                                            {t("send")}
                                          </Button>
                                        </HStack>
                                      </VStack>
                                    ) : (
                                      <Box
                                        position="relative"
                                        display="inline-flex"
                                        flexDirection="column"
                                        alignItems="flex-start"
                                        maxW="fit-content"
                                      >
                                        {/* BUBBLE */}
                                        <Box
                                          bgColor="#DFE3FF"
                                          py="12px"
                                          px="10px"
                                          borderRadius="30px"
                                          borderBottomRightRadius="0px"
                                          maxW={{
                                            base: "calc(100vw - 30px)",
                                            md: "fit-content",
                                          }}
                                        >
                                          <Text
                                            fontSize={{
                                              base: "15px",
                                              md: "17px",
                                            }}
                                            fontWeight="400"
                                            lineHeight="1.8"
                                            whiteSpace="pre-wrap"
                                            color="#000000"
                                            px="5px"
                                            textAlign={"justify"}
                                          >
                                            {chat.content}
                                          </Text>
                                        </Box>

                                        {/* ACTIONS */}
                                        <HStack
                                          spacing="2px"
                                          mt="5px"
                                          minH="30px"
                                          opacity={
                                            hoveredMessageId === chat.id ? 1 : 0
                                          }
                                          visibility={
                                            hoveredMessageId === chat.id
                                              ? "visible"
                                              : "hidden"
                                          }
                                          transform={
                                            hoveredMessageId === chat.id
                                              ? "translateY(0)"
                                              : "translateY(-4px)"
                                          }
                                          transition="opacity 0.25s ease, transform 0.25s ease"
                                          pointerEvents={
                                            hoveredMessageId === chat.id
                                              ? "auto"
                                              : "none"
                                          }
                                          onMouseEnter={() =>
                                            showMessageActions(chat.id)
                                          }
                                          onMouseLeave={() =>
                                            hideMessageActions(chat.id)
                                          }
                                        >
                                          {/* COPY */}
                                          <Tooltip
                                            label={
                                              copiedMessageId === chat.id
                                                ? t("copied")
                                                : t("copy_message")
                                            }
                                            placement="bottom"
                                            hasArrow
                                            openDelay={250}
                                            borderRadius={"10px"}
                                            p={"5px 10px"}
                                          >
                                            <IconButton
                                              aria-label={t("copy_message")}
                                              variant="ghost"
                                              size="sm"
                                              minW="30px"
                                              w="30px"
                                              h="30px"
                                              borderRadius="50%"
                                              color="#777777"
                                              icon={
                                                copiedMessageId === chat.id ? (
                                                  <IoCheckmark size="16px" />
                                                ) : (
                                                  <IoCopyOutline size="16px" />
                                                )
                                              }
                                              onClick={() =>
                                                handleCopyUserMessage(
                                                  chat.id,
                                                  chat.content,
                                                )
                                              }
                                              _hover={{
                                                bg: "#3646B314",
                                                color: "#3646B3",
                                              }}
                                            />
                                          </Tooltip>

                                          {/* EDIT */}
                                          {/* <Tooltip
                                            label="ویرایش"
                                            placement="top"
                                            hasArrow
                                            openDelay={250}
                                          >
                                            <IconButton
                                              aria-label="ویرایش پیام"
                                              variant="ghost"
                                              size="sm"
                                              minW="30px"
                                              w="30px"
                                              h="30px"
                                              borderRadius="50%"
                                              color="#777777"
                                              icon={
                                                <IoCreateOutline size="16px" />
                                              }
                                              onClick={() =>
                                                startEditMessage(chat)
                                              }
                                              _hover={{
                                                bg: "#3646B314",
                                                color: "#3646B3",
                                              }}
                                            />
                                          </Tooltip> */}
                                        </HStack>
                                      </Box>
                                    )
                                  ) : (
                                    /* ================================= */
                                    /* BOT MESSAGE */
                                    /* ================================= */
                                    <Box
                                      padding={"5px"}
                                      borderRadius={"30px"}
                                      w={"100%"}
                                    >
                                      <Box
                                        className="answer-markdown"
                                        minW={0}
                                        px={{
                                          base: "10px",
                                          md: "0px",
                                        }}
                                      >
                                        {/* ================================= */}
                                        {/* THINKING / REASONING */}
                                        {/* ================================= */}
                                        {chat?.thinking && (
                                          <ThinkingStepper
                                            thinking={chat.thinking}
                                            thinkingDone={chat.thinkingDone}
                                            isStreaming={isStreaming}
                                            isOpen={isThinkingOpen}
                                            onToggle={() =>
                                              setOpenThinking((prev) => ({
                                                ...prev,
                                                [chat.id]: !(
                                                  prev[chat.id] ?? false
                                                ),
                                              }))
                                            }
                                          />
                                        )}

                                        {/* ================================= */}
                                        {/* FINAL ANSWER */}
                                        {/* ================================= */}
                                        {chat?.content && (
                                          <ReactMarkdown
                                            remarkPlugins={[
                                              remarkGfm,
                                              remarkBreaks,
                                            ]}
                                            components={{
                                              h1: (props) => (
                                                <Heading
                                                  as="h2"
                                                  size="lg"
                                                  my={2}
                                                  {...props}
                                                  lineHeight={{ base: "180%" }}
                                                  fontSize={{
                                                    base: "24px",
                                                    md: "27px",
                                                  }}
                                                  mt={{
                                                    base: "20px",
                                                    md: "25px",
                                                  }}
                                                />
                                              ),

                                              h2: (props) => (
                                                <Heading
                                                  as="h3"
                                                  size="md"
                                                  my={2}
                                                  {...props}
                                                  lineHeight={{ base: "180%" }}
                                                  fontSize={{
                                                    base: "18px",
                                                    md: "22px",
                                                  }}
                                                  mt={{
                                                    base: "20px",
                                                    md: "25px",
                                                  }}
                                                />
                                              ),

                                              h3: (props) => (
                                                <Heading
                                                  as="h4"
                                                  size="sm"
                                                  my={2}
                                                  {...props}
                                                  lineHeight={{ base: "180%" }}
                                                  fontSize={{
                                                    base: "16px",
                                                    md: "18px",
                                                  }}
                                                  mt={{
                                                    base: "20px",
                                                    md: "25px",
                                                  }}
                                                />
                                              ),

                                              strong: (props) => (
                                                <Text
                                                  as="strong"
                                                  display="inline"
                                                  fontSize={{
                                                    base: "14px",
                                                    md: "17px",
                                                  }}
                                                  fontWeight={{
                                                    base: "600",
                                                    md: "700",
                                                  }}
                                                  wordBreak={{
                                                    base: "normal",
                                                    md: "break-word",
                                                  }}
                                                  overflowWrap="anywhere"
                                                  whiteSpace={{
                                                    base: "nowrap",
                                                    md: "wrap",
                                                  }}
                                                  {...props}
                                                />
                                              ),

                                              p: (props) => (
                                                <Text
                                                  fontSize={
                                                    size == "base"
                                                      ? "14px"
                                                      : "18px"
                                                  }
                                                  fontWeight="400"
                                                  lineHeight={"200%"}
                                                  my={1}
                                                  {...props}
                                                />
                                              ),

                                              a: ({ href, children }) => (
                                                <Tooltip
                                                  label={href}
                                                  bgColor="#333333"
                                                  color="white"
                                                  fontSize="11px"
                                                  borderRadius="8px"
                                                  px="8px"
                                                  py="4px"
                                                  hasArrow
                                                  placement="top"
                                                  openDelay={200}
                                                >
                                                  <Link
                                                    href={href}
                                                    isExternal
                                                    display="inline-flex"
                                                    alignItems="center"
                                                    gap="4px"
                                                    verticalAlign="middle"
                                                    mx="3px"
                                                    px="8px"
                                                    // py="10px"
                                                    bgColor="#3646B314"
                                                    color="#3646B3"
                                                    fontWeight="600"
                                                    fontSize={
                                                      size == "base"
                                                        ? "18px"
                                                        : "22px"
                                                    }
                                                    h={{
                                                      base: "25px",
                                                      md: "25px",
                                                    }}
                                                    minW={{
                                                      base: "25px",
                                                      md: "25px",
                                                    }}
                                                    lineHeight="1"
                                                    borderRadius="20px"
                                                    textDecoration="none"
                                                    transition="all 0.2s ease"
                                                    _hover={{
                                                      bgColor: "#3646B3",
                                                      color: "white",
                                                      textDecoration: "none",
                                                    }}
                                                  >
                                                    <Box
                                                      as="span"
                                                      mt={{
                                                        base: "9px",
                                                        md: "10px",
                                                      }}
                                                      whiteSpace={"nowrap"}
                                                    >
                                                      {children}
                                                    </Box>
                                                  </Link>
                                                </Tooltip>
                                              ),
                                              ul: (props) => (
                                                <Box
                                                  as="ul"
                                                  listStyleType="disc"
                                                  listStylePosition="inside"
                                                  ps={{
                                                    base: "16px",
                                                    md: "24px",
                                                  }}
                                                  my="8px"
                                                  sx={{
                                                    "& li": {
                                                      overflowWrap: "anywhere",
                                                      wordBreak: "break-word",
                                                    },
                                                  }}
                                                  {...props}
                                                />
                                              ),
                                              ol: (props) => (
                                                <Box
                                                  as="ol"
                                                  listStyleType="decimal"
                                                  listStylePosition="inside"
                                                  ps={{
                                                    base: "16px",
                                                    md: "24px",
                                                  }}
                                                  my="8px"
                                                  {...props}
                                                />
                                              ),
                                              li: (props) => (
                                                <Box
                                                  as="li"
                                                  fontSize={{
                                                    base: "14px",
                                                    md: "18px",
                                                  }}
                                                  lineHeight="200%"
                                                  my="4px"
                                                  css={{
                                                    overflowWrap: "anywhere",
                                                    wordBreak: "break-word",
                                                  }}
                                                  {...props}
                                                />
                                              ),
                                              table: (props) => (
                                                <Box
                                                  as="div"
                                                  margin="16px 0"
                                                  // جدول همیشه ۱۰۰٪ عرض لایوت باشد
                                                  width="100%"
                                                  minW={0}
                                                  maxW="100%"
                                                  overflowX="auto"
                                                  borderRadius="25px"
                                                  border="1px solid #D4D9F5"
                                                  // bg="#FFFFFF"
                                                  sx={{
                                                    "& table": {
                                                      display: "table",
                                                      tableLayout: "auto",
                                                      borderCollapse:
                                                        "collapse",
                                                      textAlign: "right",
                                                      fontSize:
                                                        size == "base"
                                                          ? "12px"
                                                          : "14px",
                                                      lineHeight:
                                                        size == "base"
                                                          ? 1.8
                                                          : 2,
                                                      width: "100%",
                                                      // استایل اسکرولولبار نازک برای WebKit (Chrome, Safari, Edge)
                                                      "&::-webkit-scrollbar": {
                                                        height: "3px", // ← ارتفاع اسکرولولبار افقی (بسیار نازک)
                                                        width: "3px", // ← عرض اسکرولولبار عمودی
                                                      },
                                                      "&::-webkit-scrollbar-track":
                                                        {
                                                          background:
                                                            "transparent",
                                                        },
                                                      "&::-webkit-scrollbar-thumb":
                                                        {
                                                          background: "#C7CBE8", // ← رنگ اسکرولولبار (آبی ملایم)
                                                          borderRadius: "10px",
                                                        },
                                                      "&::-webkit-scrollbar-thumb:hover":
                                                        {
                                                          background: "#3646B3", // ← رنگ هنگام هاور
                                                        },
                                                      // برای Firefox
                                                      scrollbarWidth: "thin",
                                                      scrollbarColor:
                                                        "#C7CBE8 transparent",
                                                    },
                                                    "& th": {
                                                      padding: "10px 14px",
                                                      fontWeight: 700,
                                                      color: "#3646B3",
                                                      background: "#E9ECFF",
                                                      borderBottom:
                                                        "1px solid #D4D9F5",
                                                      borderLeft:
                                                        "1px solid #D4D9F5",
                                                      // متن هدر نباید عرض ستون را تعیین کند
                                                      whiteSpace: "normal",
                                                      wordBreak: "break-word",
                                                      overflowWrap: "anywhere",
                                                      textAlign: "right",
                                                    },
                                                    "& td": {
                                                      padding: "10px 14px",
                                                      textAlign: "right",
                                                      borderBottom:
                                                        "1px solid #D4D9F5",
                                                      borderLeft:
                                                        "1px solid #D4D9F5",
                                                      verticalAlign: "top",
                                                      color: "#333333",
                                                      // متن سلول نباید عرض جدول را تعیین کند
                                                      whiteSpace: "normal",
                                                      wordBreak: "break-word",
                                                      overflowWrap: "anywhere",
                                                    },
                                                    // ✅ حل مشکل: حذف borderLeft از آخرین ستون
                                                    "& th:last-child, & td:last-child":
                                                      {
                                                        borderLeft: "none",
                                                      },
                                                    // استایل اسکرولولبار نازک برای WebKit (Chrome, Safari, Edge)
                                                    "&::-webkit-scrollbar": {
                                                      height: "3px", // ← ارتفاع اسکرولولبار افقی (بسیار نازک)
                                                      width: "3px", // ← عرض اسکرولولبار عمودی
                                                    },
                                                    "&::-webkit-scrollbar-track":
                                                      {
                                                        background:
                                                          "transparent",
                                                      },
                                                    "&::-webkit-scrollbar-thumb":
                                                      {
                                                        background: "#C7CBE8", // ← رنگ اسکرولولبار (آبی ملایم)
                                                        borderRadius: "10px",
                                                      },
                                                    "&::-webkit-scrollbar-thumb:hover":
                                                      {
                                                        background: "#3646B3", // ← رنگ هنگام هاور
                                                      },
                                                    // برای Firefox
                                                    scrollbarWidth: "thin",
                                                    scrollbarColor:
                                                      "#C7CBE8 transparent",
                                                  }}
                                                >
                                                  <table>
                                                    {props.children}
                                                  </table>
                                                </Box>
                                              ),
                                              th: (props) => <th {...props} />,
                                              td: (props) => <td {...props} />,
                                            }}
                                          >
                                            {chat.content}
                                          </ReactMarkdown>
                                        )}

                                        {/* ================================= */}
                                        {/* ANSWER STREAMING */}
                                        {/* ================================= */}
                                        {isStreaming &&
                                          isLast &&
                                          chat.role !== 2 && (
                                            <LoadingDots
                                              size="sm"
                                              color="blue.500"
                                              // conditionStream={conditionStream}
                                            />
                                          )}

                                        {/* ================================= */}
                                        {/* FINISHED ACTIONS */}
                                        {/* ================================= */}
                                        {chatDone &&
                                          chat.role !== 2 &&
                                          chat.content && (
                                            <Flex
                                              flexDirection={{
                                                base: "column",
                                                md: "row",
                                              }}
                                              mt={"10px"}
                                              gap={"10px"}
                                              alignItems={"center"}
                                              justifyContent={"space-between"}
                                              pb={
                                                continueQuestion
                                                  ? "0px"
                                                  : "15px"
                                              }
                                              overflow={"hidden"}
                                            >
                                              <Stack w={"100%"}>
                                                <HStack gap={"15px"}>
                                                  {/* COPY */}
                                                  <Button
                                                    onClick={() =>
                                                      copyToClipboard(
                                                        chat?.content,
                                                      )
                                                    }
                                                    bgColor={"white"}
                                                    color={"#CCCCCC"}
                                                    height={{
                                                      base: "26px",
                                                      md: "37px",
                                                    }}
                                                    fontSize={{
                                                      base: "10px",
                                                      md: "14px",
                                                    }}
                                                    leftIcon={
                                                      <svg
                                                        width={
                                                          size === "base"
                                                            ? "17"
                                                            : "24"
                                                        }
                                                        height={
                                                          size === "base"
                                                            ? "17"
                                                            : "24"
                                                        }
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                      >
                                                        <path
                                                          d="M4 5.4C4 4.622 4.622 4 5.4 4H12.6C13.378 4 14 4.622 14 5.4V6C14 6.265 14.105 6.52 14.293 6.707C14.48 6.895 14.735 7 15 7C15.265 7 15.52 6.895 15.707 6.707C15.895 6.52 16 6.265 16 6V5.4C16 3.518 14.482 2 12.6 2H5.4C4.953 1.999 4.511 2.087 4.098 2.257C3.685 2.428 3.31 2.678 2.994 2.994C2.678 3.31 2.428 3.685 2.257 4.098C2.087 4.511 1.999 4.953 2 5.4V12.6C2 14.482 3.518 16 5.4 16H6C6.265 16 6.52 15.895 6.707 15.707C6.895 15.52 7 15.265 7 15C7 14.735 6.895 14.48 6.707 14.293C6.52 14.105 6.265 14 6 14H5.4C4.622 14 4 13.378 4 12.6V5.4Z"
                                                          fill="#CCCCCC"
                                                        />

                                                        <path
                                                          d="M9 11.4C9 10.764 9.253 10.153 9.703 9.703C10.153 9.253 10.764 9 11.4 9H18.6C19.237 9 19.847 9.253 20.297 9.703C20.747 10.153 21 10.764 21 11.4V18.6C21 19.237 20.747 19.847 20.297 20.297C19.847 20.747 19.237 21 18.6 21H11.4C10.764 21 10.153 20.747 9.703 20.297C9.253 19.847 9 19.237 9 18.6V11.4Z"
                                                          fill="#CCCCCC"
                                                        />
                                                      </svg>
                                                    }
                                                    borderRadius={"18px"}
                                                  >
                                                    {t("copy")}
                                                  </Button>

                                                  {/* LIKE */}
                                                  <Button
                                                    bgColor={"white"}
                                                    color={
                                                      chat?.is_like !==
                                                        "null" && chat?.is_like
                                                        ? "green"
                                                        : "#CCCCCC"
                                                    }
                                                    leftIcon={
                                                      <IoMdCheckmarkCircleOutline
                                                        fontSize={{
                                                          base: "10px",
                                                          md: "30px",
                                                        }}
                                                      />
                                                    }
                                                    borderRadius={"18px"}
                                                    height={{
                                                      base: "26px",
                                                      md: "37px",
                                                    }}
                                                    minW={{
                                                      base: "73px",
                                                      md: "auto",
                                                    }}
                                                    fontSize={{
                                                      base: "10px",
                                                      md: "24px",
                                                    }}
                                                    onClick={() =>
                                                      handleLikeChat(
                                                        true,
                                                        chat?.id,
                                                      )
                                                    }
                                                  >
                                                    <Text
                                                      fontSize={{
                                                        base: "10px",
                                                        md: "14px",
                                                      }}
                                                    >
                                                      {t("it_was_useful")}
                                                    </Text>
                                                  </Button>

                                                  {/* DISLIKE */}
                                                  <Button
                                                    leftIcon={
                                                      <Icon
                                                        fontSize={"25px"}
                                                        color={
                                                          chat?.is_like !=
                                                            "null" &&
                                                          chat?.is_like == false
                                                            ? "red"
                                                            : "#CCCCCC"
                                                        }
                                                      >
                                                        <IoCloseCircleOutline />
                                                      </Icon>
                                                    }
                                                    bgColor={"white"}
                                                    color={
                                                      chat?.is_like !==
                                                        "null" &&
                                                      chat?.is_like == false
                                                        ? "red"
                                                        : "#CCCCCC"
                                                    }
                                                    borderRadius={"18px"}
                                                    fontSize={{
                                                      base: "10px",
                                                      md: "14px",
                                                    }}
                                                    height={{
                                                      base: "26px",
                                                      md: "37px",
                                                    }}
                                                    minW={{
                                                      base: "73px",
                                                      md: "fit-content",
                                                    }}
                                                    onClick={() =>
                                                      handleLikeChat(
                                                        false,
                                                        chat?.id,
                                                      )
                                                    }
                                                  >
                                                    {t("it_was_wrong")}
                                                  </Button>
                                                </HStack>
                                              </Stack>

                                              {/* CONTINUE CONVERSATION */}
                                              {/* {!continueQuestion &&
                        !isUserLogin && (
                          <Button
                            bgColor={"#3646B3"}
                            color={"white"}
                            fontSize={"14px"}
                            fontWeight={"500"}
                            borderRadius={"18px"}
                            width={"180px"}
                            onClick={() => {
                              if (isUserLogin) {
                                continueConversation();
                              } else {
                                router.push(
                                  "/login",
                                );
                              }
                            }}
                          >
                            ادامه گفتگو
                          </Button>
                        )} */}
                                            </Flex>
                                          )}
                                      </Box>
                                    </Box>
                                  )}
                                </Box>
                              );
                            })
                          )}
                        </Box>
                      </Box>
                      {true && (
                        <VStack
                          mb={{ base: "0px", md: "3px" }}
                          gap={0}
                          alignItems={"center"}
                          justifyContent={"center"}
                          position="relative"
                          borderRadius={{ base: "25px", md: "30px" }}
                          px={{ base: "5px", md: "10px" }}
                          bgColor={"#FFFFFF"}
                          width={{ base: "98%", md: "100%" }}
                          // boxShadow={{
                          //   base: `
                          // //   0px 11.58px 25.26px 0px #00000024,
                          // //   0px 46.32px 46.32px 0px #0000002B,
                          // // `,
                          //   md: `
                          //   0px 11px 25px 0px #0000000D,
                          //   0px 45px 45px 0px #0000000A,
                          //   0px 101px 61px 0px #00000008,
                          //   0px 180px 72px 0px #00000003,
                          //   0px 281px 79px 0px #00000000
                          // `,
                          // }}
                          boxShadow={`
                            0px 11.58px 25.26px 0px #00000024,
                            0px 46.32px 46.32px 0px #0000002B,
                          `}
                          // boxShadow={"sm"}
                          sx={{
                            backdropFilter: "blur(23.3px)",
                            WebkitBackdropFilter: "blur(23.3px)",
                            overflow: "visible",
                            _before: {
                              content: '""',
                              position: "absolute",
                              inset: 0,
                              borderRadius: "20px",
                              padding: "1.5px", // thickness of border
                              background:
                                "linear-gradient(360deg, rgba(255, 255, 255, 0.55) -32.14%, rgba(255, 255, 255, 0) 19.32%, rgba(255, 255, 255, 0) 53.62%, rgba(255, 255, 255, 0.33) 100%)",
                              WebkitMask:
                                "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                              WebkitMaskComposite: "xor",
                              maskComposite: "exclude",
                              pointerEvents: "none",
                            },
                          }}
                        >
                          {/* دکمه رفتن به انتهای چت */}
                          <AnimatePresence>
                            {showScrollToBottom && (
                              <MotionBox
                                initial={{
                                  opacity: 0,
                                  y: 10,
                                  scale: 0.8,
                                }}
                                animate={{
                                  opacity: 1,
                                  y: 0,
                                  scale: 1,
                                }}
                                exit={{
                                  opacity: 0,
                                  y: 10,
                                  scale: 0.8,
                                }}
                                transition={{
                                  duration: 0.2,
                                  ease: "easeOut",
                                }}
                                position="absolute"
                                top={{ base: "-40px", md: "-60px" }}
                                left="49%"
                                transform="translateX(-50%)"
                                zIndex={9999}
                              >
                                <IconButton
                                  aria-label={t("go_to_end_of_chat")}
                                  onClick={scrollToBottom}
                                  borderRadius="50%"
                                  bg="rgba(255,255,255,0.8)"
                                  backdropFilter="blur(25px) saturate(180%)"
                                  WebkitBackdropFilter="blur(25px) saturate(180%)"
                                  border="1px solid rgba(214, 211, 211, 0.8)"
                                  color="#3646B3"
                                  w={{ base: "32px", md: "45px" }}
                                  h={{ base: "32px", md: "45px" }}
                                  minW={{ base: "32px", md: "45px" }}
                                  minH={{ base: "32px", md: "45px" }}
                                  flexShrink={0}
                                  boxShadow="0 4px 14px rgba(0, 0, 0, 0.13)"
                                  icon={
                                    <Icon
                                      as={LuArrowDown}
                                      boxSize={{ base: "18px", md: "25px" }}
                                    />
                                  }
                                  _hover={{
                                    bg: "#3646B3",
                                    color: "#FFFFFF",
                                    transform: "translateY(-2px)",
                                  }}
                                  _active={{
                                    transform: "translateY(0)",
                                  }}
                                />
                              </MotionBox>
                            )}
                          </AnimatePresence>
                          {/* <HStack w={"100%"} alignItems={"center"} gap="2">
                             <Flex align="center" gap="2" flexShrink={0}>
                              {!isRecording ? (
                                isAudioUploading ? (
                                  <Spinner color="#3646B3" />
                                ) : (
                                  <Icon
                                    // as={IoMic}
                                    // fontSize={{ base: "35px", md: "45px" }}
                                    color="#3646B3"
                                    cursor="pointer"
                                    ms={"8px"}
                                    onClick={handleMicClick}
                                    p={"5px"}
                                    transition={"all 0.3s ease"}
                                    borderRadius="15px"
                                    _hover={{ bg: "#3646B31A" }}
                                    width={{ base: "30px", md: "35px" }}
                                    height={{ base: "30px", md: "35px" }}
                                  >
                                    <svg
                                      viewBox="0 0 16 23"
                                      fill="none"
                                      xmlns="http://www.w3.org/2000/svg"
                                    >
                                      <path
                                        d="M8 14.5263C9.89714 14.5263 11.4171 12.9042 11.4171 10.8947L11.4286 3.63158C11.4286 1.62211 9.89714 0 8 0C6.10286 0 4.57143 1.62211 4.57143 3.63158V10.8947C4.57143 12.9042 6.10286 14.5263 8 14.5263ZM14.0571 10.8947C14.0571 14.5263 11.1543 17.0684 8 17.0684C4.84571 17.0684 1.94286 14.5263 1.94286 10.8947H0C0 15.0226 3.10857 18.4363 6.85714 19.0295V23H9.14286V19.0295C12.8914 18.4484 16 15.0347 16 10.8947H14.0571Z"
                                        fill="#3646B3"
                                      />
                                    </svg>
                                  </Icon>
                                )
                              ) : (
                                <HStack gap={0}>
                                  <svg
                                    cursor={"pointer"}
                                    width="38"
                                    height="38"
                                    viewBox="0 0 38 38"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                    onClick={handleStopRecording}
                                  >
                                    <g filter="url(#filter0_d_832_10734)">
                                      <rect
                                        x="11.5"
                                        y="11.5"
                                        width="15"
                                        height="15"
                                        rx="2"
                                        fill="#FF0000"
                                      />
                                    </g>
                                    <defs>
                                      <filter
                                        id="filter0_d_832_10734"
                                        x="0.7"
                                        y="0.7"
                                        width="36.6"
                                        height="36.6"
                                        filterUnits="userSpaceOnUse"
                                        color-interpolation-filters="sRGB"
                                      >
                                        <feFlood
                                          flood-opacity="0"
                                          result="BackgroundImageFix"
                                        />
                                        <feColorMatrix
                                          in="SourceAlpha"
                                          type="matrix"
                                          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                                          result="hardAlpha"
                                        />
                                        <feOffset />
                                        <feGaussianBlur stdDeviation="5.4" />
                                        <feComposite
                                          in2="hardAlpha"
                                          operator="out"
                                        />
                                        <feColorMatrix
                                          type="matrix"
                                          values="0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"
                                        />
                                        <feBlend
                                          mode="normal"
                                          in2="BackgroundImageFix"
                                          result="effect1_dropShadow_832_10734"
                                        />
                                        <feBlend
                                          mode="normal"
                                          in="SourceGraphic"
                                          in2="effect1_dropShadow_832_10734"
                                          result="shape"
                                        />
                                      </filter>
                                    </defs>
                                  </svg>
                                  <RecordingWave />
                                </HStack>
                              )} 
                              <IconButton
                                fontSize={"30px"}
                                icon={<IoAddCircleOutline />}
                                color={"#3646B3"}
                                borderRadius={"50%"}
                                isDisabled={
                                  !isUserLogin && chatHistory?.length > 0
                                }
                                display={{ md: "none" }}
                                onClick={(e) => setChatHistory([])}
                              />
                            </Flex>

                            <Textarea
                              resize={"none"}
                              id="search_box"
                              rows={1}
                              lineHeight={{ base: "24px", md: "28px" }}
                              py="0"
                              borderRadius={{ base: "20px", md: "20px" }}
                              ref={inputRef}
                              fontSize={{ base: "14px", md: "20px" }}
                              fontWeight={"500"}
                              flex="1"
                              bgColor="#FFFFFF"
                              backdropFilter="blur(9px)"
                              minHeight={`${TEXTAREA_MIN_HEIGHT}px`}
                              maxHeight={`${TEXTAREA_MAX_HEIGHT}px`}
                              overflowY="auto"
                              textIndent="0"
                              placeholder={
                                isRecording ? t("listening") : t("writing_text")
                              }
                          
                              textAlign={"right"}
                              _placeholder={{
                                color: "#000000",
                                opacity: 0.3,
                              }}
                              color="black"
                              border="none"
                              {...register("search")}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                  e.preventDefault();
                                  if (
                                    isUserLogin ||
                                    chatHistory?.length === 0
                                  ) {
                                    handleAiResponse();
                                  } else {
                                    router.replace(buildLoginUrl("/chat"));
                                  }
                                }
                              }}
                              _focus={{
                                boxShadow: "none",

                                outline: "none",
                                borderColor: "none",
                              }}
                              zIndex={99}
                              sx={{
                                "&::-webkit-scrollbar": {
                                  width: "3px",
                                },

                                "&::-webkit-scrollbar-track": {
                                  background: "#F0F1F7",
                                  borderRadius: "10px",
                                },

                                "&::-webkit-scrollbar-thumb": {
                                  background: "#C4C7D4",
                                  borderRadius: "10px",
                                },

                                "&::-webkit-scrollbar-thumb:hover": {
                                  background: "#AEB2C2",
                                },

                                scrollbarWidth: "thin",
                                scrollbarColor: "#C4C7D4 #F0F1F7",
                              }}
                            />

                            <HStack
                              height={"100%"}
                              alignItems={"center"}
                              justifyContent={"end"}
                              paddingY={"5px"}
                              flexShrink={0}
                            >
                              {isUserLogin ? (
                                isStreaming ? (
                                  <Tooltip
                                    label={t("stop_response")}
                                    bgColor={"#D9D9D9"}
                                    color={"#333333"}
                                    hasArrow
                                  >
                                    <IconButton
                                      aria-label={t("stop_response")}
                                      borderRadius="50%"
                                      bg="#3646B3"
                                      height={{ base: "32px", md: "40px" }}
                                      width={{ base: "32px", md: "40px" }}
                                      _hover={{ bg: "#3646B3", opacity: 0.9 }}
                                      _active={{ bg: "#3646B3" }}
                                      icon={
                                        <svg
                                          width="24"
                                          height="24"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                          xmlns="http://www.w3.org/2000/svg"
                                        >
                                          <rect
                                            x="7"
                                            y="7"
                                            width="10"
                                            height="10"
                                            rx="1.5"
                                            fill="#FFFFFF"
                                          />
                                        </svg>
                                      }
                                      onClick={(e) => handleStopResponse()}
                                    />
                                  </Tooltip>
                                ) : (
                                  <Tooltip
                                    label={t("semantic_answer_tooltip")}
                                    bgColor={"#D9D9D9"}
                                    color={"#333333"}
                                    sx={{
                                      boxShadow: `
                                  0px 20px 45px 0px #00000033,
                                  0px 82px 82px 0px #0000002B,
                                  0px 184px 111px 0px #0000001A,
                                  0px 328px 131px 0px #00000008,
                                  0px 512px 143px 0px #00000000
                                `,
                                    }}
                                    hasArrow
                                  >
                                    <IconButton
                                      bgColor={"white"}
                                      height={{ base: "32px", md: "40px" }}
                                      width={{ base: "32px", md: "40px" }}
                                      borderRadius="10px"
                                      aria-label="send"
                                      icon={
                                        <svg
                                          width="40"
                                          height="40"
                                          viewBox="0 0 40 40"
                                          fill="none"
                                          xmlns="http://www.w3.org/2000/svg"
                                        >
                                          <rect
                                            width="40"
                                            height="40"
                                            rx="20"
                                            fill="#3646B3"
                                          />
                                          <path
                                            fill-rule="evenodd"
                                            clip-rule="evenodd"
                                            d="M9.72069 18.7846L25.2645 11.1208C26.0776 10.7199 27 11.3658 27 12.3361V16.3242C27 17.1673 26.4516 17.893 25.6905 18.0566L20.0017 19.2808C19.2766 19.4366 19.2766 20.5633 20.0017 20.7194L25.6905 21.9435C26.4516 22.1072 27 22.8327 27 23.676L27 27.6638C27 28.6341 26.0776 29.2802 25.2645 28.8791L9.72069 21.2155C8.75977 20.7416 8.75977 19.2583 9.72069 18.7846Z"
                                            fill="white"
                                          />
                                        </svg>
                                      }
                                      onClick={(e) => handleAiResponse()}
                                    />
                                  </Tooltip>
                                )
                              ) : chatHistory?.length > 0 ? (
                                <Button
                                  bgColor={"#F9C96D"}
                                  color={"#3646B3"}
                                  borderRadius={"50%"}
                                  fontSize={"12px"}
                                  fontFamily={"iransans"}
                                  fontWeight={"600"}
                                  w={{ base: "42px", md: "46px" }}
                                  h={{ base: "42px", md: "46px" }}
                                  onClick={(e) =>
                                    router.replace(buildLoginUrl("/chat"))
                                  }
                                  p={"0"}
                                >
                                  <Box boxSize={{ base: "19px", md: "22px" }}>
                                    <LoginButtonIcon />
                                  </Box>
                                </Button>
                              ) : (
                                <Tooltip
                                  label={t("semantic_answer_tooltip")}
                                  bgColor={"#D9D9D9"}
                                  color={"#333333"}
                                  sx={{
                                    boxShadow: `
                                  0px 20px 45px 0px #00000033,
                                  0px 82px 82px 0px #0000002B,
                                  0px 184px 111px 0px #0000001A,
                                  0px 328px 131px 0px #00000008,
                                  0px 512px 143px 0px #00000000
                                `,
                                  }}
                                  hasArrow
                                >
                                  <IconButton
                                    bgColor={"white"}
                                    height={{ base: "32px", md: "40px" }}
                                    width={{ base: "32px", md: "40px" }}
                                    borderRadius="10px"
                                    aria-label="send"
                                    icon={
                                      <svg
                                        width="18"
                                        height="18"
                                        viewBox="0 0 18 18"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                      >
                                        <path
                                          fill-rule="evenodd"
                                          clip-rule="evenodd"
                                          d="M0.720694 7.78459L16.2645 0.12078C17.0776 -0.28007 18 0.365831 18 1.33614V5.32419C18 6.16725 17.4516 6.89296 16.6905 7.05663L11.0017 8.28076C10.2766 8.43656 10.2766 9.56335 11.0017 9.71937L16.6905 10.9435C17.4516 11.1072 18 11.8327 18 12.676L18 16.6638C18 17.6341 17.0776 18.2802 16.2645 17.8791L0.720694 10.2155C-0.240232 9.74163 -0.240232 8.25828 0.720694 7.78459Z"
                                          fill="#081438"
                                        />
                                      </svg>
                                    }
                                    onClick={(e) => handleAiResponse()}
                                  />
                                </Tooltip>
                              )}
                            </HStack>
                          </HStack> */}
                          <HStack
                            w="100%"
                            alignItems="center"
                            gap="2"
                            minW={0}
                            minHeight={`${TEXTAREA_MIN_HEIGHT}px`}
                            dir={locale === "en" ? "ltr" : "rtl"}
                          >
                            {/* ========================================= */}
                            {/* LEFT: MICROPHONE / RECORDING              */}
                            {/* ========================================= */}

                            <Box
                              flex={
                                isRecording || isAudioProcessing
                                  ? "1"
                                  : "0 0 auto"
                              }
                              minW={0}
                              display="flex"
                              alignItems="center"
                            >
                              <VoiceRecorder
                                ref={voiceRecorderRef}
                                isProcessing={isAudioProcessing}
                                disabled={isStreaming}
                                onRecorded={handleVoiceRecorded}
                                onRecordingChange={setIsRecording}
                                onProcessingStart={() => {
                                  setIsAudioProcessing(true);
                                }}
                                onCancel={() => {
                                  setIsRecording(false);
                                  setIsAudioProcessing(false);
                                }}
                                onError={(error) => {
                                  console.error("Voice recorder error:", error);

                                  setIsRecording(false);
                                  setIsAudioProcessing(false);
                                }}
                              />
                            </Box>

                            {/* ========================================= */}
                            {/* NEW CHAT BUTTON                           */}
                            {/* ========================================= */}

                            {/* {!isRecording && (
                              <IconButton
                                fontSize="30px"
                                icon={<IoAddCircleOutline />}
                                color="#3646B3"
                                borderRadius="50%"
                                isDisabled={
                                  !isUserLogin && chatHistory?.length > 0
                                }
                                display={{ base: "inline-flex", md: "none" }}
                                onClick={() => setChatHistory([])}
                              />
                            )} */}

                            {/* ========================================= */}
                            {/* TEXTAREA                                  */}
                            {/* ========================================= */}

                            {!isRecording && !isAudioProcessing && (
                              <Textarea
                                resize="none"
                                id="search_box"
                                rows={1}
                                lineHeight={{
                                  base: "24px",
                                  md: "28px",
                                }}
                                py="0"
                                borderRadius={{
                                  base: "20px",
                                  md: "20px",
                                }}
                                ref={inputRef}
                                fontSize={{
                                  base: "14px",
                                  md: "20px",
                                }}
                                fontWeight="500"
                                flex="1"
                                minW={0}
                                bgColor="#FFFFFF"
                                backdropFilter="blur(9px)"
                                minHeight={`${TEXTAREA_MIN_HEIGHT}px`}
                                maxHeight={`${TEXTAREA_MAX_HEIGHT}px`}
                                overflowY="auto"
                                textIndent="0"
                                placeholder={
                                  isAudioProcessing
                                    ? t("converting_voice_to_text")
                                    : t("writing_text")
                                }
                                dir={locale === "en" ? "ltr" : "rtl"}
                                textAlign={locale === "en" ? "left" : "right"}
                                _placeholder={{
                                  color: "#000000",
                                  opacity: 0.3,
                                }}
                                color="black"
                                border="none"
                                {...register("search")}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault();

                                    if (
                                      isUserLogin ||
                                      chatHistory?.length === 0
                                    ) {
                                      handleAiResponse();
                                    } else {
                                      router.replace(buildLoginUrl("/chat"));
                                    }
                                  }
                                }}
                                _focus={{
                                  boxShadow: "none",
                                  outline: "none",
                                  borderColor: "none",
                                }}
                                zIndex={99}
                                sx={{
                                  "&::-webkit-scrollbar": {
                                    width: "3px",
                                  },

                                  "&::-webkit-scrollbar-track": {
                                    background: "#F0F1F7",
                                    borderRadius: "10px",
                                  },

                                  "&::-webkit-scrollbar-thumb": {
                                    background: "#C4C7D4",
                                    borderRadius: "10px",
                                  },

                                  "&::-webkit-scrollbar-thumb:hover": {
                                    background: "#AEB2C2",
                                  },

                                  scrollbarWidth: "thin",
                                  scrollbarColor: "#C4C7D4 #F0F1F7",
                                }}
                              />
                            )}

                            {/* ========================================= */}
                            {/* RIGHT: EXISTING SEND / STOP BUTTON        */}
                            {/* ========================================= */}

                            <HStack
                              height="100%"
                              alignItems="center"
                              justifyContent="end"
                              paddingY="5px"
                              flexShrink={0}
                            >
                              {isUserLogin ? (
                                isStreaming ? (
                                  <Tooltip
                                    label={t("stop_response")}
                                    bgColor="#D9D9D9"
                                    color="#333333"
                                    hasArrow
                                  >
                                    <IconButton
                                      aria-label={t("stop_response")}
                                      borderRadius="50%"
                                      bg="#3646B3"
                                      height={{ base: "32px", md: "40px" }}
                                      width={{ base: "32px", md: "40px" }}
                                      _hover={{
                                        bg: "#3646B3",
                                        opacity: 0.9,
                                      }}
                                      _active={{
                                        bg: "#3646B3",
                                      }}
                                      icon={
                                        <svg
                                          width="24"
                                          height="24"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                          xmlns="http://www.w3.org/2000/svg"
                                        >
                                          <rect
                                            x="7"
                                            y="7"
                                            width="10"
                                            height="10"
                                            rx="1.5"
                                            fill="#FFFFFF"
                                          />
                                        </svg>
                                      }
                                      onClick={() => handleStopResponse()}
                                    />
                                  </Tooltip>
                                ) : (
                                  <Tooltip
                                    label={t("semantic_answer_tooltip")}
                                    bgColor="#D9D9D9"
                                    color="#333333"
                                    hasArrow
                                  >
                                    <IconButton
                                      bgColor="white"
                                      height={{ base: "32px", md: "40px" }}
                                      width={{ base: "32px", md: "40px" }}
                                      borderRadius="10px"
                                      aria-label="send"
                                      isDisabled={isAudioProcessing}
                                      icon={
                                        <svg
                                          width="40"
                                          height="40"
                                          viewBox="0 0 40 40"
                                          fill="none"
                                          xmlns="http://www.w3.org/2000/svg"
                                          style={{
                                            transform:
                                              locale === "en"
                                                ? "scaleX(-1)"
                                                : "none",
                                          }}
                                        >
                                          <rect
                                            width="40"
                                            height="40"
                                            rx="20"
                                            fill="#3646B3"
                                          />
                                          <path
                                            fillRule="evenodd"
                                            clipRule="evenodd"
                                            d="M9.72069 18.7846L25.2645 11.1208C26.0776 10.7199 27 11.3658 27 12.3361V16.3242C27 17.1673 26.4516 17.893 25.6905 18.0566L20.0017 19.2808C19.2766 19.4366 19.2766 20.5633 20.0017 20.7194L25.6905 21.9435C26.4516 22.1072 27 22.8327 27 23.676L27 27.6638C27 28.6341 26.0776 29.2802 25.2645 28.8791L9.72069 21.2155C8.75977 20.7416 8.75977 19.2583 9.72069 18.7846Z"
                                            fill="white"
                                          />
                                        </svg>
                                      }
                                      onClick={handleComposerSend}
                                    />
                                  </Tooltip>
                                )
                              ) : chatHistory?.length > 0 ? (
                                <Button
                                  bgColor="#F9C96D"
                                  color="#3646B3"
                                  borderRadius="50%"
                                  fontSize="12px"
                                  fontFamily="iransans"
                                  fontWeight="600"
                                  w={{ base: "42px", md: "46px" }}
                                  h={{ base: "42px", md: "46px" }}
                                  onClick={() =>
                                    router.replace(buildLoginUrl("/chat"))
                                  }
                                  p="0"
                                >
                                  <Box
                                    boxSize={{
                                      base: "19px",
                                      md: "22px",
                                    }}
                                  >
                                    <LoginButtonIcon />
                                  </Box>
                                </Button>
                              ) : (
                                <Tooltip
                                  label={t("semantic_answer_tooltip")}
                                  bgColor="#D9D9D9"
                                  color="#333333"
                                  hasArrow
                                >
                                  <IconButton
                                    bgColor="white"
                                    height={{ base: "32px", md: "45px" }}
                                    width={{ base: "32px", md: "45px" }}
                                    borderRadius="10px"
                                    aria-label="send"
                                    isDisabled={isAudioProcessing}
                                    icon={
                                      <svg
                                        viewBox="0 0 40 40"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                      >
                                        <rect
                                          width="40"
                                          height="40"
                                          rx="20"
                                          fill="#3646B3"
                                        />
                                        <path
                                          fill-rule="evenodd"
                                          clip-rule="evenodd"
                                          d="M9.72069 18.7846L25.2645 11.1208C26.0776 10.7199 27 11.3658 27 12.3361V16.3242C27 17.1673 26.4516 17.893 25.6905 18.0566L20.0017 19.2808C19.2766 19.4366 19.2766 20.5633 20.0017 20.7194L25.6905 21.9435C26.4516 22.1072 27 22.8327 27 23.676L27 27.6638C27 28.6341 26.0776 29.2802 25.2645 28.8791L9.72069 21.2155C8.75977 20.7416 8.75977 19.2583 9.72069 18.7846Z"
                                          fill="white"
                                        />
                                      </svg>
                                    }
                                    onClick={handleComposerSend}
                                  />
                                </Tooltip>
                              )}
                            </HStack>
                          </HStack>
                        </VStack>
                      )}
                    </VStack>
                  )}
                </Box>
                <div ref={messagesEndRef} />
              </VStack>
            )}
          </Box>
        </Grid>
      </Box>

      {menuChatId && menuPos?.mobile && (
        <Box
          ref={menuRef}
          position="fixed"
          top={`${menuPos?.top || 8}px`}
          left={`${menuPos?.left || 8}px`}
          zIndex={9999}
          width={`${MENU_WIDTH}px`}
          bg="white"
          borderRadius="15px"
          boxShadow="0px 10px 30px rgba(0,0,0,0.15)"
          p="8px"
        >
          <VStack spacing="4px" align="stretch">
            <HStack
              px="12px"
              py="10px"
              borderRadius="10px"
              cursor="pointer"
              _hover={{ bg: "#F0F0F0" }}
              spacing="10px"
              onClick={() => {
                togglePin(menuChatId);
                closeChatMenu();
              }}
            >
              {pinnedIds.includes(menuChatId) ? (
                <RiUnpinFill size="25px" color="#00000080" />
              ) : (
                <RiPushpinFill size="25px" color="#00000080" />
              )}
              <Text fontSize="14px" color="#333" fontFamily="iransans">
                {pinnedIds.includes(menuChatId) ? t("unpin") : t("pin_chat")}
              </Text>
            </HStack>

            <HStack
              px="12px"
              py="10px"
              borderRadius="10px"
              cursor="pointer"
              _hover={{ bg: "#F0F0F0" }}
              spacing="10px"
              onClick={() => {
                setRenamingId(menuChatId);
                closeChatMenu();
              }}
            >
              <svg
                width="25"
                height="25"
                viewBox="0 0 25 25"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M11.932 18.3405L18.9427 11.3298C17.9885 10.9328 16.8584 10.2804 15.7896 9.21162C14.7207 8.14265 14.0682 7.01235 13.6711 6.05811L6.66036 13.0689C6.11329 13.616 5.83971 13.8896 5.60446 14.1911C5.32694 14.547 5.08902 14.9319 4.89489 15.3393C4.73032 15.6846 4.60799 16.0516 4.36332 16.7856L3.0731 20.6563C2.95269 21.0175 3.0467 21.4157 3.31594 21.685C3.58517 21.9542 3.98341 22.0482 4.34462 21.9278L8.21529 20.6375C8.94929 20.3929 9.31631 20.2706 9.66162 20.106C10.069 19.9119 10.4539 19.674 10.8098 19.3964C11.1113 19.1612 11.385 18.8876 11.932 18.3405Z"
                  fill="black"
                  fill-opacity="0.5"
                />
                <path
                  d="M20.8878 9.38442C22.3436 7.9287 22.3436 5.56851 20.8878 4.11279C19.4321 2.65706 17.0719 2.65706 15.6162 4.11279L14.7754 4.95363C14.787 4.9884 14.7988 5.02364 14.8112 5.05935C15.1194 5.94769 15.7009 7.11222 16.7948 8.20612C17.8887 9.30003 19.0532 9.88154 19.9416 10.1897C19.9772 10.2021 20.0123 10.214 20.0469 10.2254L20.8878 9.38442Z"
                  fill="black"
                  fill-opacity="0.5"
                />
              </svg>

              <Text fontSize="14px" color="#333" fontFamily="iransans">
                {t("rename_chat")}
              </Text>
            </HStack>

            <HStack
              px="12px"
              py="10px"
              borderRadius="10px"
              cursor="pointer"
              _hover={{ bg: "#F0F0F0" }}
              spacing="10px"
              onClick={() => {
                setDeleteId(menuChatId);
                closeChatMenu();
                setConfirmOpen(true);
              }}
            >
              <svg
                width="25"
                height="25"
                viewBox="0 0 25 25"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M20.8341 6.25016C21.0996 6.25046 21.355 6.35212 21.5481 6.53438C21.7411 6.71664 21.8573 6.96574 21.8729 7.23078C21.8884 7.49583 21.8022 7.75681 21.6318 7.96041C21.4614 8.164 21.2196 8.29485 20.956 8.3262L20.8341 8.3335H20.7498L19.7925 19.7918C19.7925 20.5889 19.488 21.3559 18.9411 21.9359C18.3943 22.5158 17.6465 22.8649 16.8508 22.9116L16.6675 22.9168H8.33413C6.66955 22.9168 5.30913 21.6158 5.21747 20.0522L5.21226 19.8783L4.2508 8.3335H4.16747C3.90197 8.3332 3.6466 8.23154 3.45354 8.04928C3.26048 7.86702 3.1443 7.61792 3.12874 7.35288C3.11319 7.08783 3.19942 6.82685 3.36983 6.62325C3.54023 6.41966 3.78195 6.28881 4.04559 6.25745L4.16747 6.25016H20.8341ZM10.4175 10.4168C10.1412 10.4168 9.87625 10.5266 9.6809 10.7219C9.48555 10.9173 9.3758 11.1822 9.3758 11.4585V17.7085C9.3758 17.9848 9.48555 18.2497 9.6809 18.4451C9.87625 18.6404 10.1412 18.7502 10.4175 18.7502C10.6937 18.7502 10.9587 18.6404 11.154 18.4451C11.3494 18.2497 11.4591 17.9848 11.4591 17.7085V11.4585C11.4591 11.1822 11.3494 10.9173 11.154 10.7219C10.9587 10.5266 10.6937 10.4168 10.4175 10.4168ZM14.5841 10.4168C14.3079 10.4168 14.0429 10.5266 13.8476 10.7219C13.6522 10.9173 13.5425 11.1822 13.5425 11.4585V17.7085C13.5425 17.9848 13.6522 18.2497 13.8476 18.4451C14.0429 18.6404 14.3079 18.7502 14.5841 18.7502C14.8604 18.7502 15.1254 18.6404 15.3207 18.4451C15.5161 18.2497 15.6258 17.9848 15.6258 17.7085V11.4585C15.6258 11.1822 15.5161 10.9173 15.3207 10.7219C15.1254 10.5266 14.8604 10.4168 14.5841 10.4168ZM14.5841 2.0835C15.1367 2.0835 15.6666 2.30299 16.0573 2.69369C16.448 3.08439 16.6675 3.6143 16.6675 4.16683C16.6672 4.43233 16.5655 4.6877 16.3832 4.88076C16.201 5.07381 15.9519 5.18999 15.6868 5.20555C15.4218 5.22111 15.1608 5.13488 14.9572 4.96447C14.7536 4.79406 14.6228 4.55235 14.5914 4.2887L14.5841 4.16683H10.4175L10.4102 4.2887C10.3788 4.55235 10.248 4.79406 10.0444 4.96447C9.84078 5.13488 9.5798 5.22111 9.31475 5.20555C9.04971 5.18999 8.80061 5.07381 8.61835 4.88076C8.43609 4.6877 8.33443 4.43233 8.33413 4.16683C8.33397 3.64123 8.53247 3.13499 8.88986 2.74959C9.24724 2.36419 9.7371 2.12812 10.2612 2.0887L10.4175 2.0835H14.5841Z"
                  fill="#AF0101"
                />
              </svg>
              <Text fontSize="14px" color="#E53E3E" fontFamily="iransans">
                {t("delete_chat")}
              </Text>
            </HStack>
          </VStack>
        </Box>
      )}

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
                >
                  {t("confirm")}
                </Button>
              </HStack>
            </VStack>
          </ModalBody>
        </ModalContent>
      </Modal>
    </Stack>
  );
};

export default Index;
