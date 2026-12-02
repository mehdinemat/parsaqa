import {
  Avatar,
  Box,
  Button,
  chakra,
  Flex,
  Grid,
  GridItem,
  HStack,
  Icon,
  IconButton,
  Image,
  Input,
  InputGroup,
  InputRightElement,
  ListItem,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalOverlay,
  Stack,
  Text,
  UnorderedList,
  useDisclosure,
  useOutsideClick,
  VStack,
} from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import _ from "lodash";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { CiSearch } from "react-icons/ci";
import { FaTelegram } from "react-icons/fa";
import { IoLogoInstagram, IoLogoTwitter } from "react-icons/io";
import { IoCall, IoLocation } from "react-icons/io5";
import { TfiClose } from "react-icons/tfi";
import { StringParam, useQueryParams, withDefault } from "use-query-params";
import { installPWA } from "./utils/pwa";
import { isRtlLocale } from "@/components/lib/localeDirection";
import { useUser } from "@/context/UserContext";
import { useCustomToast } from "@/components/toast";
import Footer from "./home/footer";
import SideHeader from "./home/sideHeader";
import { ChatProvider } from "@/context/ChatContext";

const menuList = [
  // {
  //   title: "برچسب ها",
  //   t_title: "header_tags",
  // },
  {
    title: "کاربران",
    t_title: "header_users",
    link: "users",
  },
  {
    title: "محصولات",
    t_title: "header_products",
    link: "products",
  },
  // {
  //   title: "دیدگاه ها",
  //   link: "users",
  //   t_title: "header_users",
  // },
  // {
  //   title: "کاربران",
  //   link: "products",
  //   t_title: "header_products",
  // },
];

// const menuList = [
//   {
//     title: "داشبورد",
//     t_title: "header_dashboard",
//   },
//   {
//     title: "سوالات",
//     t_title: "header_questions",
//   },
//   {
//     title: "پاسخ ها",
//     t_title: "header_answers",
//   },
//   {
//     title: "دیدگاه ها",
//     link: "users",
//     t_title: "header_users",
//   },
//   {
//     title: "کاربران",
//     link: "products",
//     t_title: "header_products",
//   },
// ];

const MotionMenuList = chakra(motion(MenuList));
const MotionBox1 = motion.div;

