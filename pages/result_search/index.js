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
  Link,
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
} from "@chakra-ui/react";
import "slick-carousel/slick/slick-theme.css";
import "slick-carousel/slick/slick.css";

import QuestionMCard from "@/components/home/mobile/questionMCard";
import RecordingWave from "@/components/home/recordingWave";
import { baseUrl } from "@/components/lib/api";
import { encodeMonoWav } from "@/components/lib/wav";
import { buildLoginUrl } from "@/components/lib/redirect";
import LoadingDots from "@/components/loadingDots";
import Pagination from "@/components/pagination";
import QuestionCard from "@/components/questionLineCard";
import { ToastContent } from "@/components/toast";
import TextSlider from "@/components/textSlider";
import axios from "axios";
import Recorder from "recorder-js";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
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
} from "react-icons/io5";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import DontLogin from "@/components/dontLogin";
import useSWRInfinite from "swr/infinite";
import { GoHistory } from "react-icons/go";
import { HiOutlineLogin } from "react-icons/hi";
import { stubTrue } from "lodash";
import { useChat } from "@/context/ChatContext";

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
  return axios.post(baseUrl + url, arg);
};

const postRequest1 = (url, { arg: { id, ...data } }) => {
  return axios.post(baseUrl + url + `${id}/like`, data);
};

const sendAudio = async (url, { arg }) => {
  const formData = new FormData();
  formData.append("file", arg, "voice.wav");

  const res = await fetch(baseUrl + url, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) throw new Error("Failed to upload audio");
  return res.json();
};

