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
  useToast,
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
import { useUser } from "@/context/UserContext";
import Footer from "./home/footer";
import SideHeader from "./home/sideHeader";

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
  footer = true,
}) => {
  const { t } = useTranslation();
  const [isOpen2, setIsOpen2] = useState(false);

  const [showMenu, setShowMenu] = useState(false);

  const toast = useToast();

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
      container.style.overflowY = "scroll";
      container.style.height = "100vh";
    }
  }, [lockScroll]);

  const handleExit = () => {
    localStorage.removeItem("token");
    setIsUserLogin(false);
    router.replace("/");
    toast({
      position: "top",
      duration: 3000,
      isClosable: true,
      render: () => (
        <Box
          bg="#2EB8B8"
          color="white"
          p={4}
          borderRadius="50px"
          height={"52px"}
          width={"250px"}
        >
          <HStack alignItems={"center"} justifyContent={"center"}>
            <svg
              width="27"
              height="26"
              viewBox="0 0 27 26"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M21.1614 18V11.3333C21.1614 7.24 18.9748 3.81333 15.1614 2.90667V2C15.1614 0.893333 14.2548 0 13.1481 0C12.0414 0 11.1614 0.893333 11.1614 2V2.90667C7.33476 3.81333 5.16143 7.22667 5.16143 11.3333V18L3.42809 19.72C2.58809 20.56 3.17476 22 4.36143 22H21.9214C23.1081 22 23.7081 20.56 22.8681 19.72L21.1614 18ZM13.1481 26C14.6148 26 15.8148 24.8 15.8148 23.3333H10.4814C10.4814 24.0406 10.7624 24.7189 11.2625 25.219C11.7626 25.719 12.4409 26 13.1481 26ZM6.18809 2.97333C6.74809 2.46667 6.76143 1.6 6.2281 1.06667C5.98295 0.822738 5.65261 0.683601 5.30682 0.678626C4.96102 0.67365 4.62682 0.803225 4.37476 1.04C2.04777 3.16142 0.510454 6.0104 0.0147613 9.12C-0.105239 9.93333 0.521428 10.6667 1.34809 10.6667C1.98809 10.6667 2.54809 10.2 2.65476 9.56C3.04769 7.026 4.29427 4.7022 6.18809 2.97333ZM21.9614 1.04C21.4281 0.546667 20.6014 0.56 20.0948 1.06667C19.5614 1.6 19.5881 2.45333 20.1348 2.96C21.9748 4.65333 23.2681 6.96 23.6681 9.54667C23.7614 10.1867 24.3214 10.6533 24.9748 10.6533C25.7881 10.6533 26.4281 9.92 26.2948 9.10667C25.7881 5.94667 24.2281 3.13333 21.9614 1.04Z"
                fill="white"
              />
            </svg>
            <Text
              textShadow="
                0px 1px 3px #00000026,
                0px 5px 5px #00000021,
                0px 11px 7px #00000014,
                0px 20px 8px #00000005,
                0px 31px 9px #00000000
              "
              fontSize={"17px"}
              fontWeight={"800"}
            >
              خروج
            </Text>
          </HStack>
        </Box>
      ),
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
    <VStack
      minHeight="100vh"
      w={"100%"}
      alignItems={"start"}
      gap={0}
      position={"relative"}
    >
      {/* header */}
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
      />
      {/* header */}
      <HStack
        height={"calc( 100vh )"}
        w={"100%"}
        gap={0}
        alignItems={"start"}
        overflowY={"scroll"}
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
  );
};

export default MainLayout;