const MainLayout = ({
  children,
  questionsRef,
  menuDefault = false,
  setIsUserLogin,
  isUserLogin,
  lockScroll,
  scrollToSection,
  // صفحه‌هایی که هدر ثابت مخصوص خودشان را دارند (مثل صفحه اصلی) می‌توانند این
  // هدر ثابت پیش‌فرض را غیرفعال کنند تا دو هدر روی هم نیفتند
  hideSideHeader = false,
  footer = true,
}) => {
  const { t } = useTranslation();
  const [isOpen2, setIsOpen2] = useState(false);

  const [showMenu, setShowMenu] = useState(false);

  const showToast = useCustomToast();

  const router = useRouter();
  const { locale, asPath, query } = router;

  const [filters, setFilters] = useQueryParams({
    search: withDefault(StringParam, ""),
  });

  const [search, setSearch] = useState("");

  const [hideHeaderButton, setHideHeaderButton] = useState(false);
  const scrollContainerRef = useRef(null);

  const [activePath, setActivePath] = useState(0);
  const [isSticky, setIsSticky] = useState(false);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [showInput, setShowInput] = useState(false);

  const { dataMe } = useUser();

  const inputRef = useRef(null);

  const isChatPage =
    router.pathname === "/chat" || router.pathname === "/profile";

  // const [historyType, setHistoryType] = useState(false);

  const {
    register: registerSearch,
    setValue: setValueSearch,
    reset,
    watch: watchSearch,
  } = useForm();

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleScroll = () => {
    const scrollTop = window.scrollY;
    const sidebar = document.getElementById("rightSidebar");
    const sidebarOffsetTop = sidebar?.offsetTop;

    if (scrollTop >= sidebarOffsetTop) {
      setIsSticky(true);
    } else {
      setIsSticky(false);
    }
  };

  const handleClickSearch = () => {
    const value = watchSearch("search");

    const newFilters = {
      search_type: "search",
      search: value,
      type: undefined,
    };

    // update query params
    setFilters(newFilters);

    // force navigation to '/'
    router.push({
      pathname: "/",
      query: newFilters,
    });
  };

  useEffect(() => {
    setActivePath(
      _.includes(router.asPath.toLowerCase(), "admin_dashboard")
        ? 2
        : _.includes(router.asPath.toLowerCase(), "dashboard")
          ? 1
          : 0,
    );
  }, [router]);

  useEffect(() => {
    if (setIsUserLogin) {
      setIsUserLogin(!!localStorage.getItem("token"));
    }
  }, [setIsUserLogin]);
  const handleFooterLink = (link) => {
    router.push(link);
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const screenHeight = window.innerHeight; // 👈 user’s screen height
    const handleScroll = () => {
      const scrollY = container.scrollTop;

      setHideHeaderButton(scrollY >= screenHeight * 0.4);

      setShowMenu(scrollY >= screenHeight);
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    if (lockScroll) {
      container.style.overflowY = "hidden";
      container.style.height = "100vh";
    } else {
      container.style.overflowY = "auto";
      container.style.height = "100vh";
    }
  }, [lockScroll]);

  const handleExit = () => {
    localStorage.removeItem("token");
    setIsUserLogin(false);
    // بعد از خروج از حساب، کاربر به صفحه اصلی هدایت می‌شود
    router.replace("/");
    console.log('salam')
    showToast({
      status: "success",
      message: t("logout_success"),
    });
  };

  useEffect(() => {
    setSearch(filters?.search);
  }, [filters?.search]);

  useOutsideClick({
    ref: inputRef,
    handler: () => setShowInput(false),
  });

  useEffect(() => {
    const container = scrollContainerRef.current;

    if (container) {
      // Sometimes you need a small delay to allow content to render
      setTimeout(() => {
        container.scrollTo({
          top: 0, // scroll to bottom
          behavior: "auto", // smooth can conflict with scroll-snap
        });
      }, 50);
    }
  }, [query?.id]);

  return (
    <ChatProvider>
      <VStack
        minHeight="100vh"
        w={"100%"}
        alignItems={"start"}
        gap={0}
        position={"relative"}
      >
        {/* header */}
        {!hideSideHeader && (
          <SideHeader
            showMenu={showMenu}
            menuDefault={menuDefault}
            showInput={showInput}
            setShowInput={setShowInput}
            inputRef={inputRef}
            registerSearch={registerSearch}
            handleClickSearch={handleClickSearch}
            isUserLogin={isUserLogin}
            dataMe={dataMe}
            isOpen2={isOpen2}
            setIsOpen2={setIsOpen2}
            handleExit={handleExit}
            scrollToSection={scrollToSection}
            isChatPage={isChatPage}
          />
        )}
        
        {/* header */}
        <HStack
          height={"calc( 100vh )"}
          w={"100%"}
          gap={0}
          alignItems={"start"}
          overflowY={"auto"}
          ref={scrollContainerRef}
          // scrollSnapType="y mandatory"
          // scrollBehavior="smooth"
        >
          {/* Main content area */}
          <VStack
            height={"calc( 100vh )"}
            w={"100%"}
            gap={0}
            scrollSnapStop="always"
            display="flex"
            flexDirection="column"
            align="stretch" // 👈 allows children to fill width
            justify="stretch"
            dir={isRtlLocale(locale) ? "rtl" : "ltr"}
          >
            {children}
            {footer && <Footer handleFooterLink={handleFooterLink} />}

            {footer && (
              <Box
                as="footer"
                bg="gray.200"
                color={"white"}
                p={4}
                textAlign="center"
                w={"100%"}
                bgColor={"#3646B3"}
              >
                {t("footer_copyright")}
              </Box>
            )}
          </VStack>
        </HStack>
      </VStack>
    </ChatProvider>
  );
};

export default MainLayout;
