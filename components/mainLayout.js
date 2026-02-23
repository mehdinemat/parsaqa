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
    setIsUserLogin(!!localStorage.getItem("token"));
  }, []);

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

  const handleProfileLink = (link) => {
    router.push(link);
  };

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
      {(showMenu || menuDefault) && (
        <Box
          as={Stack}
          position="fixed" // 👈 Make it fixed
          top={0}
          left={0}
          zIndex={999} // 👈 Ensure it stays on top
          width="100%"
          height={{ base: "60px", md: "80px" }}
          alignItems={"center"}
          justifyContent={"center"}
          bg="#FFFFFF80" // 👈 semi-transparent background
          backdropFilter="blur(38.2px)" // 👈 blur effect
          p={2}
          px={{ base: 0, mode: 4 }}
        >
          <HStack
            maxW="container.xl"
            justifyContent={"space-between"}
            w={"100%"}
          >
            <HStack>
              <Image
                src="/headerparsalogo2.png"
                width={{ base: "16px", md: "29px" }}
                height={{ base: "23px", md: "42px" }}
                ml={"5px"}
                onClick={(e) => router.push("/")}
                cursor={"pointer"}
              />
              <Image
                src="/headerlogo2.png"
                width={{ base: "56px", md: "100px" }}
                height={{ base: "23px", md: "41px" }}
                onClick={(e) => router.push("/")}
                cursor={"pointer"}
              />
            </HStack>
            <HStack>
              <Box
                position="relative"
                cursor="pointer"
                borderRadius={{ base: "10px", md: "15px" }}
                overflow="hidden"
                role="group"
                ml={"10px"}
                h={{ base: "30px", md: "60px" }}
                alignItems={"center"}
                justifyContent={"center"}
                onClick={(e) => router.push("/new_question")}
              >
                <Box
                  position="absolute"
                  top={0}
                  left={0}
                  width="0" // default: no background
                  height="100%"
                  bgColor="#EBEDF8"
                  transition="width 0.4s ease" // collapse smoothly on leave
                  _groupHover={{
                    width: "100%", // appear instantly on hover
                    transition: "none", // no animation on hover enter
                  }}
                  zIndex={0}
                />
                <Button
                  color={"#3646B3"}
                  borderRadius={"10px"}
                  h={{ base: "30px", md: "60px" }}
                >
                  {t("ask_your_question")}
                </Button>
              </Box>
              <Box height="60px" display="flex" alignItems="center" ml={"0px"}>
                {!showInput ? (
                  <Icon
                    as={CiSearch}
                    color={"#3646B3"}
                    fontSize={{ base: "20px", md: "29px" }}
                    style={{ marginLeft: "20px", cursor: "pointer" }}
                    onClick={() => setShowInput(true)}
                  />
                ) : (
                  <InputGroup
                    width={{ base: "180px", md: "490px" }}
                    height={{ base: "30px", md: "60px" }}
                    ref={inputRef}
                  >
                    <Input
                      border="1px"
                      borderColor="#3647b381"
                      width={{ base: "180px", md: "490px" }}
                      height={{ base: "30px", md: "60px" }}
                      placeholder="جستجو..."
                      bg="white"
                      borderRadius="10px"
                      {...registerSearch("search")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleClickSearch();
                        }
                      }}
                      _focus={{ borderColor: "blue.400" }}
                    />
                    <InputRightElement
                      height={{ base: "30px", md: "60px" }}
                      ml={{ base: "0px", md: "16px" }}
                    >
                      <Icon
                        as={CiSearch}
                        cursor="pointer"
                        onClick={handleClickSearch}
                        fontSize={{ base: "20px", md: "30px" }}
                        color="#3646B3"
                      />
                    </InputRightElement>
                  </InputGroup>
                )}
              </Box>
              {!isUserLogin ? (
                <HStack
                  cursor="pointer"
                  onClick={() => router.push("/login")}
                  role="group" // 👈 important: allows child hover detection
                  _hover={{ bgColor: "#3646B31A", width: "173px" }}
                  alignItems={"center"}
                  justifyContent={"center"}
                  height={"60px"}
                  width={"fit-content"}
                  borderRadius={"15px"}
                >
                  <Text
                    fontFamily="iransans"
                    fontWeight="500"
                    fontSize="20px"
                    color="#3646B3"
                    display={"none"} // hidden initially
                    transform="translateX(-10px)" // slight left offset
                    transition="all 0.3s ease"
                    _groupHover={{
                      display: "flex",
                      transform: "translateX(0)", // slide in
                    }}
                  >
                    {t("log_sub")}
                  </Text>

                  <Image
                    src="/headerpersonlogo.png"
                    height={{ base: "15px", md: "29px" }}
                    width={{ base: "15px", md: "28px" }}
                  />
                </HStack>
              ) : (
                <Avatar
                  fontSize={"46px"}
                  src={`https://minio.aiparsa.ir/parsaqa/${dataMe?.data?.[0]?.profile_image_url}`}
                  onClick={(e) => router.replace("/dashboard/profile")}
                  cursor={"pointer"}
                />
              )}

              <Menu
                isOpen={isOpen2}
                onOpen={() => setIsOpen2(true)}
                onClose={() => setIsOpen2(false)}
                placement="bottom-end"
              >
                <MenuButton as={Button}>
                  <AnimatePresence mode="wait" initial={false}>
                    <MotionBox1
                      key={isOpen2 ? "close" : "menu"}
                      initial={{ rotate: 0, opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.25 }}
                    >
                      {isOpen2 ? (
                        <IconButton
                          icon={<TfiClose size={"20px"} />}
                          color={"#3646B3"}
                        />
                      ) : (
                        <Image
                          src="/headermenu.png"
                          height={{ base: "27px", md: "49px" }}
                          width={{ base: "27px", md: "45px" }}
                          mr={{ base: "5px", md: "20px" }}
                        />
                      )}
                    </MotionBox1>
                  </AnimatePresence>
                </MenuButton>

                <AnimatePresence>
                  {isOpen2 && (
                    <MotionMenuList
                      // 👇 animation
                      initial={{ opacity: 0, height: "0px" }}
                      animate={{ opacity: 1, height: "fit-content" }}
                      exit={{ opacity: 0, height: "0px" }}
                      transition={{ duration: 1.6, ease: "easeInOut" }}
                      // 👇 your original Chakra UI props
                      bgColor={"#EBEDF8E5"}
                      padding={"12px"}
                      w={"237px"}
                      h={"289px"}
                      backdropFilter="blur(27.6px)"
                      boxShadow={`
              0px 14px 30px 0px #0000001A,
              0px 54px 54px 0px #00000017,
              0px 122px 73px 0px #0000000D,
              0px 216px 86px 0px #00000003,
              0px 338px 95px 0px #00000000
            `}
                      borderRadius={"30px"}
                    >
                      <MenuItem
                        _hover={{ bgColor: "#3646B333" }}
                        borderRadius="15px"
                        bgColor="#3646B30D"
                        my="5px"
                        h="35px"
                        onClick={() =>
                          handleProfileLink(
                            isUserLogin ? "/dashboard/profile" : "/login",
                          )
                        }
                      >
                        {isUserLogin ? "پروفایل" : "ورود/ثبت‌نام"}
                      </MenuItem>
                      <MenuItem
                        _hover={{ bgColor: "#3646B333" }}
                        borderRadius="15px"
                        bgColor="#3646B30D"
                        my="5px"
                        h="35px"
                      >
                        منابع و مراجع
                      </MenuItem>
                      <MenuItem
                        _hover={{ bgColor: "#3646B333" }}
                        borderRadius="15px"
                        bgColor="#3646B30D"
                        my="5px"
                        h="35px"
                        // onClick={installPWA}
                      >
                        اخبار
                      </MenuItem>
                      <MenuItem
                        _hover={{ bgColor: "#3646B333" }}
                        borderRadius="15px"
                        bgColor="#3646B30D"
                        my="5px"
                        h="35px"
                      >
                        کاربران
                      </MenuItem>
                      <MenuItem
                        _hover={{ bgColor: "#3646B333" }}
                        borderRadius="15px"
                        bgColor="#3646B30D"
                        my="5px"
                        h="35px"
                      >
                        پشتیبانی و راه ارتباطی
                      </MenuItem>
                      {isUserLogin && (
                        <MenuItem
                          _hover={{ bgColor: "#3646B333" }}
                          borderRadius="15px"
                          bgColor="#3646B30D"
                          my="5px"
                          h="35px"
                          onClick={() => handleExit()}
                        >
                          خروج از حساب کاربری
                        </MenuItem>
                      )}
                    </MotionMenuList>
                  )}
                </AnimatePresence>
              </Menu>
            </HStack>
          </HStack>
        </Box>
      )}
      {/* header */}
      <HStack
        height={"calc( 100vh )"}
        w={"100%"}
        gap={0}
        alignItems={"start"}
        overflowY={"scroll"}
        ref={scrollContainerRef}
        scrollSnapType="y mandatory"
        scrollBehavior="smooth"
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
          <Stack
            w={"100%"}
            bg="#F7F7F7"
            alignItems={"center"}
            scrollSnapAlign="start"
          >
            <Box
              maxW="container.xl"
              as="footer"
              textAlign="center"
              bg="#F7F7F7"
              w="100%"
              alignItems={"center"}
              justifyContent={"center"}
              mx="auto"
              p={"20px"}
              pt={"50px"}
              pb={"30px"}
            >
              <Stack
                direction={{ base: "column", md: "row" }}
                height={"100%"}
                alignItems={"start"}
                justifyContent={"space-between"}
                gap={"40px"}
              >
                <VStack
                  alignItems={"start"}
                  gap={"20px"}
                  height={"100%"}
                  w={"100%"}
                >
                  <Flex
                    flexDir={{ base: "row", md: "column" }}
                    gap={"10px"}
                    alignItems={"center"}
                  >
                    <Image src="/question.png" width={"51px"} height={"72px"} />
                    <Image
                      src="/parsaheader.png"
                      width={"118px"}
                      height={"48px"}
                    />
                  </Flex>
                  <Text
                    w={"326px"}
                    fontSize={"16px"}
                    textAlign={"justify"}
                    color={"#333333"}
                    letterSpacing={"-3%"}
                    width={{ base: "100%", md: "fit-content" }}
                  >
                    {t("footer_parsa_info")}
                  </Text>
                </VStack>

                <VStack w={"100%"} height={"100%"}>
                  <VStack
                    alignItems={"start"}
                    gap={"20px"}
                    height={"100%"}
                    w={"100%"}
                  >
                    <Text
                      color={"#3646B3"}
                      fontSize={"22px"}
                      fontWeight={"bold"}
                      fontFamily={"morabba"}
                    >
                      {t("parsa")}
                    </Text>
                    <UnorderedList
                      width={"100%"}
                      display="grid"
                      gridTemplateColumns="repeat(2, 1fr)" // 🔥 two columns
                      gap="10px" // spacing between items
                      textAlign="start"
                      sx={{
                        li: {
                          color: "black",
                          "::marker": {
                            color: "#29CCCC", // custom bullet color
                          },
                        },
                      }}
                    >
                      <ListItem
                        cursor="pointer"
                        onClick={() => handleFooterLink("/")}
                      >
                        {t("home")}
                      </ListItem>
                      <ListItem
                        cursor="pointer"
                        onClick={() => handleFooterLink("/users")}
                      >
                        کاربران
                      </ListItem>
                      <ListItem
                        cursor="pointer"
                        onClick={() => handleFooterLink("/source_reference")}
                      >
                        منابع و مراجع
                      </ListItem>
                      <ListItem
                        cursor="pointer"
                        onClick={() => handleFooterLink("/")}
                      >
                        اخبار
                      </ListItem>
                      <ListItem
                        cursor="pointer"
                        onClick={() => handleFooterLink("/aboutus")}
                      >
                        {t("about_us")}
                      </ListItem>
                      {/* add more items */}
                    </UnorderedList>
                  </VStack>
                  <Flex
                    flexDir={{ base: "column", md: "row" }}
                    alignItems={"start"}
                    justifyContent={"start"}
                    w={"100%"}
                    mb={{ base: "10px", md: "none" }}
                  >
                    <Text
                      color={"#3646B3"}
                      fontSize={"22px"}
                      fontWeight={"bold"}
                      fontFamily={"morabba"}
                      width={"fit-content"}
                      mb={{ base: "10px", md: "none" }}
                    >
                      {t("social_media")}
                    </Text>
                    <HStack gap={"20px"}>
                      <IconButton
                        icon={
                          <IoLogoTwitter color="#29CCCC" fontSize={"20px"} />
                        }
                        boxShadow={`
                        0px 2px 4px 0px #0000000D,
                        0px 8px 8px 0px #0000000A,
                        0px 18px 11px 0px #00000008,
                        0px 32px 13px 0px #00000003,
                        0px 50px 14px 0px #00000000
                      `}
                      />
                      <IconButton
                        icon={
                          <IoLogoInstagram color="#29CCCC" fontSize={"20px"} />
                        }
                        boxShadow={`
                        0px 2px 4px 0px #0000000D,
                        0px 8px 8px 0px #0000000A,
                        0px 18px 11px 0px #00000008,
                        0px 32px 13px 0px #00000003,
                        0px 50px 14px 0px #00000000
                      `}
                      />
                      <IconButton
                        icon={<FaTelegram color="#29CCCC" fontSize={"20px"} />}
                        boxShadow={`
                        0px 2px 4px 0px #0000000D,
                        0px 8px 8px 0px #0000000A,
                        0px 18px 11px 0px #00000008,
                        0px 32px 13px 0px #00000003,
                        0px 50px 14px 0px #00000000
                      `}
                      />
                    </HStack>
                  </Flex>
                </VStack>

                <VStack
                  alignItems={"start"}
                  gap={"20px"}
                  height={"fit-content"}
                  w={"fit-content"}
                  minW={"348px"}
                  border={"1px"}
                  borderColor={"#3646B3"}
                  borderRadius={"15px"}
                  position={"relative"}
                  padding={"20px"}
                >
                  <Text
                    color={"#3646B3"}
                    bgColor={"#F7F7F7"}
                    px={"10px"}
                    fontSize={"22px"}
                    fontWeight={"700"}
                    fontFamily={"morabba"}
                    position={"absolute"}
                    top={"-20px"}
                    right={"12px"}
                  >
                    پشتیبانی و راه ارتباطی
                  </Text>
                  <HStack alignItems={"center"} textAlign={"start"} mt={"20px"}>
                    <IconButton
                      icon={<IoLocation color="#29CCCC" fontSize={"20px"} />}
                    />
                    <Text fontSize={"18px"} dir="ltr">
                      09139751660
                    </Text>
                  </HStack>
                  <HStack>
                    <IconButton
                      icon={<IoCall color="#29CCCC" fontSize={"20px"} />}
                    />
                    <Text fontSize={"18px"}>hamta.ai.company@gmail.com</Text>
                  </HStack>

                  <Grid
                    templateColumns={{ base: "repeat(2, 1fr)" }}
                    bgColor={"#3646B333"}
                    height={"46px"}
                    borderRadius={"9px"}
                    alignItems={"center"}
                    justifyContent={"center"}
                    width={"308px"}
                    padding={"8px"}
                  >
                    <GridItem>
                      <Text fontWeight={"600"} fontSize={"14px"}>
                        پشتیبانی و رفع مشکلات
                      </Text>
                    </GridItem>
                    <GridItem
                      padding={"5px"}
                      bgColor={"#3646B3"}
                      borderRadius={"4px"}
                    >
                      <Text
                        color={"white"}
                        fontWeight={"600"}
                        fontSize={"14px"}
                      >
                        ثبت تیکت
                      </Text>
                    </GridItem>
                  </Grid>
                </VStack>
              </Stack>
            </Box>
          </Stack>

          <Box
            as="footer"
            bg="gray.200"
            color={"white"}
            p={4}
            textAlign="center"
            w={"100%"}
            bgColor={"#3646B3"}
          >
            تمامی حقوق این وبسایت متعلق به موسسه هوش مصنوعی و تمدن اسلامی (همتا)
            است.
          </Box>
        </VStack>
      </HStack>

      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalCloseButton />
          <ModalBody>
            <Grid templateColumns="repeat(2, 1fr)" gap={"2px"} w={"100%"}>
              <GridItem>
                <VStack>
                  <Text>جستجوی پیشرفته</Text>
                  <Text>نتایج دقیق‌تر و مرتبط‌تر با جستجوی پیشرفته</Text>
                </VStack>
              </GridItem>
              <GridItem></GridItem>
            </Grid>
          </ModalBody>

          <ModalFooter>
            <Button colorScheme="blue" mr={3} onClick={onClose}>
              Close
            </Button>
            <Button variant="ghost">Secondary Action</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </VStack>
  );
};

export default MainLayout;
