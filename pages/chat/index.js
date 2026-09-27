import Header from "@/components/home/header";
import MainLayout from "@/components/mainLayout";
import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Avatar,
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
  ModalCloseButton,
  ModalContent,
  ModalOverlay,
  Spinner,
  Stack,
  Text,
  Textarea,
  useBreakpointValue,
  useDisclosure,
  useMediaQuery,
  useToast,
  VStack,
} from "@chakra-ui/react";
import "slick-carousel/slick/slick-theme.css";
import "slick-carousel/slick/slick.css";

import QuestionCard from "@/components/questionLineCard";
import { useRouter } from "next/router";

import SliderCom from "@/components/slider";
import SliderSource from "@/components/sliderSource";
import dynamic from "next/dynamic";
import Head from "next/head";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import useSWR from "swr";
import useSWRInfinite from "swr/infinite";
import useSWRMutation from "swr/mutation";
import axios from "axios";
import {
  ArrayParam,
  StringParam,
  useQueryParams,
  withDefault,
} from "use-query-params";
import ResultSearch from "../result_search";
import UserInfoCard from "@/components/chat/UserInfoCard";
import {
  IoAdd,
  IoAddCircleOutline,
  IoArrowBack,
  IoCheckmark,
  IoMenu,
  IoSearch,
  IoEllipsisHorizontalSharp,
  IoPin,
  IoCreateOutline,
  IoTrashOutline,
} from "react-icons/io5";
import { useChat } from "@/context/ChatContext";
import { baseUrl, baseUrlUser } from "@/components/lib/api";
import PhoneInput from "@/components/base/PhoneInput";
import HeaderSlider from "@/components/home/headerSlider";
import { FiMinus } from "react-icons/fi";
import { GoEye, GoEyeClosed, GoHistory } from "react-icons/go";
import { BsLayoutSidebarReverse, BsPostcardFill } from "react-icons/bs";
import { HiOutlineLogin } from "react-icons/hi";
import { TiPin } from "react-icons/ti";
import { RiPushpinFill, RiUnpinFill } from "react-icons/ri";
import { TbCameraFilled } from "react-icons/tb";
import { LuUserPen } from "react-icons/lu";
import { MdOutlineEmail, MdOutlineLock } from "react-icons/md";
import { SiComma } from "react-icons/si";
import { IoMdClose } from "react-icons/io";

const Lottie = dynamic(() => import("lottie-react"), {
  ssr: false,
});

const MENU_WIDTH = 176;

const patchRequest = (url, { arg }) => {
  return axios.patch(baseUrlUser + url, arg);
};

