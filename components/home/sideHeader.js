import {
  Avatar,
  Box,
  Button,
  chakra,
  HStack,
  Icon,
  IconButton,
  Image,
  Input,
  InputGroup,
  InputRightElement,
  Link,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Stack,
  Text,
  useBreakpointValue,
  useMediaQuery,
} from "@chakra-ui/react";
import { useTranslation } from "react-i18next";
import { CiSearch } from "react-icons/ci";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/router";
import { TfiClose } from "react-icons/tfi";
import { IoIosArrowDown } from "react-icons/io";

import MobileSideHeader from "./mobileSideHeader";
import { useEffect, useState } from "react";
import NextLink from "next/link";
import { buildAskExpertUrl, buildLoginUrl } from "@/components/lib/redirect";
import useLocaleSwitch from "@/hooks/useLocaleSwitch";
import { IoLogOut, IoNewspaper } from "react-icons/io5";
import { TbMessageReportFilled } from "react-icons/tb";
import { FaUserCircle, FaUserCog, FaUsers } from "react-icons/fa";
import { PiBooksFill } from "react-icons/pi";
import { GoHistory } from "react-icons/go";

import { isRtlLocale } from "@/components/lib/localeDirection";
import { useChat } from "@/context/ChatContext";
import useSWR from "swr";

const menuList = [
  { titleKey: "menu_home", en: "ai" },
  { titleKey: "menu_about", en: "aboutus" },
  { titleKey: "menu_features", en: "features" },
  { titleKey: "menu_resources", en: "resources" },
  { titleKey: "menu_questions", en: "questions" },
  // { titleKey: "menu_contacts", en: "contacts" },
];

const pagesMenuList = [
  { titleKey: "menu_home", path: "/" },
  { titleKey: "menu_qa", path: "/questions_filter" },
  { titleKey: "menu_about", path: "/aboutus" },
  { titleKey: "menu_resources", path: "/source_reference" },
  { titleKey: "menu_chatbot", path: "/profile" },
];

