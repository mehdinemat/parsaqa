import Header from "@/components/home/header";
import MainLayout from "@/components/mainLayout";
import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Box,
  Button,
  Center,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Grid,
  GridItem,
  HStack,
  Icon,
  IconButton,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  Modal,
  ModalBody,
  ModalContent,
  ModalOverlay,
  Spinner,
  Stack,
  Text,
  useBreakpointValue,
  useDisclosure,
  useMediaQuery,
  VStack,
} from "@chakra-ui/react";
import "slick-carousel/slick/slick-theme.css";
import "slick-carousel/slick/slick.css";

import QuestionMCard from "@/components/home/mobile/questionMCard";
import QuestionCard from "@/components/questionLineCard";
import { useRouter } from "next/router";

import SliderCom from "@/components/slider";
import SliderSource from "@/components/sliderSource";
import dynamic from "next/dynamic";
import Head from "next/head";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import useSWR from "swr";
import useSWRInfinite from "swr/infinite";
import {
  ArrayParam,
  StringParam,
  useQueryParams,
  withDefault,
} from "use-query-params";
import ResultSearch from "../result_search";
import {
  IoAdd,
  IoAddCircleOutline,
  IoArrowBack,
  IoMenu,
  IoSearch,
  IoEllipsisHorizontalSharp,
  IoPin,
  IoCreateOutline,
  IoTrashOutline,
} from "react-icons/io5";
import { useChat } from "@/context/ChatContext";
import HeaderSlider from "@/components/home/headerSlider";
import { FiMinus } from "react-icons/fi";
import { GoHistory } from "react-icons/go";
import { BsLayoutSidebarReverse } from "react-icons/bs";
import { HiOutlineLogin } from "react-icons/hi";
import { TiPin } from "react-icons/ti";
import { RiPushpinFill, RiUnpinFill } from "react-icons/ri";
const Lottie = dynamic(() => import("lottie-react"), {
  ssr: false,
});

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
    renameChat(item?.id, clean || getChatTitle(item) || "بدون نام");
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
        bgColor={isActive ? "#3647b30e" : "#FFFFFF4D"}
        boxShadow="sm"
        _hover={{ bgColor: "#3647b30e" }}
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
            <HStack spacing="6px" minW={0} overflow="hidden">
              <Text
                color="#000000"
                fontSize="14px"
                fontFamily="iransans"
                isTruncated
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
              {/* <IoEllipsisHorizontalSharp color="#3646B3" size="18px" /> */}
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
          w="100%"
          px="10px"
          fontSize="12px"
          fontWeight="700"
          color="#3646B3"
          fontFamily="iransans"
        >
          سنجاق شده
        </Text>
      )}
      {pinnedSessions.map(renderItem)}
      {normalSessions.length > 0 && (
        <Text
          w="100%"
          px="10px"
          fontSize="12px"
          fontWeight="700"
          color="#3646B3"
          fontFamily="iransans"
        >
          آخرین ها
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
                آیا از حذف این گفتگو مطمئن هستید؟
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
                  انصراف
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
                  تأیید
                </Button>
              </HStack>
            </VStack>
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
};

export default function Home({ children }) {
  const [hoveredIndex, setHoveredIndex] = useState({ selected: "", val: "" });
  const [isUserLogin, setIsUserLogin] = useState("");

  const [chatType, setChatType] = useState(1);

  const [chatSelected, setChatSelected] = useState("");
  const [chatSession, setChatSessionState] = useState("");
  const [chatHistory, setChatHistory] = useState([]);

  const [showMore, setShowMore] = useState(false);
  const [isOpenThinking, setIsOpenThinking] = useState(false);

  const [openSlide, setOpenSlide] = useState(false);

  const [historySearch, setHistorySearch] = useState("");

  const [queryParams, setQueryParams] = useQueryParams({
    category_id: withDefault(StringParam, "28"),
    type: withDefault(StringParam, ""),
    order_by: withDefault(StringParam, ""),
    model: withDefault(StringParam, "e5"),
    source: withDefault(ArrayParam, []),
    tag: withDefault(StringParam, ""),
  });
  const [searchState, setSearchState] = useState("");
  const [searchTypeState, setSearchTypeState] = useState("");
  const [typeState, setTypeState] = useState(queryParams?.type || "");

  const filters = {
    ...queryParams,
    search: searchState,
    search_type: searchTypeState,
    type: typeState,
  };

  const setFilters = (updates = {}) => {
    const { search, search_type, type, ...rest } = updates || {};
    if (Object.prototype.hasOwnProperty.call(updates, "search")) {
      setSearchState(search ?? "");
    }
    if (Object.prototype.hasOwnProperty.call(updates, "search_type")) {
      setSearchTypeState(search_type ?? "");
    }
    if (Object.prototype.hasOwnProperty.call(updates, "type")) {
      setTypeState(type ?? "");
    }
    setQueryParams(rest);
  };

  const setChatSession = (id) => {
    setChatSessionState(id || "");
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (id) {
        url.searchParams.set("chat", id);
      } else {
        url.searchParams.delete("chat");
      }
      window.history.replaceState({}, "", url);
    }
  };

  const router = useRouter();
  const { locale } = useRouter();

  const slidesToShow = useBreakpointValue({ base: 1, md: 2, lg: 4 });

  const [isBetween, setIsBetween] = useMediaQuery(
    "(min-width: 950px) and (max-width: 1450px)",
  );
  const finalSlidesToShow = isBetween ? 3 : slidesToShow;

  const { isOpen, onOpen, onClose } = useDisclosure();

  const [categoryId, setCategoryId] = useState("");

  const panelsRef = useRef(null);

  const loadMoreRef = useRef(null);

  const { t } = useTranslation();

  const questionsRef = useRef(null);

  const {
    register: registerSearch,
    getValues: getValuesSearch,
    setValue: setValueSearch,
    handleSubmit: handleSubmitSearch,
    watch: watchSearch,
    reset: resetSearch,
  } = useForm();

  const getKey = (pageIndex, previousPageData) => {
    if (previousPageData && !previousPageData?.data?.result?.length) {
      return null;
    }

    return (
      `user/question/search?page=${pageIndex + 1}` +
      `&type=${
        filters?.search_type === "semantic_search" ? "semantic" : "lexical"
      }` +
      `&query=${filters?.search || ""}` +
      `&lang=${locale}` +
      `${filters?.order_by ? `&order_by=${filters.order_by}` : ""}` +
      `&model_name=${filters?.model || ""}&page_size=20`
    );
  };

  const { data, size, setSize, error, isLoading, isValidating } =
    useSWRInfinite(getKey, null, { keepPreviousData: true });
  const questions = data ? data?.flatMap((page) => page?.data?.result) : [];
  const { data: dataGeneral, error: errorGeneral } = useSWR("user/general");

  const { data: dataHadith, error: errorHadith } = useSWR("user/general/hadis");
  const { data: dataSource, error: errorSource } = useSWR("user/source");
  const { data: dataReferences, error: errorReferences } =
    useSWR("user/public-figure");

  const { data: dataHistory, isLoading: isLoadingHistory } = useSWR(
    isUserLogin && `user/chat/session?title__icontains=${historySearch || ""}`,
  );

  // Helper function to update treeData immutably
  const updateTreeData = (list, key, children) =>
    list.map((node) => {
      if (node.key === key) {
        return { ...node, children };
      } else if (node.children) {
        return {
          ...node,
          children: updateTreeData(node.children, key, children),
        };
      }
      return node;
    });

  const moveToQuestionBox = () => {
    setTimeout(() => {
      const el = document.querySelector(".questions");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }, [500]);
  };

  const handleClickSearch = () => {
    setFilters({
      search_type: "search",
      search: watchSearch("search"),
      type: undefined,
    });
    moveToQuestionBox();
  };
  const handleClickSemanticSearch = () => {
    setFilters({
      search_type: "semantic_search",
      search: watchSearch("search"),
      type: undefined,
    });
    moveToQuestionBox();
  };
  const handleClickAiSearch = (type = 1, search = "") => {
    setChatType(type);
    setFilters({
      search_type: "semantic_search",
      search: search || watchSearch("search"),
      type: "ai",
    });
    moveToQuestionBox();
  };

  const handleVoiceSearch = (text) => {
    setValueSearch("search", text);
  };

  useEffect(() => {
    setIsUserLogin(!!localStorage.getItem("token"));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const chatId = params.get("chat");
    if (chatId) {
      setChatSelected(chatId);
      setChatSessionState(chatId);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const s = params.get("search");
    const st = params.get("search_type");
    const tp = params.get("type");
    let changed = false;
    if (s !== null) {
      setSearchState(s);
      changed = true;
    }
    if (st !== null) {
      setSearchTypeState(st);
      changed = true;
    }
    if (tp !== null) {
      setTypeState(tp);
    }
    if (changed) {
      params.delete("search");
      params.delete("search_type");
      const qs = params.toString();
      const newUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
      window.history.replaceState({}, "", newUrl);
    }
  }, []);

  useEffect(() => {
    function handleClickOutside(e) {
      if (panelsRef.current && !panelsRef.current.contains(e.target)) {
        setHoveredIndex({ selected: "", val: "" }); // reset on outside click
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [setHoveredIndex]);

  const scrollToSection = (id) => {
    const section = document.getElementById(id);

    if (section) {
      section.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  useEffect(() => {
    console.log(chatHistory);
  }, [chatHistory]);

  const IoSearch = () => (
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

  const IoAddCircleOutline = () => (
    <svg
      width="23"
      height="23"
      viewBox="0 0 23 23"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M11.3145 0.156979C17.4767 0.156976 22.4717 5.15232 22.4717 11.3142C22.4717 17.4764 17.4767 22.4714 11.3145 22.4714C5.15258 22.4714 0.157233 17.4764 0.15723 11.3142C0.15723 5.15233 5.15257 0.156982 11.3145 0.156979ZM11.3145 1.84643C6.09409 1.84644 1.84668 6.09384 1.84668 11.3142C1.84671 16.5351 6.09456 20.8035 11.3145 20.8035C16.5344 20.8035 20.7822 16.535 20.7822 11.3142C20.7822 6.09385 16.5348 1.84643 11.3145 1.84643Z"
        fill="#3646B3"
        stroke="#3646B3"
        stroke-width="0.314286"
      />
      <path
        d="M11.3145 5.65698C11.7807 5.65698 12.1592 6.03542 12.1592 6.50171L12.1592 10.4695L16.127 10.4695C16.5932 10.4695 16.9717 10.8479 16.9717 11.3142C16.9717 11.7805 16.5932 12.1589 16.127 12.1589L12.1592 12.1589L12.1592 16.1267C12.1592 16.593 11.7807 16.9714 11.3145 16.9714C10.8482 16.9714 10.4697 16.593 10.4697 16.1267L10.4697 12.1589L6.50196 12.1589C6.03567 12.1589 5.65723 11.7805 5.65723 11.3142C5.65723 10.8479 6.03567 10.4695 6.50195 10.4695L10.4697 10.4695L10.4697 6.50171C10.4697 6.03542 10.8482 5.65698 11.3145 5.65698Z"
        fill="#3646B3"
        stroke="#3646B3"
        stroke-width="0.314286"
      />
    </svg>
  );

  const GoHistory = () => (
    <svg
      width="22"
      height="22"
      viewBox="0 0 22 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2.3715 15.1479C3.28786 17.0011 4.77441 18.5116 6.61275 19.4574C8.43763 20.3949 10.5186 20.7114 12.5397 20.3587C14.5669 20.002 16.4242 18.9986 17.8339 17.4987C19.2563 15.9843 20.162 14.058 20.4209 11.9965C20.6834 9.9303 20.2876 7.83395 19.2899 6.00566C18.3014 4.19128 16.7561 2.74247 14.8818 1.87274C13.0203 1.01059 10.9284 0.779332 8.9235 1.21408C6.91933 1.64849 5.277 2.63649 3.9185 4.19866C3.75492 4.37199 3.12225 5.07183 2.59683 6.12808M5.875 6.41624L1.96525 7.19625L1 3.16624M10.75 7.49958V11.8329L14 13.9996"
        stroke="#3646B3"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  );

  const isNewChatDisabled = !isUserLogin && chatHistory?.length > 0;

  const isChatLanding =
    !filters?.search && filters?.type !== "ai" && !chatSession && !chatSelected;
  const showSearchResults = !isChatLanding;

  return (
    <MainLayout
      questionsRef={questionsRef}
      register={registerSearch}
      watchSearch={watchSearch}
      setIsUserLogin={setIsUserLogin}
      isUserLogin={isUserLogin}
      scrollToSection={scrollToSection}
      menuDefault={true}
      footer={false}
      // lockScroll={shouldLockScroll}
    >
      <Head>
        <title>
          {t("parsa")} | {t("chat_page")}
        </title>
        <link rel="icon" href="/headerparsalogo2.png" />
      </Head>

      <Box
        scrollSnapAlign="start"
        w="100%"
        alignItems={"center"}
        justifyContent={"center"}
        className="questions"
        ref={questionsRef}
        // فاصله از هدر
        mt={slidesToShow == 1 ? "70px" : "110px"}
        // فاصله از پایین صفحه
        mb={{ base: "0px", md: "24px" }}
        // فاصله از چپ و راست صفحه
        px={{ base: "0px", md: "24px" }}
      >
        <Grid
          position="relative"
          templateColumns={{
            base: "1fr",
            md: isChatLanding
              ? openSlide
                ? "246px minmax(0, 900px)"
                : "60px minmax(0, 900px)"
              : openSlide
                ? "246px minmax(0, 900px) minmax(0, 449px)"
                : "60px minmax(0, 900px) minmax(0, 449px)",
          }}
          gap={{
            base: "10px",
            md:
              isChatLanding && openSlide
                ? "200px"
                : isChatLanding && !openSlide
                  ? "380px"
                  : openSlide
                    ? "32px"
                    : "125px",
          }}
          justifyContent={{ md: !isChatLanding ? "space-between" : "start" }}
          w="100%"
          transition="all 0.3s ease"
          // پس‌زمینه سراسری کادر چت
          bgColor="#F7F7F7"
          borderRadius={{ base: "30px", md: "40px" }}
          // فاصله داخلی کادر
          padding={{ base: "0px", md: "20px 24px 20px 24px" }}
          h={{ base: "calc(100vh - 70px)", md: "calc(100vh - 135px)" }}
          overflow={{ base: "visible", md: "hidden" }}
        >
          <Box
            position="absolute"
            inset={0}
            bgImage={"url('/Ellipse-Chat.png')"}
            bgPosition={"50% 20%"}
            bgRepeat={"no-repeat"}
            pointerEvents="none"
            zIndex={0}
          />
          <GridItem
            as={VStack}
            gridColumn={{ base: "auto", md: "1" }}
            position="relative"
            zIndex={1}
            alignItems="center"
            h="100%"
            bgColor="#FFFFFF66"
            borderRadius="30px"
            py="21px"
            px={openSlide ? (finalSlidesToShow == 3 ? "5px" : "14px") : "5px"}
            gap="10px"
            overflow="hidden"
            display={slidesToShow == 1 ? "none" : "flex"}
            // transition={"all 3s ease"}
            boxShadow={"sm"}
          >
            <HStack
              w={"100%"}
              justifyContent={openSlide ? "space-between" : "center"}
              alignItems={"center"}
              px={"10px"}
            >
              <HStack display={!openSlide ? "none" : "flex"}>
                <Image
                  src="/aistar2.png"
                  width={finalSlidesToShow == 3 ? "13px" : "20px"}
                />
                <Text
                  color={"#3646B3"}
                  fontSize={finalSlidesToShow == 3 ? "12px" : "16px"}
                  fontWeight={"800"}
                  fontFamily={"iransans"}
                  whiteSpace={"nowrap"}
                >
                  {t("parsa_chatbot")}
                </Text>
              </HStack>
              <Icon
                fontSize={finalSlidesToShow == 3 ? "18px" : "20px"}
                color={"#3646B380"}
                cursor={"pointer"}
                onClick={(e) => {
                  setOpenSlide(!openSlide);
                }}
              >
                <BsLayoutSidebarReverse />
              </Icon>
            </HStack>
            {openSlide ? (
              <Button
                pr={"10px"}
                mt={"10px"}
                justifyContent={"start"}
                alignItems={"center"}
                leftIcon={
                  <Icon fontSize={"25px"} ml={"5px"}>
                    <IoAddCircleOutline />
                  </Icon>
                }
                color={"#3646B3"}
                isDisabled={isNewChatDisabled}
                // bgColor={"#3646B3"}
                // boxShadow="0px 6.06px 11.36px 0px #0000001C"
                // _hover={{
                //   boxShadow: "0px 8px 16px 0px #0000002A",
                // }}
                w={"100%"}
                borderRadius={"20px"}
                minH={"40px"}
                onClick={(e) => {
                  setFilters({ search: undefined, search_type: undefined, type: undefined });
                  setChatHistory([]);
                  setChatSelected("");
                  setChatSession("");
                }}
                fontSize={finalSlidesToShow == 3 ? "12px" : "16px"}
              >
                {t("new_chat")}
              </Button>
            ) : (
              <IconButton
                // boxShadow="0px 6.06px 11.36px 0px #0000001C"
                fontSize={"30px"}
                icon={<IoAddCircleOutline />}
                color={"#3646B3"}
                isDisabled={isNewChatDisabled}
                // bgColor={"#3646B3"}
                borderRadius={"50%"}
                minW={"40px"}
                minH={"40px"}
                onClick={(e) => {
                  setFilters({ search: undefined, search_type: undefined, type: undefined });
                  setChatHistory([]);
                  setChatSelected("");
                  setChatSession("");
                }}
              />
            )}
            <HStack
              display={!isUserLogin ? "none" : "flex"}
              justifyContent={"start"}
              w={"100%"}
              pr={"12px"}
              mt={"10px"}
            >
              <Icon
                fontSize={"22px"}
                color={"#3646B3"}
                onClick={(e) => setOpenSlide(!openSlide)}
                cursor={"pointer"}
              >
                <GoHistory />
              </Icon>
              <Text
                display={openSlide ? "flex" : "none"}
                color={"#3646B3"}
                fontWeight={"600"}
                fontSize={"12px"}
                fontFamily={"iransans"}
                lineHeight={"178%"}
              >
                تاریخچه گفتگو
              </Text>
            </HStack>
            {isUserLogin &&
              (openSlide ? (
                <InputGroup>
                  <InputLeftElement>
                    <IconButton
                      opacity={".5"}
                      fontSize={"25px"}
                      color={"#000000"}
                      icon={<IoSearch />}
                    />
                  </InputLeftElement>
                  <Input
                    bgColor={"#5F636826"}
                    placeholder="جستجو"
                    borderRadius={"20px"}
                    opacity={".5"}
                    minH={"40px"}
                    onChange={(e) => setHistorySearch(e.target.value)}
                  />
                </InputGroup>
              ) : (
                <IconButton
                  opacity={".5"}
                  fontSize={"25px"}
                  color={"#000000"}
                  icon={<IoSearch />}
                  onClick={() => setOpenSlide(!openSlide)}
                />
              ))}

            <VStack
              flex="1"
              minH="0"
              w="100%"
              gap="10px"
              overflowY="auto"
              overflowX="hidden"
              sx={{
                "&::-webkit-scrollbar": {
                  display: "none",
                },
                msOverflowStyle: "none",
                scrollbarWidth: "none",
              }}
            >
              <ChatSidebarList
                dataHistory={dataHistory}
                chatSelected={chatSelected}
                setChatSelected={setChatSelected}
                setChatSession={setChatSession}
                isUserLogin={isUserLogin}
                openSlide={openSlide}
              />
            </VStack>
          </GridItem>

          <GridItem
            dir="rtl"
            gridColumn={{ base: "auto", md: "2" }}
            position="relative"
            zIndex={1}
            p="0"
            minW={0}
            overflow={{ base: "visible", md: "hidden" }}
            overflowWrap="break-word"
            wordBreak="break-word"
            maxW="100%"
            whiteSpace="normal"
            h="100%"
          >
            <ResultSearch
              filters={filters}
              setFilters={setFilters}
              source={dataSource?.data}
              register={registerSearch}
              handleClickAiSearch={handleClickAiSearch}
              handleClickSearch={handleClickSearch}
              handleClickSemanticSearch={handleClickSemanticSearch}
              isUserLogin={isUserLogin}
              chatType={chatType}
              chatSelected={chatSelected}
              setChatSelected={setChatSelected}
              setChatSession={setChatSession}
              chatSession={chatSession}
              onOpen={onOpen}
              chatHistory={chatHistory}
              setChatHistory={setChatHistory}
              setIsOpen={setIsOpenThinking}
              isOpen={isOpenThinking}
              isChatLanding={isChatLanding}
              showSearchResults={showSearchResults}
              questions={questions}
              isValidating={isValidating}
              questionsSize={size}
              setQuestionsSize={setSize}
              historySearch={historySearch}
              setHistorySearch={setHistorySearch}
            />
          </GridItem>

          <GridItem
            gridColumn={{ base: "auto", md: "3" }}
            position="relative"
            zIndex={1}
            bgColor="#FFFFFF66"
            boxShadow={"sm"}
            borderRadius="30px"
            h="100%"
            overflow="hidden"
            display={slidesToShow == 1 || !showSearchResults ? "none" : "flex"}
            flexDirection="column"
          >
            <>
              <VStack
                display={{ base: "none", md: "flex" }}
                py={"20px"}
                px={"20px"}
                width={"100%"}
                gap={"15px"}
                flex="1"
                minH="0"
              >
                <HStack
                  w={"100%"}
                  justifyContent={"space-between"}
                  flexShrink={0}
                >
                  <HStack>
                    <Icon fontSize={"25px"} color={"#3646B3"}>
                      <IoMenu />
                    </Icon>
                    <Text
                      fontSize={"16px"}
                      fontWeight={"800"}
                      fontFamily={"iransans"}
                      lineHeight={"178%"}
                      color={"#3646B3"}
                    >
                      {t("search_results")}
                    </Text>
                  </HStack>
                  <Text
                    fontSize={"14px"}
                    fontWeight={"500"}
                    fontFamily={"iransans"}
                    color={"#C2C2C2"}
                  >
                    {questions?.length} {t("faq")}
                  </Text>
                </HStack>
                <VStack
                  flex="1"
                  minH="0"
                  w="100%"
                  gap="15px"
                  overflowY="auto"
                  overflowX="hidden"
                  sx={{
                    "&::-webkit-scrollbar": {
                      display: "none",
                    },
                    msOverflowStyle: "none", // IE and Edge
                    scrollbarWidth: "none", // Firefox
                  }}
                >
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
                  </Stack>
                </VStack>
              </VStack>
              <VStack
                display={{ base: "flex", md: "none" }}
                mt={"50px"}
                mx={"10px"}
              >
                {questions?.map((item, index) => (
                  <QuestionMCard key={index} data={item} t={t} />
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
                  <HStack>
                    <Button
                      height={"32px"}
                      width={"178px"}
                      bgColor={"#3646B3"}
                      borderRadius={"15px"}
                      fontSize={"16px"}
                      onClick={() => setSize(size + 1)}
                    >
                      {t("view_more")}
                    </Button>
                  </HStack>
                </Stack>
              </VStack>
            </>
          </GridItem>
        </Grid>
      </Box>
    </MainLayout>
  );
}