const fetchUser = (url) => {
  return axios.get(baseUrlUser + url);
};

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
        _hover={{
          bgColor: "#3647b30e",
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
            <HStack spacing="6px" minW={0} overflow="hidden">
              <Text
                color="#000000"
                fontSize="14px"
                fontWeight={"500"}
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
          position="sticky"
          top="0"
          zIndex={10}
          bg="#F7F7F7"
          py="8px"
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
          position="sticky"
          top="0"
          zIndex={10}
          bg="#F7F7F7"
          py="8px"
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

  const [resultsOpen, setResultsOpen] = useState(false);

  const [historySearch, setHistorySearch] = useState("");

  const [showResultsCount, setShowResultsCount] = useState(false);

  useEffect(() => {
    let timer;
    if (resultsOpen) {
      timer = setTimeout(() => setShowResultsCount(true), 300);
    } else {
      setShowResultsCount(false);
    }
    return () => clearTimeout(timer);
  }, [resultsOpen]);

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

  const toast = useToast();

  const { data: dataMe, mutate: mutateMe } = useSWR(
    isUserLogin ? "user/client/my-profile" : null,
    fetchUser,
  );

  const { trigger: triggerUpdateProfile, isLoading: isLoadingUpdateProfile } =
    useSWRMutation("user/client/update-my-profile", patchRequest);

  const {
    isOpen: isOpenProfile,
    onOpen: onOpenProfile,
    onClose: onCloseProfile,
  } = useDisclosure();

  const [fileSelected, setFileSelected] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const [profileFullNumber, setProfileFullNumber] = useState("");
  const [profilePhoneValid, setProfilePhoneValid] = useState(false);
  const [initialPhone, setInitialPhone] = useState("");

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showRepeatPassword, setShowRepeatPassword] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    reset: resetProfile,
    formState: { errors: errorsProfile, isSubmitting: isSubmittingProfile },
  } = useForm({
    defaultValues: {
      first_name: "",
      last_name: "",
      username: "",
      email: "",
      phone: "",
    },
  });

  const {
    isOpen: isOpenChangePassword,
    onOpen: onOpenChangePassword,
    onClose: onCloseChangePassword,
  } = useDisclosure();

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    getValues: getValuesPassword,
    reset: resetPassword,
    formState: { errors: errorsPassword, isSubmitting: isSubmittingPassword },
  } = useForm({
    defaultValues: {
      password: "",
      re_password: "",
    },
  });

  const { trigger: triggerChangePassword, isLoading: isLoadingChangePassword } =
    useSWRMutation("user/client/change-my-password", patchRequest, {
      onSuccess: (data) => {
        if (data?.data?.success) {
          resetPassword();
          onCloseChangePassword();
          toast({
            position: "top",
            duration: 4000,
            isClosable: true,
            status: "success",
            title: "رمز عبور تغییر کرد.",
          });
        }
      },
      onError: () => {
        toast({
          position: "top",
          duration: 4000,
          isClosable: true,
          status: "error",
          title: "خطا",
          description: "تغییر رمز ناموفق بود",
        });
      },
    });

  const handleChangePassword = (form) => {
    triggerChangePassword({
      password: form.password,
      re_password: form.re_password,
    });
  };

  const handleOpenProfile = useCallback(() => {
    const user = dataMe?.data?.data || dataMe?.data?.[0];
    if (user) {
      const phone = user.phone_number || user.phone || "";
      const digits = String(phone)
        .replace(/\D/g, "")
        .replace(/^0+/, "")
        .slice(-10);
      setInitialPhone(digits);
      setProfileFullNumber(digits ? "+98" + digits : "");
      resetProfile({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        username: user.username || "",
        email: user.email || "",
        phone: phone,
      });
    }
    setPreviewUrl("");
    setFileSelected(null);
    onOpenProfile();
  }, [dataMe, resetProfile, onOpenProfile]);

  const handleCloseProfile = useCallback(() => {
    setPreviewUrl("");
    setFileSelected(null);
    setInitialPhone("");
    setProfileFullNumber("");
    setProfilePhoneValid(false);
    onCloseProfile();
  }, [onCloseProfile]);

  const handleUpload = async (form) => {
    if (!profilePhoneValid) return;

    let profileImageUrl;

    if (fileSelected) {
      const formData = new FormData();
      formData.append("file", fileSelected);

      setIsUploading(true);
      const res = await fetch(
        baseUrl +
          "user/general/upload-file?bucket_name=parsaqa&action_type=image",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: formData,
        },
      );
      setIsUploading(false);

      const data = await res.json();
      profileImageUrl = data?.data?.file_name;
    }

    await triggerUpdateProfile({
      username: form.username,
      first_name: form.first_name,
      last_name: form.last_name,
      email: form.email,
      phone_number: profileFullNumber,
      ...(profileImageUrl ? { profile_image_url: profileImageUrl } : {}),
    });

    toast({
      position: "top",
      duration: 6000,
      isClosable: true,
      status: "success",
      title: "اطلاعات ارسال شد.",
    });

    onCloseProfile();
    mutateMe();
    setPreviewUrl("");
    setFileSelected(null);
  };

  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    setIsUserLogin(false);
  }, []);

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
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="0.314286"
      />
      <path
        d="M11.3145 5.65698C11.7807 5.65698 12.1592 6.03542 12.1592 6.50171L12.1592 10.4695L16.127 10.4695C16.5932 10.4695 16.9717 10.8479 16.9717 11.3142C16.9717 11.7805 16.5932 12.1589 16.127 12.1589L12.1592 12.1589L12.1592 16.1267C12.1592 16.593 11.7807 16.9714 11.3145 16.9714C10.8482 16.9714 10.4697 16.593 10.4697 16.1267L10.4697 12.1589L6.50196 12.1589C6.03567 12.1589 5.65723 11.7805 5.65723 11.3142C5.65723 10.8479 6.03567 10.4695 6.50195 10.4695L10.4697 10.4695L10.4697 6.50171C10.4697 6.03542 10.8482 5.65698 11.3145 5.65698Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="0.314286"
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

  const EditProfile = () => (
    <svg viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M7.05073 12.1205L12.5977 6.57352C11.6646 6.18369 10.817 5.61442 10.1032 4.89803C9.38647 4.18406 8.81694 3.33627 8.42697 2.40278L2.87999 7.94977C2.44724 8.38252 2.23049 8.59927 2.04449 8.83777C1.82504 9.11937 1.63669 9.42389 1.48274 9.74601C1.35299 10.019 1.25624 10.31 1.06274 10.8905L0.0412465 13.9528C-0.00576805 14.093 -0.0127434 14.2435 0.0211044 14.3875C0.0549522 14.5314 0.128281 14.6631 0.23285 14.7676C0.337418 14.8722 0.469079 14.9455 0.613035 14.9794C0.756991 15.0132 0.907535 15.0063 1.04774 14.9593L4.10999 13.9378C4.69123 13.7443 4.98148 13.6475 5.25448 13.5178C5.57798 13.3638 5.88073 13.1765 6.16273 12.956C6.40123 12.77 6.61798 12.5533 7.05073 12.1205ZM14.1367 5.03453C14.6898 4.48145 15.0005 3.73132 15.0005 2.94916C15.0005 2.16699 14.6898 1.41686 14.1367 0.863788C13.5836 0.310714 12.8335 5.82759e-09 12.0513 0C11.2692 -5.82758e-09 10.519 0.310714 9.96597 0.863788L9.30072 1.52904L9.32922 1.61229C9.65696 2.55037 10.1934 3.40177 10.8982 4.10228C11.6197 4.82814 12.5009 5.37521 13.4715 5.69978L14.1367 5.03453Z"
        fill="currentColor"
        fill-opacity="0.5"
      />
    </svg>
  );

  const Userbadge = () => (
    <svg viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M12.7273 6.3606L11.3157 4.67011L11.5124 2.43235L9.42397 1.93372L8.33058 0L6.36364 0.887808L4.39669 0L3.30331 1.93372L1.21488 2.42627L1.41157 4.66403L0 6.3606L1.41157 8.05108L1.21488 10.2949L3.30331 10.7936L4.39669 12.7273L6.36364 11.8334L8.33058 12.7212L9.42397 10.7875L11.5124 10.2888L11.3157 8.05108L12.7273 6.3606Z"
        fill="currentColor"
      />
    </svg>
  );

  const CollapsedResultsIcon = () => (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2 8.8125H6.21053M2 14.125H6.21053M2 3.5L18.8421 3.5M18.88 17.3507L22 20.5M18.88 17.3507C17.893 18.347 16.5538 18.9062 15.1579 18.9062C13.762 18.9062 12.4233 18.3465 11.4363 17.3503C10.4492 16.354 9.89474 15.0027 9.89474 13.5938C9.89474 12.1848 10.4492 10.8335 11.4363 9.83725C12.4233 8.84096 13.762 8.28125 15.1579 8.28125C16.5538 8.28125 17.8925 8.84096 18.8795 9.83725C19.8665 10.8335 20.4211 12.1848 20.4211 13.5938C20.4211 15.0027 19.867 16.3545 18.88 17.3507Z"
        stroke="#3646B3"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  const isNewChatDisabled = !isUserLogin && chatHistory?.length > 0;

  const isChatLanding =
    !filters?.search && filters?.type !== "ai" && !chatSession && !chatSelected;
  const showSearchResults = !isChatLanding;

  // سایه پایه Input های مودال پروفایل (حالت عادی)
  const PROFILE_INPUT_SHADOW =
    "0px 33px 72px 0px #0000001A, 0px 132px 132px 0px #00000017, 0px 296px 178px 0px #0000000D, 0px 526px 210px 0px #00000003, 0px 822px 230px 0px #00000000";

  // سایه دلخواه شما در حالت فوکوس
  const PROFILE_INPUT_FOCUS_SHADOW = "0px 12px 18.3px 0px #00000026";

  // استایل کامل برای input ها — شامل انیمیشن نرم
  const profileInputSx = {
    // انیمیشن نرم فقط برای ویژگی‌هایی که تغییر می‌کنند
    transition:
      "background-color 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease !important, fontWeight 0.5s ease !important",
    outline: "none !important",
    // boxShadow: `${PROFILE_INPUT_SHADOW} !important`,
    // حذف کامل outline و ring آبی چاکرا در تمام حالت‌های فوکوس
    "&:focus, &:focus-visible, &:active, &[data-focus], &[data-focus-visible]":
      {
        outline: "none !important",
        boxShadow: `${PROFILE_INPUT_FOCUS_SHADOW} !important`,
        backgroundColor: "#FFFFFF !important",
        borderColor: "transparent !important",
        // خنثی کردن ring داخلی چاکرا
        "--chakra-ring-color": "transparent",
        "--chakra-ring-shadow": "0 0 #0000",
        fontWeight: "900",
      },
  };

  // استایل Textarea (همان input + ارتفاع بیشتر)
  const profileTextareaSx = {
    ...profileInputSx,
    minHeight: "80px",
    resize: "none",
  };

  // تصویر پروفایل کاربر برای نمایش در ستون بسته
  const profileUser = dataMe?.data?.data || dataMe?.data?.[0];
  const profileImage = profileUser?.profile_image_url
    ? `https://minio.aiparsa.ir/parsaqa/${profileUser.profile_image_url}`
    : "/avatar-2.jpg";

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
                ? `246px minmax(0, 900px) ${
                    resultsOpen ? "minmax(0, 449px)" : "minmax(0, 166px)"
                  }`
                : `60px minmax(0, 900px) ${
                    resultsOpen ? "minmax(0, 449px)" : "minmax(0, 166px)"
                  }`,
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
          transition="grid-template-columns 0.4s cubic-bezier(0.4, 0, 0.2, 1), gap 0.4s cubic-bezier(0.4, 0, 0.2, 1)"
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
            transition="all 0.4s cubic-bezier(0.4, 0, 0.2, 1)"
            boxShadow={"sm"}
          >
            <HStack
              w={"100%"}
              justifyContent={openSlide ? "space-between" : "center"}
              alignItems={"center"}
              pr={"5px"}
              pl={"10px"}
            >
              <HStack display={!openSlide ? "none" : "flex"}>
                {!isUserLogin && (
                  <>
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
                  </>
                )}
                {isUserLogin && (
                  <Box
                    display={slidesToShow === 1 ? "none" : "flex"}
                    justifyContent={"center"}
                    alignItems={"center"}
                    w={"70px"}
                    h={"30px"}
                    border={"0.78px solid #F9C96D"}
                    borderRadius={"12px"}
                    bgColor={"#F9C96D1A"}
                    gap={"3px"}
                    px={"15px"}
                  >
                    <Icon
                      fontSize={"25px"}
                      ml={"5px"}
                      color="#F9C96D"
                      width="13px"
                      height="13px"
                    >
                      <Userbadge />
                    </Icon>
                    <Text
                      color={"#CC8600"}
                      fontSize={"12px"}
                      fontWeight={"600"}
                    >
                      عادی
                    </Text>
                  </Box>
                )}
              </HStack>
              <HStack
                alignItems={"center"}
                justifyContent={"center"}
                gap={"8px"}
              >
                {isUserLogin && (
                  <Icon
                    fontSize={finalSlidesToShow == 3 ? "18px" : "15px"}
                    color={"#3646B380"}
                    cursor={"pointer"}
                    mt={"-3px"}
                    display={!openSlide ? "none" : "flex"}
                    onClick={handleOpenProfile}
                  >
                    <EditProfile />
                  </Icon>
                )}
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
            </HStack>
            {/*user info*/}
            {openSlide && isUserLogin && (
              <UserInfoCard
                onEditProfile={handleOpenProfile}
                onLogout={handleLogout}
              />
            )}
            {/* ====== آواتار کاربر در حالت بسته ستون ====== */}
            {!openSlide && isUserLogin && (
              <Avatar
                src={profileImage}
                boxSize="40px"
                borderWidth="2px"
                borderColor="#F9C96D"
                cursor="pointer"
                flexShrink={0}
                mt="6px"
                transition="transform 0.2s ease"
                _hover={{ transform: "scale(1.10)" }}
                onClick={() => setOpenSlide(true)}
              />
            )}

            {/*new chat*/}
            {openSlide ? (
              <Box w="100%" mt="10px" display="flex" justifyContent="center">
                <Button
                  pr={openSlide ? "10px" : "0"}
                  pl={openSlide ? "10px" : "0"}
                  justifyContent={openSlide ? "start" : "center"}
                  alignItems={"center"}
                  isDisabled={isNewChatDisabled}
                  bgColor={isNewChatDisabled ? "transparent" : "#3646B3"}
                  color={isNewChatDisabled ? "#3646B3" : "#FFFFFF"}
                  w={openSlide ? "100%" : "40px"}
                  minW={openSlide ? "auto" : "40px"}
                  h="40px"
                  borderRadius={openSlide ? "20px" : "50%"}
                  transition="all 0.35s cubic-bezier(0.4, 0, 0.2, 1)"
                  overflow="hidden"
                  whiteSpace="nowrap"
                  onClick={(e) => {
                    setFilters({
                      search: undefined,
                      search_type: undefined,
                      type: undefined,
                    });
                    setChatHistory([]);
                    setChatSelected("");
                    setChatSession("");
                  }}
                >
                  <Icon
                    as={IoAddCircleOutline}
                    fontSize="25px"
                    flexShrink={0}
                  />
                  <Box
                    as="span"
                    ms={openSlide ? "5px" : "0"}
                    opacity={openSlide ? 1 : 0}
                    width={openSlide ? "auto" : "0"}
                    overflow="hidden"
                    transition="opacity 0.25s ease, width 0.25s ease, margin 0.25s ease"
                    fontSize={finalSlidesToShow == 3 ? "12px" : "16px"}
                    whiteSpace="nowrap"
                  >
                    {t("new_chat")}
                  </Box>
                </Button>
              </Box>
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
                  setFilters({
                    search: undefined,
                    search_type: undefined,
                    type: undefined,
                  });
                  setChatHistory([]);
                  setChatSelected("");
                  setChatSession("");
                }}
              />
            )}

            {/*chat history */}
            <HStack
              display={!isUserLogin ? "none" : "flex"}
              justifyContent={openSlide ? "start" : "center"}
              w={"100%"}
              pr={openSlide ? "12px" : "0"}
              pl={!openSlide ? "0" : "0"}
              mt={"10px"}
              transition="all 0.35s cubic-bezier(0.4, 0, 0.2, 1)"
              spacing={openSlide ? "6px" : "0"}
            >
              <Icon
                fontSize={"22px"}
                color={"#3646B3"}
                onClick={(e) => setOpenSlide(!openSlide)}
                cursor={"pointer"}
                flexShrink={0}
                transition="transform 0.3s ease"
              >
                <GoHistory />
              </Icon>
              <Text
                color={"#3646B3"}
                fontWeight={"600"}
                fontSize={"12px"}
                fontFamily={"iransans"}
                lineHeight={"178%"}
                whiteSpace="nowrap"
                opacity={openSlide ? 1 : 0}
                width={openSlide ? "auto" : "0"}
                overflow="hidden"
                transition="opacity 0.25s ease, width 0.25s ease"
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
            alignSelf="start"
            bgColor="#FFFFFF66"
            boxShadow={"sm"}
            borderRadius={resultsOpen ? "30px" : "20px"}
            h={resultsOpen ? "calc(100vh - 175px)" : "49px"}
            w="100%"
            overflow="hidden"
            display={slidesToShow == 1 || !showSearchResults ? "none" : "flex"}
            flexDirection="column"
            transition="height 0.4s cubic-bezier(0.4, 0, 0.2, 1), border-radius 0.4s cubic-bezier(0.4, 0, 0.2, 1)"
          >
            <HStack
              w="100%"
              minH="49px"
              flexShrink={0}
              px={resultsOpen ? "20px" : "14px"}
              justifyContent="space-between"
              alignItems="center"
              cursor="pointer"
              onClick={() => setResultsOpen((v) => !v)}
              transition="padding 0.3s ease-in-out"
            >
              <HStack flexShrink={0} whiteSpace="nowrap">
                <Icon fontSize={"25px"} color={"#3646B3"} flexShrink={0}>
                  {resultsOpen ? <IoMenu /> : <CollapsedResultsIcon />}
                </Icon>
                <Text
                  fontSize={"16px"}
                  fontWeight={"800"}
                  fontFamily={"iransans"}
                  lineHeight={"178%"}
                  color={"#3646B3"}
                  whiteSpace="nowrap"
                >
                  {t("search_results")}
                </Text>
              </HStack>
              {resultsOpen && (
                <Text
                  fontSize={"14px"}
                  fontWeight={"500"}
                  fontFamily={"iransans"}
                  color={"#C2C2C2"}
                  whiteSpace="nowrap"
                  opacity={showResultsCount ? 1 : 0}
                  transition="opacity 0.25s ease-in-out"
                >
                  {questions?.length} {t("faq")}
                </Text>
              )}
            </HStack>
            <VStack
              display={{ base: "none", md: "flex" }}
              pb={"20px"}
              px={"20px"}
              width={"100%"}
              gap={"15px"}
              flex="1"
              minH="0"
              opacity={resultsOpen ? 1 : 0}
              transition="opacity 0.35s ease-in-out 0.1s"
            >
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
          </GridItem>
        </Grid>
      </Box>

      <Modal
        isCentered
        isOpen={isOpenProfile}
        onClose={handleCloseProfile}
        size={"md"}
      >
        <ModalOverlay bgColor={"#22274C80"} />
        <ModalContent
          borderRadius={"30px"}
          bgColor={"#FFFFFFBF"}
          backdropFilter={"blur(40px)"}
          box-shadow={`0px 33px 72px 0px #0000001A,

0px 132px 132px 0px #00000017,

0px 296px 178px 0px #0000000D,

0px 526px 210px 0px #00000003,

0px 822px 230px 0px #00000000,`}
        >
          {/* <ModalCloseButton /> */}
          <Box as="form" onSubmit={handleSubmitProfile(handleUpload)}>
            <ModalBody>
              <VStack
                spacing={"16px"}
                w={"100%"}
                position={"relative"}
                py={"10px"}
              >
                <Box
                  position={"relative"}
                  w={"175px"}
                  h={"175px"}
                  borderRadius={"full"}
                  overflow={"hidden"}
                >
                  <Box
                    position={"absolute"}
                    bottom={"0px"}
                    left={"0px"}
                    right={"0px"}
                    h={"35px"}
                    filter={"blur(3px)"}
                    zIndex={"999"}
                    bgGradient={
                      "linear(0deg, rgba(54, 71, 179, 0.8) 15.25%, rgba(120, 127, 173, 0.23) 100%)"
                    }
                  />
                  <input
                    type="file"
                    id="hiddenFileInput"
                    style={{ display: "none" }}
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      setFileSelected(file);
                      const url = URL.createObjectURL(file);
                      setPreviewUrl(url);
                    }}
                  />
                  <Icon
                    fontSize={"25px"}
                    color={"white"}
                    position={"absolute"}
                    left={"50%"}
                    transform={"translateX(-50%)"}
                    bottom={"6px"}
                    zIndex={9999}
                    cursor={"pointer"}
                    onClick={() =>
                      document.getElementById("hiddenFileInput").click()
                    }
                  >
                    <TbCameraFilled />
                  </Icon>
                  <Avatar
                    height={"100%"}
                    width={"100%"}
                    borderWidth={"6px"}
                    borderColor={"#F9C96D"}
                    src={profileImage}
                  />
                </Box>
                <Stack
                  w={"100%"}
                  alignItems={"start"}
                  justifyContent={"start"}
                  fontFamily={"iransans"}
                >
                  <Text
                    color={"#3646B3"}
                    fontSize={"12px"}
                    fontWeight={"700"}
                    fontFamily={"iransans"}
                    ps={"10px"}
                  >
                    مشخصات فردی
                  </Text>

                  <InputGroup>
                    <Box w={"100%"}>
                      <Box
                        as={Input}
                        textIndent={"20px"}
                        {...registerProfile("first_name", {
                          required: "نام الزامی است",
                        })}
                        placeholder="نام و نام خانوادگی"
                        bgColor={"#F3F3F3"}
                        borderRadius={"10px"}
                        p={"12px"}
                        w={"100%"}
                        border={"none"}
                        fontFamily={"iransans"}
                        fontSize={"12px"}
                        backdropFilter={"blur(18px)"}
                        sx={profileInputSx}
                        transition={"all 0.5s"}
                      />
                      {errorsProfile.first_name && (
                        <Text color="red" fontSize={"10px"} mt={"2px"}>
                          {errorsProfile.first_name.message}
                        </Text>
                      )}
                    </Box>
                    <InputLeftElement height={"39px"}>
                      <LuUserPen />
                    </InputLeftElement>
                  </InputGroup>

                  <InputGroup>
                    <Box w={"100%"}>
                      <Box
                        as={Input}
                        textIndent={"20px"}
                        {...registerProfile("username", {
                          required: "نام کاربری الزامی است",
                        })}
                        placeholder="نام کاربری"
                        bgColor={"#F3F3F3D9"}
                        borderRadius={"10px"}
                        p={"12px"}
                        w={"100%"}
                        height={"39px"}
                        border={"none"}
                        fontFamily={"iransans"}
                        fontSize={"12px"}
                        backdropFilter={"blur(18px)"}
                        sx={profileInputSx}
                      />
                      {errorsProfile.username && (
                        <Text color="red" fontSize={"10px"} mt={"2px"}>
                          {errorsProfile.username.message}
                        </Text>
                      )}
                    </Box>
                    <InputRightElement
                      height={"39px"}
                      color={"#000000"}
                      opacity={"50%"}
                      fontSize={"16px"}
                    >
                      <Text
                        color={"#333333"}
                        fontSize={"12px"}
                        fontWeight={"700"}
                        fontFamily={"iransans"}
                        dir="ltr"
                      >
                        @
                      </Text>
                    </InputRightElement>
                    <InputLeftElement height={"39px"}>
                      <BsPostcardFill />
                    </InputLeftElement>
                  </InputGroup>

                  <InputGroup>
                    <Box w={"100%"}>
                      <Box
                        as="input"
                        textIndent={"20px"}
                        {...registerProfile("email", {
                          required: "ایمیل الزامی است",
                          pattern: {
                            value: /^\S+@\S+$/i,
                            message: "ایمیل نامعتبر است",
                          },
                        })}
                        placeholder="ایمیل"
                        bgColor={"#F3F3F3D9"}
                        borderRadius={"10px"}
                        p={"12px"}
                        height={"39px"}
                        w={"100%"}
                        border={"none"}
                        fontFamily={"iransans"}
                        fontSize={"12px"}
                        backdropFilter={"blur(18px)"}
                        sx={profileInputSx}
                      />
                      {errorsProfile.email && (
                        <Text color="red" fontSize={"10px"} mt={"2px"}>
                          {errorsProfile.email.message}
                        </Text>
                      )}
                    </Box>
                    <InputLeftElement height={"39px"}>
                      <MdOutlineEmail />
                    </InputLeftElement>
                  </InputGroup>

                  <PhoneInput
                    fullNumber={profileFullNumber}
                    setFullNumber={setProfileFullNumber}
                    onValidityChange={setProfilePhoneValid}
                    initialValue={initialPhone}
                    variant="profile"
                    placeholder="شماره کاربر"
                    sx={profileInputSx}
                  />

                  <InputGroup>
                    <InputLeftElement height={"39px"}>
                      <SiComma />
                    </InputLeftElement>
                    <Textarea
                      bgColor={"#F3F3F3D9"}
                      borderRadius={"10px"}
                      placeholder={"بیوگرافی"}
                      backdropFilter={"blur(15px)"}
                      sx={profileInputSx}
                      textIndent={"20px"}
                      _hover={{
                        color: "#FFFFFF",
                      }}
                      resize={"none"}
                      h={"108px"}
                    />
                  </InputGroup>
                </Stack>

                <Stack
                  w={"100%"}
                  alignItems={"start"}
                  justifyContent={"start"}
                  fontFamily={"iransans"}
                  spacing={"4px"}
                  my={"10px"}
                >
                  <Text
                    color={"#3646B3"}
                    fontSize={"12px"}
                    fontWeight={"700"}
                    fontFamily={"iransans"}
                    ps={"10px"}
                  >
                    امنیت
                  </Text>

                  <InputGroup>
                    <Box w={"100%"}>
                      <Box
                        as="input"
                        type="password"
                        name="password"
                        autoComplete="current-password"
                        textIndent={"20px"}
                        placeholder="رمز عبور"
                        bgColor={"#F3F3F3D9"}
                        borderRadius={"10px"}
                        p={"12px"}
                        height={"39px"}
                        w={"100%"}
                        border={"none"}
                        fontFamily={"iransans"}
                        fontSize={"12px"}
                        backdropFilter={"blur(18px)"}
                        sx={profileInputSx}
                      />
                    </Box>
                    <InputLeftElement height={"39px"}>
                      <MdOutlineLock />
                    </InputLeftElement>
                    <InputRightElement w={"64px"} height={"39px"}>
                      <Button
                        type="button"
                        h={"18px"}
                        w={"44px"}
                        minW={"44px"}
                        fontSize={"7.21px"}
                        bgColor={"#3646B333"}
                        color={"#3646B3"}
                        borderRadius={"6px"}
                        p={"0"}
                        _hover={{ bgColor: "#3646B333" }}
                        onClick={onOpenChangePassword}
                      >
                        تغییر
                      </Button>
                    </InputRightElement>
                  </InputGroup>
                </Stack>

                <HStack
                  w={"100%"}
                  justifyContent={"space-between"}
                  fontFamily={"iransans"}
                >
                  <Button
                    leftIcon={<IoMdClose fontSize={"20px"} />}
                    boxShadow="0px 6.06px 11.36px 0px #0000001C"
                    w={"100%"}
                    borderRadius={"15px"}
                    h={"39px"}
                    bgColor={"#3646B333"}
                    color={"#3646B3"}
                    fontSize={"12px"}
                    fontWeight={"800"}
                    onClick={handleCloseProfile}
                  >
                    حذف تغییرات
                  </Button>
                  <Button
                    leftIcon={<IoCheckmark fontSize={"20px"} />}
                    boxShadow="0px 6.06px 11.36px 0px #0000001C"
                    w={"100%"}
                    borderRadius={"15px"}
                    h={"39px"}
                    bgColor={"#3646B3"}
                    fontSize={"12px"}
                    fontWeight={"800"}
                    type="submit"
                    isLoading={isSubmittingProfile || isLoadingUpdateProfile}
                  >
                    ذخیره
                  </Button>
                </HStack>
              </VStack>
            </ModalBody>
          </Box>
        </ModalContent>
      </Modal>

      <Modal
        isCentered
        isOpen={isOpenChangePassword}
        onClose={onCloseChangePassword}
        size={"md"}
      >
        <ModalOverlay bgColor={"#22274C80"} />
        <ModalContent
          borderRadius={"30px"}
          bgColor={"#FFFFFFBF"}
          backdropFilter={"blur(40px)"}
          box-shadow={`0px 33px 72px 0px #0000001A,

0px 132px 132px 0px #00000017,

0px 296px 178px 0px #0000000D,

0px 526px 210px 0px #00000003,

0px 822px 230px 0px #00000000,`}
        >
          <ModalCloseButton />
          <Box as="form" onSubmit={handleSubmitPassword(handleChangePassword)}>
            <ModalBody>
              <VStack spacing={"16px"} w={"100%"} py={"10px"}>
                <Text
                  color={"#3646B3"}
                  fontSize={"16px"}
                  fontWeight={"900"}
                  fontFamily={"iransans"}
                >
                  تغییر رمز عبور
                </Text>

                <InputGroup>
                  <Box w={"100%"}>
                    <Box
                      as="input"
                      type={showNewPassword ? "text" : "password"}
                      textIndent={"20px"}
                      {...registerPassword("password", {
                        required: "رمز عبور جدید الزامی است",
                        minLength: {
                          value: 6,
                          message: "رمز عبور حداقل باید ۶ کاراکتر باشد",
                        },
                      })}
                      placeholder="رمز عبور جدید"
                      bgColor={"#F3F3F3D9"}
                      borderRadius={"10px"}
                      p={"12px"}
                      height={"39px"}
                      w={"100%"}
                      border={"none"}
                      fontFamily={"iransans"}
                      fontSize={"12px"}
                      backdropFilter={"blur(18px)"}
                      sx={profileInputSx}
                    />
                    {errorsPassword.password && (
                      <Text color="red" fontSize={"10px"} mt={"2px"}>
                        {errorsPassword.password.message}
                      </Text>
                    )}
                  </Box>
                  <InputLeftElement>
                    <MdOutlineLock />
                  </InputLeftElement>
                  <InputRightElement
                    cursor="pointer"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                  >
                    <Icon
                      as={showNewPassword ? GoEye : GoEyeClosed}
                      color="#B7B7B7"
                    />
                  </InputRightElement>
                </InputGroup>

                <InputGroup>
                  <Box w={"100%"}>
                    <Box
                      as="input"
                      type={showRepeatPassword ? "text" : "password"}
                      textIndent={"20px"}
                      {...registerPassword("re_password", {
                        required: "تکرار رمز عبور الزامی است",
                        validate: (value) =>
                          value === getValuesPassword("password") ||
                          "تکرار رمز عبور یکسان نیست",
                      })}
                      placeholder="تکرار رمز عبور"
                      bgColor={"#F3F3F3D9"}
                      borderRadius={"10px"}
                      p={"12px"}
                      height={"39px"}
                      w={"100%"}
                      border={"none"}
                      fontFamily={"iransans"}
                      fontSize={"12px"}
                      backdropFilter={"blur(18px)"}
                      sx={profileInputSx}
                    />
                    {errorsPassword.re_password && (
                      <Text color="red" fontSize={"10px"} mt={"2px"}>
                        {errorsPassword.re_password.message}
                      </Text>
                    )}
                  </Box>
                  <InputLeftElement>
                    <MdOutlineLock />
                  </InputLeftElement>
                  <InputRightElement
                    cursor="pointer"
                    onClick={() => setShowRepeatPassword(!showRepeatPassword)}
                  >
                    <Icon
                      as={showRepeatPassword ? GoEye : GoEyeClosed}
                      color="#B7B7B7"
                    />
                  </InputRightElement>
                </InputGroup>

                <Button
                  leftIcon={<IoCheckmark fontSize={"20px"} />}
                  boxShadow="0px 6.06px 11.36px 0px #0000001C"
                  w={"100%"}
                  borderRadius={"15px"}
                  h={"39px"}
                  bgColor={"#3646B3"}
                  color={"white"}
                  fontSize={"12px"}
                  fontWeight={"800"}
                  type="submit"
                  isLoading={isSubmittingPassword || isLoadingChangePassword}
                >
                  ذخیره
                </Button>
              </VStack>
            </ModalBody>
          </Box>
        </ModalContent>
      </Modal>
    </MainLayout>
  );
}