const SideHeader = ({
  showMenu,
  menuDefault,
  showInput,
  setShowInput,
  inputRef,
  registerSearch,
  handleClickSearch,
  isUserLogin,
  dataMe,
  isOpen2,
  setIsOpen2,
  handleExit,
  scrollToSection,
  isChatPage,
}) => {
  const MotionMenuList = chakra(motion(MenuList));

  const slidesToShow = useBreakpointValue({ base: 1, md: 2, lg: 4 });

  const [isBetween, setIsBetween] = useMediaQuery(
    "(min-width: 950px) and (max-width: 1450px)",
  );
  const finalSlidesToShow = isBetween ? 3 : slidesToShow;

  const MotionBox1 = motion.div;

  const { t } = useTranslation();

  const router = useRouter();
  const { historyType, setHistoryType, setMobileDrawerOpen } = useChat();

  const { locale, asPath } = router;

  const isHomePage = router.pathname === "/";

  const { localeOptions, currentLocaleLabelKey, changeLocale } =
    useLocaleSwitch();

  // 1. تعریف State برای نگهداری نام سکشن فعال
  const [activeSection, setActiveSection] = useState("ai"); // "ai" به عنوان پیش‌فرض اولین سکشن

  // 2. تنظیم IntersectionObserver برای تشخیص اسکرول
  useEffect(() => {
    const observerOptions = {
      root: null,
      // این مقدار باعث می‌شود وقتی سکشن به نزدیکی بالای صفحه (زیر هدر) رسید، فعال شود
      rootMargin: "-100px 0px -60% 0px",
      threshold: 0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    }, observerOptions);

    // مشاهده تمام سکشن‌هایی که ID دارند (مطابق با منو)
    menuList.forEach((item) => {
      const element = document.getElementById(item.en);
      if (element) {
        observer.observe(element);
      }
    });

    // پاکسازی Observer هنگام خروج از کامپوننت
    return () => {
      menuList.forEach((item) => {
        const element = document.getElementById(item.en);
        if (element) {
          observer.unobserve(element);
        }
      });
    };
  }, []); // آرایه خالی یعنی فقط یک بار هنگام لود صفحه اجرا شود

  const handleProfileLink = (link) => {
    router.push(link);
  };

  const authFetcher = (url) => {
    return axios.get(baseUrlUser + url);
  };

  // const { data: dataRole, isLoading: isLoadingRole } = useSWR(
  //   "admin/role",
  //   authFetcher,
  // );

  return (
    (showMenu || menuDefault) && (
      <Box
        as={Stack}
        position="fixed" // 👈 Make it fixed
        top={0}
        left={0}
        zIndex={999} // 👈 Ensure it stays on top
        width="100%"
        height={{ base: "60px", md: "70px", lg: "80px" }}
        alignItems={"center"}
        justifyContent={"center"}
        bg="#FFFFFF00" // 👈 semi-transparent background
        backdropFilter="blur(38.2px)" // 👈 blur effect
        p={2}
        px={{ base: "5px", md: "20px", lg: "35px" }}
        boxShadow={"sm"}
      >
        {/* Mobile Chat Header */}
        {isChatPage && (
          <HStack
            position="fixed"
            top={0}
            left={0}
            zIndex={999}
            w="100%"
            h="60px"
            px="10px"
            display={{ base: "flex", md: "none" }}
            alignItems="center"
            justifyContent="space-between"
            bg="#FFFFFF00"
            backdropFilter="blur(38.2px)"
          >
            {/* لوگو + سوییچر زبان (سمت چپ) */}
            <HStack spacing="15px">
              <Box display={"flex"} flexDirection={"row"} alignItems="center">
                <Link as={NextLink} href="/" aria-label={t("parsa")}>
                  <Image src="/headerparsalogo2.png" alt="" aria-hidden={true} width="16px" height="23px" />
                </Link>
                <Link as={NextLink} href="/" aria-label={t("parsa")}>
                  <Image src="/headerlogo2.png" alt="" aria-hidden={true} width="56px" height="23px" />
                </Link>
              </Box>
              <Menu>
                <MenuButton>
                  <HStack color="#3646B3" spacing="4px">
                    <Text fontSize="14px">{t(currentLocaleLabelKey)}</Text>
                    <IoIosArrowDown fontSize="10px" />
                  </HStack>
                </MenuButton>
                <MenuList
                  minW={{ base: "90px", md: "auto" }}
                  w={{ base: "90px", md: "auto" }}
                >
                  {localeOptions.map((option) => (
                    <MenuItem
                      key={option.code}
                      onClick={() => changeLocale(option.code)}
                    >
                      {t(option.labelKey)}
                    </MenuItem>
                  ))}
                </MenuList>
              </Menu>
            </HStack>

            <HStack spacing="15px">
              {/* دکمه «پرسش از کارشناس» */}
              <Button
                onClick={() => router.push(buildAskExpertUrl(isUserLogin))}
                bgColor={"#3646B333"}
                color={"#3646B3"}
                w="102px"
                h="30px"
                fontSize="10px"
                fontFamily={"iransans"}
                fontWeight={"500"}
                borderRadius="10px"
              >
                {t("Ask_Expert")}
              </Button>

              {/* ورود / ثبت‌نام (فقط آیکن) / آواتار */}
              {!isUserLogin && (
                <HStack
                  zIndex={99}
                  height={"30px"}
                  width={"30px"}
                  cursor="pointer"
                  onClick={() => router.push(buildLoginUrl(router.asPath))}
                  alignItems={"center"}
                  justifyContent={"center"}
                  bg={"#F9C96D"}
                  borderRadius={"10px"}
                >
                  <Icon height="15px" width="15px">
                    <svg
                      viewBox="0 0 16 15"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M5.67368 9.46763C8.75018 9.46763 11.3474 9.97385 11.3474 11.9289C11.3474 13.884 8.73352 14.3733 5.67368 14.3733C2.59719 14.3733 0 13.8664 0 11.912C0 9.95698 2.61309 9.46763 5.67368 9.46763ZM12.8596 3.78246C13.235 3.78246 13.5396 4.0922 13.5396 4.47209V5.36191H14.4498C14.8244 5.36191 15.1298 5.67165 15.1298 6.05154C15.1298 6.43142 14.8244 6.74117 14.4498 6.74117H13.5396V7.63177C13.5396 8.01166 13.235 8.3214 12.8596 8.3214C12.485 8.3214 12.1795 8.01166 12.1795 7.63177V6.74117H11.2709C10.8955 6.74117 10.5909 6.43142 10.5909 6.05154C10.5909 5.67165 10.8955 5.36191 11.2709 5.36191H12.1795V4.47209C12.1795 4.0922 12.485 3.78246 12.8596 3.78246ZM5.67368 0C7.75749 0 9.42787 1.69199 9.42787 3.80276C9.42787 5.91353 7.75749 7.60552 5.67368 7.60552C3.58988 7.60552 1.9195 5.91353 1.9195 3.80276C1.9195 1.69199 3.58988 0 5.67368 0Z"
                        fill="#3646B3"
                      />
                    </svg>
                  </Icon>
                </HStack>
                // ) : (
                //   <Avatar
                //     size="xs"
                //     onClick={() => router.replace("/dashboard/activities")}
                //     cursor="pointer"
                //   />
              )}

              {/* منوی همبرگر */}
              <Button
                display={isUserLogin ? "inline-flex" : "none"}
                boxSize="27px"
                minW="27px"
                p="0"
                bgColor="transparent"
                _hover={{ bgColor: "transparent" }}
                alignItems="center"
                justifyContent="center"
                onClick={() => setMobileDrawerOpen(true)}
              >
                <Icon width="22px" height="22px">
                  <svg
                    viewBox="0 0 18 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M16.6523 7.47485H0.999685"
                      stroke="#3646B3"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M10.5813 2.05664H1.04905M16.6016 12.8931H7.06949"
                      stroke="#3646B3"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </Icon>
              </Button>
            </HStack>
          </HStack>
        )}
        <HStack
          // maxW="container.xl"
          display={{ base: isChatPage ? "none" : "flex", md: "flex" }}
          justifyContent={"space-between"}
          px={{ base: "10px", md: "0px" }}
          backdropFilter="blur(7px)"
          bgColor="#FFFFFF00"
          height="100px"
          w="100%"
          position="relative"
          zIndex={1000}
          alignItems="center"
        >
          <HStack
            // maxW="container.xl"
            justifyContent={"space-between"}
            backdropFilter="blur(7px)"
            bgColor="#FFFFFF00"
            height="100px"
            w={"100%"}
            position="relative"
            alignItems="center"
          >
            <HStack>
              <NextLink href={"/"}>
                <Image
                  src="/headerparsalogo2.png"
                  alt=""
                  aria-hidden={true}
                  width={
                    finalSlidesToShow == 3
                      ? "18px"
                      : { base: "16px", md: "22px", lg: "29px" }
                  }
                  height={
                    finalSlidesToShow == 3
                      ? "25px"
                      : { base: "23px", md: "32px", lg: "42px" }
                  }
                  ml={{ base: "0", md: "5px" }}
                  onClick={(e) => router.push("/")}
                  cursor={"pointer"}
                />
              </NextLink>
              <NextLink href={"/"}>
                <Image
                  src="/headerlogo2.png"
                  alt=""
                  aria-hidden={true}
                  width={
                    finalSlidesToShow == 3
                      ? "70px"
                      : { base: "56px", md: "80px", lg: "100px" }
                  }
                  height={
                    finalSlidesToShow == 3
                      ? "30px"
                      : { base: "23px", md: "33px", lg: "41px" }
                  }
                  onClick={(e) => router.push("/")}
                  cursor={"pointer"}
                />
              </NextLink>
              <Menu marginRight={{ base: "5px", md: "20px" }}>
                <MenuButton
                  zIndex={9999}
                  px={4}
                  py={2}
                  transition="all 0.2s"
                  _hover={{
                    backdropFilter: "blur(12.8px)",
                    boxShadow: `
                  0px 3px 7px 0px #0000000D,
                  0px 12px 12px 0px #0000000A,
                  0px 28px 17px 0px #00000008,
                  0px 50px 20px 0px #00000003,
                  0px 77px 22px 0px #00000000
                `,
                  }}
                  borderRadius={"15px"}
                >
                  <HStack color="white">
                    <Text
                      fontSize={{ base: "12px", md: "16px", lg: "20px" }}
                      color={"#3646B3"}
                    >
                      {t(currentLocaleLabelKey)}
                    </Text>
                    <IoIosArrowDown
                      width="12px"
                      fontSize="12px"
                      color="#3646B3"
                    />
                  </HStack>
                </MenuButton>
                <MenuList minW="90px" w="90px" p="4px" borderRadius={"10px"}>
                  {localeOptions.map((option) => (
                    <MenuItem
                      key={option.code}
                      onClick={() => changeLocale(option.code)}
                    >
                      {t(option.labelKey)}
                    </MenuItem>
                  ))}
                </MenuList>
              </Menu>
            </HStack>

            <HStack
              gap={"40px"}
              position="absolute"
              left="50%"
              transform="translateX(-50%)"
              display={{ base: "none", md: "none", lg: "flex" }}
            >
              {menuList?.map((item) => (
                <Text
                  color={"#3646B3"}
                  fontFamily={"iransans"}
                  fontWeight={"400"}
                  fontSize={
                    finalSlidesToShow == 3
                      ? "10px"
                      : { base: "14px", md: "16px", lg: "20px" }
                  }
                  cursor={"pointer"}
                  _hover={{ borderBottom: "1px solid #3646B3" }}
                  onClick={() => scrollToSection(item?.en)}
                >
                  {item?.title}
                </Text>
              ))}
            </HStack>
          </HStack>

          <HStack
            gap={"40px"}
            position="absolute"
            left="50%"
            transform="translateX(-50%)"
            dir={isRtlLocale(locale) ? "rtl" : "ltr"}
            display={{ base: "none", md: "none", lg: "flex" }}
          >
            {isHomePage
              ? menuList?.map((item) => {
                  const isActive = item.en === activeSection; // بررسی فعال بودن سکشن

                  return (
                    <Text
                      key={item.en}
                      color={"#3646B3"}
                      fontFamily={"iransans"}
                      fontWeight={isActive ? "700" : "400"} // ← تغییر وزن فونت به صورت داینامیک
                      fontSize={
                        finalSlidesToShow == 3
                          ? "15px"
                          : { base: "14px", md: "16px", lg: "20px" }
                      }
                      cursor={"pointer"}
                      // استفاده از transparent برای جلوگیری از پرش ۱ پیکسلی متن
                      borderBottom={
                        isActive ? "2px solid #3646B3" : "2px solid transparent"
                      }
                      transition="all 0.3s ease" // انیمیشن نرم برای تغییرات
                      whiteSpace={"nowrap"}
                      onClick={() => {
                        scrollToSection(item?.en);
                        setActiveSection(item?.en); // ← تغییر فوری وضعیت هنگام کلیک
                      }}
                    >
                      {t(item?.titleKey)}
                    </Text>
                  );
                })
              : pagesMenuList?.map((item) => {
                  const isActive = router.pathname === item.path;

                  // `/profile` is a private route (Phase 6 Step 2 policy): it must
                  // stay a click action, never a crawlable anchor. All other
                  // entries are public destinations and render as real links.
                  if (item.path === "/profile") {
                    return (
                      <Text
                        key={item.path}
                        color={"#3646B3"}
                        fontFamily={"iransans"}
                        fontWeight={isActive ? "700" : "400"}
                        fontSize={
                          finalSlidesToShow == 3
                            ? "15px"
                            : { base: "14px", md: "16px", lg: "20px" }
                        }
                        cursor={"pointer"}
                        borderBottom={
                          isActive
                            ? "2px solid #3646B3"
                            : "2px solid transparent"
                        }
                        transition="all 0.3s ease"
                        whiteSpace={"nowrap"}
                        onClick={() => router.push(item.path)}
                      >
                        {t(item?.titleKey)}
                      </Text>
                    );
                  }

                  return (
                    <Link
                      key={item.path}
                      as={NextLink}
                      href={item.path}
                      color={"#3646B3"}
                      fontFamily={"iransans"}
                      fontWeight={isActive ? "700" : "400"}
                      fontSize={
                        finalSlidesToShow == 3
                          ? "15px"
                          : { base: "14px", md: "16px", lg: "20px" }
                      }
                      cursor={"pointer"}
                      borderBottom={
                        isActive
                          ? "2px solid #3646B3"
                          : "2px solid transparent"
                      }
                      transition="all 0.3s ease"
                      whiteSpace={"nowrap"}
                    >
                      {t(item?.titleKey)}
                    </Link>
                  );
                })}
          </HStack>

          <HStack gap={{ base: "10px", md: "12px" }}>
            <Button
              onClick={() => router.push(buildAskExpertUrl(isUserLogin))}
              bgColor={"#3646B333"}
              color={"#3646B3"}
              w={{ base: "102px", md: "180px", lg: "255px" }}
              h={{ base: "30px", md: "44px", lg: "59px" }}
              fontSize={{ base: "11.25px", md: "15px", lg: "20px" }}
              fontFamily={"iransans"}
              fontWeight={"500"}
              borderRadius={{ base: "10px", md: "20px" }}
            >
              {t("Ask_Expert")}
            </Button>
            {!isUserLogin && (
              <HStack
                zIndex={99}
                height={"60px"}
                width={"fit-content"}
                cursor="pointer"
                onClick={() => router.push(buildLoginUrl(router.asPath))}
                role="group" // 👈 important: allows child hover detection
                alignItems={"center"}
                justifyContent={"center"}
                transition="all 0.3s ease" // smooth hover
                bg={"#F9C96D"}
                w={{ base: "99px", md: "130px", lg: "188px" }}
                h={{ base: "30px", md: "44px", lg: "60px" }}
                borderRadius={{ base: "10px", md: "20px" }}
              >
                <Text
                  fontFamily="iransans"
                  fontWeight="500"
                  fontSize={
                    locale === "en"
                      ? { base: "8px", md: "14px", lg: "17px" }
                      : locale == "ar"
                        ? { base: "8px", md: "11px", lg: "13px" }
                        : { base: "10px", md: "15px", lg: "20px" }
                  }
                  color="#3646B3"
                >
                  {t("log_sub")}
                </Text>

                {/* <Image
                  src="/headerpersonlogo.png"
                  height={{ base: "15px", md: "29px" }}
                  width={{ base: "15px", md: "34px" }}
                /> */}
              </HStack>
            )}
            {/* ) : (
              <Avatar
                boxSize={{ base: "35px", md: "46px" }}
                // src={`https://minio.aiparsa.ir/parsaqa/${dataMe?.data?.[0]?.profile_image_url}`}
                onClick={(e) => router.replace("/dashboard/activities")}
                cursor={"pointer"}
              /> */}

            <Menu
              isOpen={isOpen2}
              onOpen={() => setIsOpen2(true)}
              onClose={() => setIsOpen2(false)}
              placement="bottom-end"
            >
              <MenuButton
                as={Button}
                display={isUserLogin ? "inline-flex" : "none"}
                boxSize={{ base: "27px", md: "40px", lg: "56px" }}
                minW={{ base: "27px", md: "40px", lg: "56px" }}
                p="0"
                bgColor="transparent"
                _hover={{ bgColor: "transparent" }}
                alignItems="center"
                justifyContent="center"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <MotionBox1
                    key={isOpen2 ? "close" : "menu"}
                    initial={{ rotate: 0, opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.25 }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "100%",
                      height: "100%",
                    }}
                  >
                    {isOpen2 ? (
                      <Box
                        boxSize={{ base: "29px", md: "56px" }}
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        bgColor={"#3646B31A"}
                        borderRadius={{ base: "10px", md: "15px", lg: "15px" }}
                      >
                        <TfiClose
                          boxSize={{ base: "12px", md: "15px", lg: "20px" }}
                          color={"#3646B3"}
                        />
                      </Box>
                    ) : (
                      <Icon
                        width={{ base: "25px", md: "30px", lg: "38px" }}
                        height="30px"
                      >
                        <svg
                          viewBox="0 0 34 30"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M32.4492 15H1.24922"
                            stroke="#3646B3"
                            stroke-width="2.5"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                          />
                          <path
                            d="M20.3496 4.19995H1.34922M32.3496 25.8H13.3496"
                            stroke="#3646B3"
                            stroke-width="2.5"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                          />
                        </svg>
                      </Icon>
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
                    transition={{ all: 1.6, ease: "easeInOut" }}
                    // 👇 your original Chakra UI props
                    bgColor={"#ebedf9"}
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
                    ml={"20px"}
                    borderRadius={"0px 30px 30px 30px"}
                    dir={isRtlLocale(locale) ? "rtl" : "ltr"}
                  >
                    <MenuItem
                      _hover={{ bgColor: "#3647b318" }}
                      borderRadius="15px"
                      bgColor="#3646B30D"
                      my="5px"
                      h="35px"
                      onClick={() =>
                        handleProfileLink(isUserLogin ? "/profile" : "/login")
                      }
                      gap={"10px"}
                    >
                      <FaUserCircle size="22px" color="#3348ae" />
                      {isUserLogin ? t("menu_profile") : t("log_sub")}
                    </MenuItem>
                    <MenuItem
                      _hover={{ bgColor: "#3647b318" }}
                      borderRadius="15px"
                      bgColor="#3646B30D"
                      my="5px"
                      h="35px"
                      gap={"10px"}
                    >
                      <PiBooksFill size="22px" color="#3348ae" />
                      {t("sources_and_references")}
                    </MenuItem>
                    {/* <MenuItem
                      _hover={{ bgColor: "#3647b318" }}
                      borderRadius="15px"
                      bgColor="#3646B30D"
                      my="5px"
                      h="35px"
                      gap={"10px"}
                    >
                      <IoNewspaper size="22px" color="#3348ae" />
                      {t("news")}
                    </MenuItem> */}
                    {/* <MenuItem
                      _hover={{ bgColor: "#3647b318" }}
                      borderRadius="15px"
                      bgColor="#3646B30D"
                      my="5px"
                      h="35px"
                      gap={"10px"}
                      isDisabled={true}
                    >
                      <TbMessageReportFilled size="22px" color="#3348ae" />
                      {t("support_and_communication")}
                    </MenuItem> */}
                    {isUserLogin &&
                      // dataRole?.data?.data?.roles?.[0]?.permissions?.[0]
                      //   ?.codename == "admin"
                        true && (
                        <MenuItem
                          _hover={{ bgColor: "#3647b318" }}
                          borderRadius="15px"
                          bgColor="#3646B30D"
                          my="5px"
                          h="35px"
                          onClick={() =>
                            handleProfileLink("/admin_dashboard/dashboard")
                          }
                          gap={"10px"}
                        >
                          <FaUserCog size="22px" color="#3348ae" />
                          {t("menu_admin_panel")}
                        </MenuItem>
                      )}
                    {isUserLogin && (
                      <MenuItem
                        _hover={{ bgColor: "#3647b318" }}
                        borderRadius="15px"
                        bgColor="#3646B30D"
                        my="5px"
                        h="35px"
                        onClick={() => handleExit()}
                        gap={"10px"}
                      >
                        <IoLogOut size="22px" color="#3348ae" />
                        {t("menu_logout")}
                      </MenuItem>
                    )}
                  </MotionMenuList>
                )}
              </AnimatePresence>
            </Menu>
          </HStack>
        </HStack>
      </Box>
    )
  );
};

export default SideHeader;