const ThinkingStepper = ({
  thinking,
  thinkingDone,
  isStreaming,
  isOpen,
  onToggle,
}) => {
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
            {thinkingDone ? "فرآیند فکر کردن" : "درحال فکر کردن ..."}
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
                        درحال پردازش ...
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

  const [openThinking, setOpenThinking] = useState({});

  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const abortControllerRef = useRef(null);

  const inputRef = useRef(null);
  const [isRecording, setIsRecording] = useState(false);
  const audioContextRef = useRef(null);
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const currentSize = useBreakpointValue({ base: "base", md: "md", lg: "lg" });
  // const [historyType, setHistoryType] = useState(false);

  const [isResultsOpen, setIsResultsOpen] = useState(false);
  const resultsRef = useRef(null);

  const { historyType, setHistoryType } = useChat();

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

  const { trigger: triggerLike, isLoading: isLoadingLike } = useSWRMutation(
    isUserLogin && `user/chat/`,
    postRequest1,
  );

  const { data: dataHistory, isLoading: isLoadingHistory } = useSWR(
    isUserLogin && `user/chat/session`,
  );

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
  const { trigger: triggerSession } = useSWRMutation(
    `user/chat/session`,
    postRequest,
    {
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
          content: filters?.search,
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
            `https://api.t.parsaqa.com/api/user/chat/${sessionId}?project_name=parsaqa`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`,
              },
              signal: controller.signal,
              body: JSON.stringify({
                content: filters?.search,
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

                  setConditionStream("thinking");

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
                    content: "خطایی در دریافت پاسخ رخ داد.",
                    thinkingDone: true,
                  }
                : msg,
            ),
          );
        }
      },
    },
  );

  const handleSubmit = async (type = "") => {
    const content = (filters?.search || "").trim();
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
      content: filters?.search,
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
        `https://api.t.parsaqa.com/api/user/chat/${chatSession}?project_name=parsaqa${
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
            content: filters?.search,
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

              setConditionStream("thinking");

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
              setConditionStream(parsed.state);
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

  const publicChat = async () => {
    console.log("this is public chat");
    const content = (filters?.search || "").trim();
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
      content: filters?.search,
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
        `https://api.t.parsaqa.com/api/user/chat/anonymous?project_name=parsaqa`,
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
                content: filters?.search,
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

              setConditionStream("در حال فکر کردن");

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
                content: "خطایی در دریافت پاسخ رخ داد.",
                thinkingDone: true,
              }
            : msg,
        ),
      );
    }
  };

  const userInitiatedSendRef = useRef(false);
  const initialChatRef = useRef("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    initialChatRef.current = params.get("chat") || "";
  }, []);

  useEffect(() => {
    const userInitiated = userInitiatedSendRef.current;
    userInitiatedSendRef.current = false;

    if (filters?.type !== "ai") return;
    if (!(filters?.search || "").trim()) return;
    if (
      !userInitiated &&
      !!localStorage.getItem("token") &&
      initialChatRef.current
    )
      return;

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

  const handleAiResponse = () => {
    if (isStreaming) return;
    const value = (watch("search") || "").trim();
    if (!value) return;
    userInitiatedSendRef.current = true;
    forceScrollRef.current = true;
    handleClickAiSearch(1, value);
    reset();
  };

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

  const { trigger: uploadAudio, isMutating: isAudioUploading } = useSWRMutation(
    "user/asr",
    sendAudio,
    {
      onSuccess: (data) => {
        setValue("search", data?.data?.text);
      },
    },
  );

  const handleMicClick = async () => {
    if (isRecording) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioContext = new (
        window.AudioContext || window.webkitAudioContext
      )();
      const recorder = new Recorder(audioContext);

      await recorder.init(stream);
      recorder.start();

      audioContextRef.current = audioContext;
      streamRef.current = stream;
      recorderRef.current = recorder;

      setIsRecording(true);
    } catch (error) {
      console.error("Microphone access denied:", error);
    }
  };

  const handleStopRecording = async () => {
    if (!recorderRef.current || !isRecording) return;

    try {
      const { blob } = await recorderRef.current.stop();

      streamRef.current.getTracks().forEach((track) => track.stop());
      setIsRecording(false);

      const audioContext = audioContextRef.current;
      const arrayBuffer = await blob.arrayBuffer();
      const decodedBuffer = await audioContext.decodeAudioData(arrayBuffer);

      const monoBuffer = audioContext.createBuffer(
        1,
        decodedBuffer.length,
        decodedBuffer.sampleRate,
      );
      monoBuffer.copyToChannel(decodedBuffer.getChannelData(0), 0);

      const monoWavBlob = encodeMonoWav(monoBuffer);

      await uploadAudio(monoWavBlob);
    } catch (err) {
      console.error("Upload failed:", err);
    }
  };

  useEffect(() => {
    if (chatType == 1) {
      setContinueQuestion(false);
    } else {
      setContinueQuestion(true);
    }
  }, [chatType]);

  const forceScrollRef = useRef(false);
  const isUserScrolledUpRef = useRef(false);

  const handleChatScroll = () => {
    const container = chatContainerRef.current;
    if (!container) return;
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    isUserScrolledUpRef.current = distanceFromBottom > 80;
  };

  useEffect(() => {
    const container = chatContainerRef.current;
    if (!container) return;

    if (forceScrollRef.current) {
      forceScrollRef.current = false;
      isUserScrolledUpRef.current = false;
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
      return;
    }

    // User manually scrolled up: let them read, don't pull back down.
    if (isUserScrolledUpRef.current) return;

    container.scrollTo({
      top: container.scrollHeight,
      behavior: "auto",
    });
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
            message="کپی شد!"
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
                      padding={"5px 8px 5px 8px"}
                      overflowY={"auto"}
                    >
                      {dataHistory?.data?.chat_sessions?.map((item) => (
                        <Tooltip label={item?.title}>
                          <Box
                            as={Stack}
                            w={{ base: "100%", md: "140px" }}
                            minH="60px"
                            position="relative" // important for child positioning
                            _hover={{ bgColor: "#FFFFFF" }}
                            bgColor={
                              chatSelected == item?.id ? "#FFFFFF" : "none"
                            }
                            borderRadius="30px"
                            boxShadow={
                              chatSelected == item?.id
                                ? "0px 23.87px 21.93px 0px #0000001A"
                                : "none"
                            }
                            alignItems="start"
                            justifyContent="center"
                            cursor="pointer"
                            overflow="hidden" // prevents icon overflow animation
                            transition="all 0.3s ease"
                            role="group" // ✅ enables hover state for child elements
                            onClick={(e) => {
                              setChatSelected(item?.id);
                              setChatSession(item?.id);
                            }}
                            p={"15px"}
                          >
                            <HStack
                              spacing="8px"
                              justify="center"
                              align="center"
                              transition="all 0.3s ease"
                              _groupHover={{
                                transform: "translateX(-8px)",
                              }} // 👈 text moves left on hover
                            >
                              <Text
                                textAlign="center"
                                color="#000000"
                                fontSize="18px"
                                transition="all 0.3s ease"
                              >
                                {item?.title
                                  ? `${item?.title?.slice(
                                      0,
                                      showHistory ? 10 : 1060,
                                    )}`
                                  : "بدون نام"}
                              </Text>
                            </HStack>

                            {/* 👇 Hidden Icon that appears on hover */}
                            <Box
                              position="absolute"
                              right="10px"
                              opacity="0"
                              transform="translateX(10px)"
                              transition="all 0.3s ease"
                              _groupHover={{
                                opacity: 1,
                                transform: "translateX(0)",
                              }}
                            >
                              <IoEllipsisHorizontalSharp
                                color="#3646B3"
                                size="20px"
                              />
                            </Box>
                          </Box>
                        </Tooltip>
                      ))}
                    </VStack>
                  ) : (
                    <VStack
                      as={GridItem}
                      colSpan={{
                        base: 1,
                        md: showHistory ? 4 : 5,
                      }}
                      justifyContent={"start"}
                      minW={0}
                    >
                      <Box
                        w={"100%"}
                        ref={chatContainerRef}
                        id="chat-container"
                        overflowY="auto"
                        overflowX="hidden"
                        onScroll={handleChatScroll}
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
                        height={{
                          base: isChatLanding
                            ? "calc(100vh - 260px)"
                            : "calc(100vh - 280px)",
                          md: "calc(100vh - 366px)",
                        }}
                      >
                        <Box dir="rtl">
                          {chatHistory?.length == 0 && (
                            <Center
                              h={{
                                base: "calc(100vh - 320px)",
                                md: "calc(100vh - 366px)",
                              }}
                              as={VStack}
                            >
                              <Image
                                src="/noquestion-2.png"
                                w={size == "base" ? "150px" : "250px"}
                              />
                              <Text
                                fontFamily={"morabba"}
                                fontSize={size == "base" ? "25px" : "37.35px"}
                                fontWeight={"800"}
                                color={"#00000080"}
                              >
                                از{" "}
                                <Box as="span" color={"#3646B3"}>
                                  پارسا
                                </Box>{" "}
                                بپرس!
                              </Text>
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
                                  border={".3px"}
                                  bgColor={
                                    chat.role === 2 ? "#DFE3FF" : "transparent"
                                  }
                                  mx={size == "base" ? "5px" : "15px"}
                                  py={"12px"}
                                  borderRadius={"30px"}
                                  borderBottomRightRadius={
                                    chat.role === 2 ? "0px" : "20px"
                                  }
                                  w={"auto"}
                                  maxW={
                                    chat.role === 2 ? "fit-content" : "100%"
                                  }
                                  mb={"0px"}
                                  justifyContent={"start"}
                                  textAlign={"justify"}
                                >
                                  {/* ================================= */}
                                  {/* USER MESSAGE */}
                                  {/* ================================= */}
                                  {chat.role === 2 ? (
                                    <Text
                                      fontSize={"13px"}
                                      fontWeight={"400"}
                                      whiteSpace="pre-wrap"
                                      color="#000000"
                                      paddingX={"10px"}
                                    >
                                      {chat.content}
                                    </Text>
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
                                            remarkPlugins={[remarkBreaks]}
                                            components={{
                                              h1: (props) => (
                                                <Heading
                                                  as="h2"
                                                  size="lg"
                                                  my={2}
                                                  {...props}
                                                  lineHeight={{ base: "25px" }}
                                                />
                                              ),

                                              h2: (props) => (
                                                <Heading
                                                  as="h3"
                                                  size="md"
                                                  my={2}
                                                  {...props}
                                                  lineHeight={{ base: "25px" }}
                                                />
                                              ),

                                              h3: (props) => (
                                                <Heading
                                                  as="h4"
                                                  size="sm"
                                                  my={2}
                                                  {...props}
                                                  lineHeight={{ base: "25px" }}
                                                />
                                              ),

                                              strong: (props) => (
                                                <Text
                                                  as="strong"
                                                  fontSize="17px"
                                                  fontWeight="700"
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
                                                  lineHeight={"180%"}
                                                  my={1}
                                                  {...props}
                                                />
                                              ),

                                              a: ({ href, children }) => (
                                                <Link
                                                  href={href}
                                                  color="blue.500"
                                                  isExternal
                                                  _hover={{
                                                    textDecoration: "underline",
                                                    color: "blue.600",
                                                  }}
                                                >
                                                  {children}
                                                </Link>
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
                                                  lineHeight="180%"
                                                  my="4px"
                                                  css={{
                                                    overflowWrap: "anywhere",
                                                    wordBreak: "break-word",
                                                  }}
                                                  {...props}
                                                />
                                              ),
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
                                              conditionStream={conditionStream}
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
                          mb={{ base: "0px", md: "16px" }}
                          gap={0}
                          alignItems={"center"}
                          position="relative"
                          borderRadius={{ base: "25px", md: "30px" }}
                          p={{ base: "5px", md: "10px" }}
                          bgColor={"#FFFFFF"}
                          minHeight={{ base: "111px", md: "163px" }}
                          height="auto"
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
                          // boxShadow={"md"}
                          sx={{
                            backdropFilter: "blur(23.3px)",
                            WebkitBackdropFilter: "blur(23.3px)",
                            overflow: "hidden",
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
                          <Textarea
                            resize={"none"}
                            id="search_box"
                            borderRadius={{ base: "20px", md: "20px" }}
                            ref={inputRef}
                            fontSize={{ base: "14px", md: "20px" }}
                            fontWeight={"500"}
                            width="100%"
                            bgColor="#FFFFFF"
                            backdropFilter="blur(9px)"
                            minHeight={{ base: "57px", md: "89px" }}
                            textIndent="5px"
                            placeholder={
                              isRecording ? t("listening") : t("writing_text")
                            }
                            _placeholder={{
                              color: "#000000",
                              opacity: 0.3,
                            }}
                            color="black"
                            border="none" // removes the border completely
                            {...register("search")}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                if (isUserLogin || chatHistory?.length === 0) {
                                  handleAiResponse();
                                } else {
                                  router.replace(buildLoginUrl("/chat"));
                                }
                              }
                            }}
                            zIndex={99}
                          />
                          <HStack
                            w={"100%"}
                            justifyContent={"space-between"}
                            alignItems={"center"}
                            mt={{ base: "3px", md: "8px" }}
                            mb={{ base: "0", md: "-3px" }}
                          >
                            <Flex align="center" gap="2">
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

                            <HStack
                              height={"100%"}
                              alignItems={"center"}
                              justifyContent={"end"}
                              paddingY={"5px"}
                            >
                              {isUserLogin ? (
                                isStreaming ? (
                                  <Tooltip
                                    label="توقف پاسخ"
                                    bgColor={"#D9D9D9"}
                                    color={"#333333"}
                                    hasArrow
                                  >
                                    <IconButton
                                      aria-label="توقف پاسخ"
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
                                    label="پاسخ معنایی با استفاده از هوش مصنوعی"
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
                                )
                              ) : chatHistory?.length > 0 ? (
                                <Button
                                  bgColor={"#F9C96D"}
                                  color={"#3646B3"}
                                  borderRadius={{ base: "15px", md: "15px" }}
                                  fontSize={"12px"}
                                  fontFamily={"iransans"}
                                  fontWeight={"600"}
                                  w={{ base: "109px", md: "126px" }}
                                  h={{ base: "33px", md: "40px" }}
                                  onClick={(e) =>
                                    router.replace(buildLoginUrl("/chat"))
                                  }
                                >
                                  {t("log_in_account")}
                                </Button>
                              ) : (
                                <Tooltip
                                  label="پاسخ معنایی با استفاده از هوش مصنوعی"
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
    </Stack>
  );
};

export default Index;
