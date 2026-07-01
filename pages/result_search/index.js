import {
  Box,
  Button,
  Flex,
  Grid,
  GridItem,
  Heading,
  HStack,
  Icon,
  IconButton,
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
  useToast,
  VStack,
} from "@chakra-ui/react";
import "slick-carousel/slick/slick-theme.css";
import "slick-carousel/slick/slick.css";

import QuestionMCard from "@/components/home/mobile/questionMCard";
import { baseUrl } from "@/components/lib/api";
import LoadingDots from "@/components/loadingDots";
import Pagination from "@/components/pagination";
import QuestionCard from "@/components/questionCars";
import TextSlider from "@/components/textSlider";
import axios from "axios";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  IoIosList,
  IoMdCheckmarkCircleOutline,
  IoMdClose,
} from "react-icons/io";
import {
  IoClose,
  IoEllipsisHorizontalSharp,
  IoMenuOutline,
  IoOptionsOutline,
  IoSearch,
  IoSend,
} from "react-icons/io5";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import DontLogin from "@/components/dontLogin";
import useSWRInfinite from "swr/infinite";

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

const tags = [
  "جامعه اسلامی",
  "قرآن",
  "جمهوری اسلامی",
  "احادیث معتبر",
  "روایات",
  "جامعه اسلامی",
];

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
  const [chatSession, setChatSession] = useState("");
  const [botStream, setBotStream] = useState("");
  const [aiMessage, setAiMessage] = useState("");
  const [filter, setFilter] = useState(false);
  const [conditionStream, setConditionStream] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [continueQuestion, setContinueQuestion] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [chatDone, setChatDone] = useState(false);
  const [input, setInput] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [chatSelected, setChatSelected] = useState("");
  const [metaData, setMetaData] = useState("");

  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  const inputRef = useRef(null);
  const [isRecording, setIsRecording] = useState(false);
  const currentSize = useBreakpointValue({ base: "base", md: "md", lg: "lg" });

  const { register, setValue, watch, reset } = useForm();

  const [searchActive, setSearchActive] = useState(false);

  const sourceParams =
    filters?.source?.length > 0
      ? filters.source
          .map((src) => `&source_list=${encodeURIComponent(src)}`)
          .join("")
      : "";

  // const {
  //   data: dataQuestionSearch1,
  //   error: errorQuestionSearch,
  //   isLoading: isLoadingQuestionSearch1,
  // } = useSWR(
  //   `user/question/search?page=${page}` +
  //     `&type=${
  //       filters?.search_type == "semantic_search" ? "semantic" : "lexical"
  //     }&query=${filters?.search || ""}` +
  //     `&lang=${locale}` +
  //     `${filters?.order_by ? `&order_by=${filters.order_by}` : ""}` +
  //     `&model_name=${filters?.model || ""}` +
  //     `${sourceParams}`,
  //   fetcherWithTiming,
  // );

  const getKey = (pageIndex, previousPageData) => {
    // stop if no more data
    if (previousPageData && !previousPageData?.data?.length) return null;

    return (
      `user/question/search?page=${pageIndex + 1}` +
      `&type=${
        filters?.search_type == "semantic_search" ? "semantic" : "lexical"
      }&query=${filters?.search || ""}` +
      `&lang=${locale}` +
      `${filters?.order_by ? `&order_by=${filters.order_by}` : ""}` +
      `&model_name=${filters?.model || ""}` +
      `${sourceParams}`
    );
  };

  const {
    data: dataQuestionSearch,
    size: sizeQuestion,
    setSize,
    error,
    isLoading: isLoadingQuestionSearch,
    isValidating,
  } = useSWRInfinite(getKey, null, { keepPreviousData: true });

  const questions = dataQuestionSearch
    ? dataQuestionSearch?.flatMap((page) => page?.data?.result)
    : [];

  const offset = 20;
  const items = dataQuestionSearch?.data?.data ?? [];
  const count = items.length;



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
      onSuccess: (data) => {
        setChatHistory(data?.data?.chats?.reverse());
      },
    },
  );

  const { trigger: triggerSession } = useSWRMutation(
    isUserLogin && `user/chat/session`,
    postRequest,
    {
      onSuccess: async (data) => {
        setChatSession(data?.data?.data?.id);
        setIsStreaming(true);
        setChatHistory([]);
        setChatDone(false);
        const userId = Date.now();

        const newUserMsg = {
          id: userId,
          role: 2, // user
          content: filters?.search,
          level: (chatHistory?.length ?? 0) + 1, // increment level
        };

        setChatHistory((prev) => {
          const base = Array.isArray(prev) ? prev : [];
          return [...base, newUserMsg];
        });

        const streamId = userId + 1;
        let botMessage = "";
        setChatHistory((prev) => [
          ...(Array.isArray(prev) ? prev : []),
          {
            id: streamId,
            role: 3,
            content: "",
            level: (chatHistory?.length ?? 0) + 2,
            is_like: "null",
          },
        ]);

        setBotStream("");
        setAiMessage("");

        setInput("");

        const res = await fetch(
          `https://dev.parsa.api.t.etratnet.ir/api/user/chat/${data?.data?.data?.id}?project_name=parsaqa`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
            body: JSON.stringify({
              content: filters?.search,
              ...(metaData ? { metadata: metaData } : {}),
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

        while (!done) {
          const { value, done: doneReading } = await reader.read();
          done = !!doneReading;
          if (value) buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? "";

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line.startsWith("data:")) continue;

            const jsonStr = line.replace(/^data:\s*/, "");
            if (jsonStr === "[DONE]") {
              done = true;
              break;
            }

            try {
              const parsed = JSON.parse(jsonStr);
              if (parsed.error) {
                console.error("Stream error:", parsed.error);
                done = true;
                break;
              }

              if (!parsed?.chunk) {
                setConditionStream(parsed?.state);
              }

              if (parsed.chunk) {
                setConditionStream("");
                setIsStreaming(false);
                botMessage += parsed.chunk;

                setChatHistory((prev) =>
                  prev.map((msg) =>
                    msg.id === streamId ? { ...msg, content: botMessage } : msg,
                  ),
                );

                setAiMessage(botMessage);
              }

              if (parsed?.state == "is_metadata") {
                setMetaData(parsed.metadata);
              }

              if (parsed.done) {
                setChatHistory((prev) =>
                  prev.map((msg) =>
                    msg.id === streamId ? { ...msg, is_like: "null" } : msg,
                  ),
                );
                setChatDone(true);
                done = true;
                break;
              }
            } catch (err) {
              console.error("Could not parse stream JSON:", jsonStr, err);
            }
          }
        }

        // clear botStream state if you don’t need it
        setBotStream("");
      },
    },
  );

  const handleSubmit = async (type = "") => {
    setInput("");
    setIsStreaming(true);
    setChatDone(false);
    const userId = Date.now();

    const newUserMsg = {
      id: userId,
      role: 2, // user
      content: filters?.search,
      level: (chatHistory?.length ?? 0) + 1, // increment level
    };

    // add user message
    setChatHistory((prev) => {
      const base = Array.isArray(prev) ? prev : [];
      return [...base, newUserMsg];
    });

    // add placeholder assistant message
    const streamId = userId + 1;
    let botMessage = "";
    setChatHistory((prev) => [
      ...(Array.isArray(prev) ? prev : []),
      {
        id: streamId,
        role: 3,
        content: "",
        level: (chatHistory?.length ?? 0) + 2,
        is_like: "null",
      },
    ]);

    // reset stream state
    setBotStream("");

    // make request
    const res = await fetch(
      `https://dev.parsa.api.t.etratnet.ir/api/user/chat/${chatSession}?project_name=parsaqa${
        type == "deep" ? `&always_search=false&deeper_search=true` : ""
      }`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          content: filters?.search,
          ...(metaData ? { metadata: metaData } : {}),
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

    while (!done) {
      const { value, done: doneReading } = await reader.read();
      done = !!doneReading;
      if (value) buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith("data:")) continue;

        const jsonStr = line.replace(/^data:\s*/, "");
        if (jsonStr === "[DONE]") {
          done = true;
          break;
        }

        try {
          const parsed = JSON.parse(jsonStr);

          if (parsed.error) {
            console.error("Stream error:", parsed.error);
            done = true;
            break;
          }

          if (!parsed?.chunk) {
            setConditionStream(parsed?.state);
          }

          if (parsed.chunk) {
            setConditionStream("");
            setIsStreaming(false);
            botMessage += parsed.chunk;
            console.log(parsed);
            // update assistant message in history
            setChatHistory((prev) =>
              prev.map((msg) =>
                msg.id === streamId ? { ...msg, content: botMessage } : msg,
              ),
            );
          }

          if (parsed?.state == "is_metadata") {
            setMetaData(parsed.metadata);
          }

          if (parsed.done) {
            setChatDone(true);
            done = true;
            break;
          }
        } catch (err) {
          console.error("Could not parse stream JSON:", jsonStr, err);
        }
      }
    }

    // clear botStream state if you don’t need it
    setBotStream("");
  };

  const publicChat = async () => {
    let botMessage = "";
    setIsStreaming(true);
    setBotStream("");
    setAiMessage("");
    setChatDone(false);
    setChatHistory([]);

    const userId = Date.now();

    const newUserMsg = {
      id: userId,
      role: 2, // user
      content: filters?.search,
      level: (chatHistory?.length ?? 0) + 1, // increment level
    };

    setChatHistory((prev) => {
      const base = Array.isArray(prev) ? prev : [];
      return [...base, newUserMsg];
    });

    // add placeholder assistant message
    const streamId = userId + 1;
    setChatHistory((prev) => [
      ...(Array.isArray(prev) ? prev : []),
      {
        id: streamId,
        role: 3,
        content: "",
        level: (chatHistory?.length ?? 0) + 2,
        is_like: "null",
      },
    ]);

    const res = await fetch(
      `https://dev.parsa.api.t.etratnet.ir/api/user/chat/anonymous?project_name=parsaqa`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          messages: [{ content: filters?.search, role: "user" }],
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

    while (!done) {
      const { value, done: doneReading } = await reader.read();
      done = !!doneReading;
      if (value) buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith("data:")) continue;

        const jsonStr = line.replace(/^data:\s*/, "");
        if (jsonStr === "[DONE]") {
          done = true;
          break;
        }

        try {
          const parsed = JSON.parse(jsonStr);
          if (parsed.error) {
            console.error("Stream error:", parsed.error);
            done = true;
            break;
          }

          if (!parsed?.chunk) {
            setConditionStream(parsed?.state);
          }

          if (parsed.chunk) {
            setConditionStream("");
            setIsStreaming(false);
            botMessage += parsed.chunk;
            setChatHistory((prev) =>
              prev.map((msg) =>
                msg.id === streamId ? { ...msg, content: botMessage } : msg,
              ),
            );
            setAiMessage(botMessage);
          }

          if (parsed.done) {
            setChatHistory((prev) =>
              prev.map((msg) =>
                msg.id === streamId ? { ...msg, is_like: "null" } : msg,
              ),
            );
            setChatDone(true);
            done = true;
            break;
          }
        } catch (err) {
          console.error("Could not parse stream JSON:", jsonStr, err);
        }
      }
    }

    // clear botStream state if you don’t need it
    setBotStream("");
  };

  useEffect(() => {
    setPage(1);
  }, [filters?.search]);

  useEffect(() => {
    if (filters?.type == "ai") {
      console.log(isUserLogin, chatType);
      setAiMessage("");
      if (isUserLogin) {
        if (chatType == 1) {
          triggerSession();
        } else {
          handleSubmit();
        }
      } else {
        publicChat();
      }
    }
  }, [filters?.search]);

  const handleSubmitDeep = () => {
    handleSubmit("deep");
  };

  const handleAiResponse = () => {
    handleClickAiSearch(2, watch("search"));
    reset();
  };

  useEffect(() => {
    if (chatType == 1) {
      setContinueQuestion(false);
    } else {
      setContinueQuestion(true);
    }
  }, [chatType]);

  useEffect(() => {
    const container = chatContainerRef.current;
    if (!container) return;

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;

    // Only scroll if user is near the bottom (e.g., within 150px)
    if (distanceFromBottom < 150) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [chatHistory, isStreaming]);

  const handleLikeChat = (like, id) => {
    if (!isUserLogin) {
      router.push("/login");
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
        position: "bottom-left",
        render: () => (
          <Box color="white" p={3} bg="blue.500">
            کپی شد!
          </Box>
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
        py={"20px"}
        mt={{ base: "60px", md: "30px" }}
      >
        <Grid
          templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(1, 1fr)" }}
          templateAreas={{
            base: `"main" "right" "left" "slider"`,
          }}
          gap={"20px"}
          w={"100%"}
        >
          <Box
            p={{ base: 0, md: "6" }}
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
            pr={{ base: 0, md: "21px" }}
          >
            {filters?.type == "ai" && (
              <VStack
                mb={{ base: "20px", md: "0px" }}
                alignItems={"start"}
                w={"100%"}
              >
                {/* <Text fontSize={{ base: "11px", md: "16px" }} color={"#C2C2C2"}>
                  {filters?.search}
                </Text> */}
                <Tabs colorScheme="green" variant="unstyled" w={"100%"}>
                  <TabList w={"100%"} as={HStack}>
                    {showHistory ? (
                      <Icon
                        cursor={"pointer"}
                        fontSize={"25px"}
                        as={IoClose}
                        onClick={(e) => setShowHistory(false)}
                        ml={"20px"}
                        color={"#3646B3"}
                      />
                    ) : (
                      isUserLogin && (
                        <Icon
                          color={"#3646B3"}
                          cursor={"pointer"}
                          fontSize={"25px"}
                          as={IoMenuOutline}
                          onClick={(e) => setShowHistory(true)}
                          ml={"20px"}
                        />
                      )
                    )}
                    <Tab
                      _selected={{
                        color: "#3646B3", // active text color
                        borderBottom: "2px",
                        borderBottomColor: "#3646B3",
                      }}
                    >
                      <HStack w={"100%"} alignItems={"center"}>
                        <svg
                          width={size == "base" ? "14" : "21"}
                          height={size == "base" ? "14" : "22"}
                          viewBox="0 0 32 32"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M15.7422 0L17.1554 6.14379C18.1138 10.3056 21.2586 13.5519 25.2904 14.5412L31.2422 16L25.2904 17.4588C21.2586 18.4481 18.1138 21.6944 17.1554 25.8562L15.7422 32L14.329 25.8562C13.3706 21.6944 10.2257 18.4481 6.19398 17.4588L0.242188 16L6.19398 14.5412C10.2257 13.5519 13.3706 10.3056 14.329 6.14379L15.7422 0Z"
                            fill="#3646B3"
                          />
                        </svg>
                        <Text
                          fontSize={{ base: "14px", md: "22px" }}
                          color={"#3646B3"}
                          fontWeight={"700"}
                          width={"max-content"}
                        >
                          {t("smart_summary_answer")}
                        </Text>
                      </HStack>
                    </Tab>
                    <HStack w={"100%"} alignItems={"center"} color={"#B8B8B8"}>
                      <IoIosList
                        fontSize={{ base: "12px", md: "25px" }}
                        size={"25px"}
                      />
                      <Text
                        fontSize={{ base: "14px", md: "22px" }}
                        fontWeight={"700"}
                        onClick={() => {
                          const el = document.querySelector(".questionlist");
                          if (el) {
                            el.scrollIntoView({ behavior: "smooth" });
                          }
                        }}
                        cursor={"pointer"}
                      >
                        {t("results_between_query_questions")}
                      </Text>
                    </HStack>
                  </TabList>

                  <TabPanels w={"100%"} px={"0px"}>
                    <TabPanel
                      w={"100%"}
                      as={Grid}
                      templateColumns={{
                        base: "repeat(4, 1fr)",
                        md: "repeat(5, 1fr)",
                      }}
                      bgColor={"#F7F7F7"}
                      borderRadius={"30px"}
                      padding={"15px"}
                      px={"0px"}
                      pb={"0px"}
                      alignItems={"start"}
                    >
                      {showHistory && (
                        <VStack
                          alignItems={"start"}
                          justifyContent={"start"}
                          h={"100%"}
                          padding={"20px"}
                        >
                          <Text
                            fontWeight={"800"}
                            fontSize={"7px"}
                            lineHeight={"178%"}
                          >
                            تاریخچه گفتگو
                          </Text>
                          {dataHistory?.data?.chat_sessions?.map((item) => (
                            <Tooltip label={item?.title}>
                              <Box
                                as={Stack}
                                w={{ base: "110px", md: "140px" }}
                                h="28px"
                                position="relative" // important for child positioning
                                sx={{
                                  backdropFilter: "blur(30.282px)",
                                  boxShadow: "0px 6.06px 11.36px 0px #0000001C",
                                }}
                                bg={
                                  chatSelected == item?.id
                                    ? "#DFE3FF"
                                    : "#FFFFFF"
                                }
                                _hover={{ bgColor: "#DFE3FF" }}
                                borderRadius="6px"
                                alignItems="center"
                                justifyContent="center"
                                cursor="pointer"
                                overflow="hidden" // prevents icon overflow animation
                                transition="all 0.3s ease"
                                role="group" // ✅ enables hover state for child elements
                                onClick={(e) => {
                                  setChatSelected(item?.id);
                                  setChatSession(item?.id);
                                }}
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
                                    color="#3646B3"
                                    fontSize="9px"
                                    transition="all 0.3s ease"
                                  >
                                    {item?.title
                                      ? `${item?.title?.slice(
                                          0,
                                          showHistory ? 10 : 20,
                                        )}...`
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
                      )}

                      <VStack
                        as={GridItem}
                        colSpan={{
                          base: showHistory ? 3 : 4,
                          md: showHistory ? 4 : 5,
                        }}
                        justifyContent={"start"}
                      >
                        <Box
                          w={"100%"}
                          ref={chatContainerRef}
                          id="chat-container"
                          overflowY="auto"
                          maxH="80vh"
                        >
                          {isLoadingSessionChat ? (
                            <Spinner />
                          ) : (
                            chatHistory?.map((chat, index) => {
                              const isLast = index === chatHistory.length - 1;

                              return (
                                <Box
                                  key={chat.id}
                                  id={chat.role === 2 ? "user" : "bot"}
                                  alignSelf={
                                    chat.role === 2 ? "flex-start" : "flex-end"
                                  }
                                  border={".3px"}
                                  bgColor={chat.role === 2 ? "#3646B3" : "none"}
                                  mx={"15px"}
                                  py={"5px"}
                                  borderRadius={"20px"}
                                  borderBottomRightRadius={
                                    chat.role === 2 ? "0px" : "20px"
                                  }
                                  w={"auto"}
                                  maxW={chat.role == 2 ? "fit-content" : "100%"}
                                  mb={"15px"}
                                  justifyContent={"start"}
                                >
                                  {chat.role != 2 ? (
                                    <Box padding={"5px"} borderRadius={"30px"}>
                                      <Box px={{ base: "10px", md: "18px" }}>
                                        <ReactMarkdown
                                          remarkPlugins={[remarkBreaks]}
                                          components={{
                                            h1: (props) => (
                                              <Heading
                                                as="h2"
                                                size="lg"
                                                my={2}
                                                {...props}
                                              />
                                            ),
                                            strong: (props) => (
                                              <Text
                                                as="strong"
                                                fontSize="17px"
                                                fontWeight="700"
                                                textAlign="justify"
                                                {...props}
                                              />
                                            ),
                                            h2: (props) => (
                                              <Heading
                                                as="h3"
                                                size="md"
                                                my={2}
                                                {...props}
                                              />
                                            ),
                                            h3: (props) => (
                                              <Heading
                                                as="h4"
                                                size="sm"
                                                my={2}
                                                {...props}
                                              />
                                            ),
                                            p: (props) => (
                                              <Text
                                                fontSize="20px"
                                                fontWeight="400"
                                                my={1}
                                                textAlign="justify"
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
                                          }}
                                        >
                                          {chat?.content}
                                        </ReactMarkdown>
                                      </Box>

                                      {isStreaming &&
                                        chat.role !== 2 &&
                                        isLast && (
                                          <LoadingDots
                                            size="sm"
                                            color="blue.500"
                                            conditionStream={conditionStream}
                                          />
                                        )}

                                      {chatDone && (
                                        <Flex
                                          flexDirection={{
                                            base: "column",
                                            md: "row",
                                          }}
                                          mt={"10px"}
                                          gap={"10px"}
                                          alignItems={"center"}
                                          justifyContent={"space-between"}
                                          pb={continueQuestion ? "0px" : "15px"}
                                          overflow={"hidden"}
                                        >
                                          <Stack>
                                            <HStack gap={"15px"}>
                                              {/* <Button
                                                bgColor={"#DFE3FF"}
                                                color={"#3646B3"}
                                                borderRadius={"18px"}
                                                fontSize={{
                                                  base: "10px",
                                                  md: "14px",
                                                }}
                                                height={{
                                                  base: "26px",
                                                  md: "37px",
                                                }}
                                                width={{
                                                  base: "129px",
                                                  md: "180px",
                                                }}
                                                fontWeight={"600"}
                                                onClick={(e) =>
                                                  handleSubmitDeep()
                                                }
                                              >
                                                {t("a_deeper_review")}
                                              </Button> */}
                                              <Button
                                                onClick={(e) =>
                                                  copyToClipboard(chat?.content)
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
                                                      size == "base"
                                                        ? "17"
                                                        : "24"
                                                    }
                                                    height={
                                                      size == "base"
                                                        ? "17"
                                                        : "24"
                                                    }
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                  >
                                                    <path
                                                      d="M4.00001 5.40001C4.00001 4.62201 4.62201 4.00001 5.40001 4.00001L12.6 4.00001C13.378 4.00001 14 4.62201 14 5.40001V6.00001C14 6.13133 14.0259 6.26136 14.0761 6.38269C14.1264 6.50401 14.2 6.61425 14.2929 6.70711C14.3858 6.79997 14.496 6.87363 14.6173 6.92388C14.7386 6.97414 14.8687 7.00001 15 7.00001C15.1313 7.00001 15.2614 6.97414 15.3827 6.92388C15.504 6.87363 15.6143 6.79997 15.7071 6.70711C15.8 6.61425 15.8736 6.50401 15.9239 6.38269C15.9741 6.26136 16 6.13133 16 6.00001V5.40001C16 3.51801 14.482 2.00001 12.6 2.00001L5.40001 2.00001C4.95329 1.99921 4.51081 2.08662 4.09795 2.25721C3.68508 2.42779 3.30996 2.6782 2.99408 2.99408C2.6782 3.30996 2.42779 3.68508 2.25721 4.09795C2.08662 4.51081 1.99921 4.95329 2.00001 5.40001L2.00001 12.6C2.00001 14.482 3.51801 16 5.40001 16H6.00001C6.26522 16 6.51958 15.8946 6.70711 15.7071C6.89465 15.5196 7.00001 15.2652 7.00001 15C7.00001 14.7348 6.89465 14.4804 6.70711 14.2929C6.51958 14.1054 6.26522 14 6.00001 14H5.40001C4.62201 14 4.00001 13.378 4.00001 12.6L4.00001 5.40001Z"
                                                      fill="#CCCCCC"
                                                    />
                                                    <path
                                                      d="M9 11.4C9 10.7635 9.25286 10.153 9.70294 9.70294C10.153 9.25286 10.7635 9 11.4 9L18.6 9C19.2365 9 19.847 9.25286 20.2971 9.70294C20.7471 10.153 21 10.7635 21 11.4V18.6C21 19.2365 20.7471 19.847 20.2971 20.2971C19.847 20.7471 19.2365 21 18.6 21H11.4C10.7635 21 10.153 20.7471 9.70294 20.2971C9.25286 19.847 9 19.2365 9 18.6L9 11.4Z"
                                                      fill="#CCCCCC"
                                                    />
                                                  </svg>
                                                }
                                                borderRadius={"18px"}
                                              >
                                                {t("copy")}
                                              </Button>
                                              <Button
                                                bgColor={"white"}
                                                color={
                                                  chat?.is_like != "null" &&
                                                  chat?.is_like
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
                                                w={{ base: "73px", md: "auto" }}
                                                fontSize={{
                                                  base: "10px",
                                                  md: "24px",
                                                }}
                                                onClick={(e) =>
                                                  handleLikeChat(true, chat?.id)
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
                                                {console.log(chat)}
                                              </Button>
                                              <Button
                                                bgColor={"white"}
                                                color={
                                                  chat?.is_like != "null" &&
                                                  !chat?.is_like
                                                    ? "red"
                                                    : "#CCCCCC"
                                                }
                                                leftIcon={
                                                  <svg
                                                    width={
                                                      size == "base"
                                                        ? "17"
                                                        : "24"
                                                    }
                                                    height={
                                                      size == "base"
                                                        ? "17"
                                                        : "24"
                                                    }
                                                    viewBox="0 0 29 30"
                                                    fill="none"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                  >
                                                    <g opacity="0.5">
                                                      <path
                                                        d="M10.1855 10.459L18.8438 19.349"
                                                        stroke={
                                                          chat?.is_like !=
                                                            "null" &&
                                                          !chat?.is_like
                                                            ? "red"
                                                            : "#999999"
                                                        }
                                                        stroke-width="3"
                                                        stroke-linecap="round"
                                                        stroke-linejoin="round"
                                                      />
                                                      <path
                                                        d="M18.8457 10.459L10.1875 19.349"
                                                        stroke={
                                                          chat?.is_like !=
                                                            "null" &&
                                                          !chat?.is_like
                                                            ? "red"
                                                            : "#999999"
                                                        }
                                                        stroke-width="3"
                                                        stroke-linecap="round"
                                                        stroke-linejoin="round"
                                                      />
                                                    </g>
                                                    <path
                                                      opacity="0.5"
                                                      d="M14.2607 1.50098C21.2711 1.50103 27.0215 7.34769 27.0215 14.6436C27.0213 21.9393 21.271 27.7851 14.2607 27.7852C7.25041 27.7852 1.50014 21.9393 1.5 14.6436C1.5 7.34766 7.25033 1.50098 14.2607 1.50098Z"
                                                      stroke={
                                                        chat?.is_like !=
                                                          "null" &&
                                                        !chat?.is_like
                                                          ? "red"
                                                          : "#A1A1A1"
                                                      }
                                                      stroke-width="3"
                                                    />
                                                  </svg>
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
                                                w={{ base: "73px", md: "auto" }}
                                                onClick={(e) =>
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
                                          {!continueQuestion && isUserLogin && (
                                            <Button
                                              bgColor={"#3646B3"}
                                              color={"white"}
                                              fontSize={"14px"}
                                              fontWeight={"500"}
                                              borderRadius={"18px"}
                                              width={"180px"}
                                              onClick={(e) => {
                                                if (isUserLogin) {
                                                  continueConversation();
                                                } else {
                                                  router.push("/login");
                                                }
                                              }}
                                            >
                                              ادامه گفتگو
                                            </Button>
                                          )}
                                        </Flex>
                                      )}
                                    </Box>
                                  ) : (
                                    <Text
                                      fontSize={
                                        chat.role === 2 ? "13px" : "14px"
                                      }
                                      fontWeight={"400"}
                                      whiteSpace="pre-wrap"
                                      color={
                                        chat.role === 2 ? "white" : "black"
                                      }
                                      paddingX={"10px"}
                                    >
                                      {chat.content}
                                    </Text>
                                  )}
                                </Box>
                              );
                            })
                          )}
                        </Box>
                      </VStack>
                    </TabPanel>
                    {!isUserLogin && chatDone && (
                      <DontLogin redirectPath={router.asPath} />
                    )}
                    {continueQuestion && (
                      <VStack
                        mb={{ base: "80px", md: "15px" }}
                        gap={0}
                        alignItems={"center"}
                        position="relative"
                        borderRadius="20px"
                        p={{ base: "5px", md: "12px" }}
                        bgColor={"#FFFFFF"}
                        height={{ base: "111px", md: "163px" }}
                        width={{ base: "100%", md: "100%" }}
                        boxShadow="
        0px 4px 9px 0px #0000000D,
        0px 16px 16px 0px #0000000A,
        0px 35px 21px 0px #00000008,
        0px 62px 25px 0px #00000003,
        0px 98px 27px 0px #00000000
      "
                        sx={{
                          "@media (min-width: 120em)": {
                            marginBottom: "80px",
                          },
                          backdropFilter: "blur(23.3px)",
                          WebkitBackdropFilter: "blur(23.3px)",
                          overflow: "hidden", // for rounded corners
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
                          id="search_box"
                          borderRadius="10px"
                          ref={inputRef}
                          fontSize={{ base: "14px", md: "20px" }}
                          fontWeight={"500"}
                          width={{ base: "100%", md: "100%" }}
                          bgColor="#EBEDF8"
                          backdropFilter="blur(9px)"
                          minHeight={{ base: "57px", md: "89px" }}
                          height={{ base: "57px", md: "89px" }}
                          textIndent="5px"
                          placeholder={
                            isRecording ? t("listening") : "نوشتن متن..."
                          }
                          color="black"
                          border="none" // removes the border completely
                          _placeholder={{ color: "#000000" }}
                          {...register("search")}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleAiResponse();
                            }
                          }}
                        />
                        <HStack
                          w={"100%"}
                          justifyContent={"end"}
                          alignItems={"end"}
                          mt={{ base: "0px", md: "7px" }}
                        >
                          <HStack
                            height={"100%"}
                            alignItems={"end"}
                            justifyContent={"end"}
                            paddingY={"3px"}
                            w={"100%"}
                          >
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
                                w={{ base: "fit-content", md: "fit-content" }}
                                height={{ base: "32px", md: "40px" }}
                                width={{ base: "fit-content" }}
                                fontSize={{ base: "12px", md: "17px" }}
                                fontWeight={"700"}
                                color={"white"}
                                transform={`rotate(180deg)`}
                                borderRadius="20px"
                                icon={<IoSend color="#3646B3" />}
                                onClick={(e) => handleAiResponse()}
                              />
                            </Tooltip>
                          </HStack>
                        </HStack>
                      </VStack>
                    )}
                  </TabPanels>
                </Tabs>
                <div ref={messagesEndRef} />
              </VStack>
            )}

            <Flex
              flexDir={{ base: "column", md: "row" }}
              w={"100%"}
              justifyContent={"space-between"}
              alignItems={"start"}
              height={"100%"}
              width={"100%"}
              className="questionlist"
            >
              <HStack mb={"10px"} ml={"20px"}>
                <IoSearch color={"#3646B3"} fontSize={"22px"} />
                <Text
                  fontSize={{ base: "20px", md: "30px" }}
                  color={"#3646B3"}
                  whiteSpace={"nowrap"}
                >
                  {t("search_results_between_questions")}
                </Text>
                <Text
                  color={"#C2C2C2"}
                  fontSize={{ base: "11px", md: "16px" }}
                  whiteSpace={"nowrap"}
                >
                  {dataQuestionSearch?.data?.data?.total_count} {t("question")}
                </Text>
              </HStack>
              {!filter ? (
                <Box
                  position="relative"
                  cursor="pointer"
                  borderRadius="15px"
                  overflow="hidden"
                  role="group"
                  onClick={() => setFilter(true)}
                >
                  {/* Background */}
                  <Box
                    position="absolute"
                    top={0}
                    left={0}
                    width="0" // default: no background
                    height="100%"
                    bgColor="#3646B31A"
                    transition="width 0.4s ease" // collapse smoothly on leave
                    _groupHover={{
                      width: "100%", // appear instantly on hover
                      transition: "none", // no animation on hover enter
                    }}
                    zIndex={0}
                  />

                  {/* Content */}
                  <HStack
                    position="relative"
                    alignItems="center"
                    justifyContent="center"
                    height="60px"
                    px={4}
                    spacing={2}
                    zIndex={1}
                  >
                    {size != "base" && (
                      <Text
                        fontFamily="iransans"
                        fontWeight="500"
                        fontSize="20px"
                        color="#3646B3"
                        opacity={0} // hidden initially
                        transition="opacity 0.4s ease" // smooth fade on leave
                        _groupHover={{
                          opacity: 1, // appear instantly
                          transition: "none", // no animation on hover enter
                        }}
                        pointerEvents="none"
                      >
                        فیلترها
                      </Text>
                    )}

                    <IconButton
                      icon={<IoOptionsOutline color="#3646B3" />}
                      fontSize="31px"
                    />
                  </HStack>
                </Box>
              ) : (
                <Box
                  flex="1"
                  as={HStack}
                  justifyContent={"space-between"}
                  w={"calc( 100% - 40px )"}
                  bgColor={"#006A7133"}
                  overflow={"hidden"}
                  height={"60px"}
                  borderRadius={"10px"}
                >
                  <TextSlider
                    source={source}
                    setFilters={setFilters}
                    filters={filters}
                  />
                  <Box>
                    <IoMdClose
                      color="#3646B3"
                      fontSize={"24px"}
                      width={"fit-content"}
                      cursor={"pointer"}
                      style={{ width: "24px", marginLeft: "14px" }}
                      onClick={(e) => setFilter(false)}
                    />
                  </Box>
                </Box>
              )}
            </Flex>

            <VStack
              w={"100%"}
              bgColor={"white"}
              padding={"14px"}
              borderRadius={"15px"}
            >
              <HStack w={"100%"} justifyContent={"space-between"}></HStack>
              {isLoadingQuestionSearch ? (
                <HStack
                  w={"100%"}
                  alignItems={"center"}
                  justifyContent={"center"}
                >
                  <Spinner />
                </HStack>
              ) : (
                <>
                {console.log(questions)}
                  <VStack display={{ base: "none", md: "flex" }} w={"100%"}>
                    {questions?.map((item, index) => (
                      <QuestionCard
                        key={index}
                        data={item}
                        t={t}
                        bgColor={"#F7F7F7"}
                      />
                    ))}
                  </VStack>
                  <VStack display={{ base: "flex", md: "none" }} width={"100%"}>
                    {questions?.map((item, index) => (
                      <QuestionMCard key={index} data={item} t={t} />
                    ))}
                  </VStack>
                  <HStack>
                    <Button
                      height={"32px"}
                      width={"178px"}
                      bgColor={"#3646B3"}
                      borderRadius={"15px"}
                      fontSize={"16px"}
                      onClick={() => setSize(sizeQuestion + 1)}
                    >
                      {t("view_more")}
                    </Button>
                    {/* <Button
                        height={"32px"}
                        width={"178px"}
                        bgColor={"#3646B31A"}
                        color={"#3646B3"}
                        variant={"outline"}
                        borderRadius={"15px"}
                        fontSize={"16px"}
                        onClick={(e) => router.push("/new_question")}
                        isDisabled={isValidating}
                      >
                        سوال خود را بپرسید
                      </Button> */}
                  </HStack>
                </>
              )}
            </VStack>
          </Box>
        </Grid>
      </Box>
    </Stack>
  );
};

export default Index;
