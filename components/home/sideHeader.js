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
import Link from "next/link";
import { buildLoginUrl } from "@/components/lib/redirect";
import useLocaleSwitch from "@/hooks/useLocaleSwitch";
import { IoLogOut, IoNewspaper } from "react-icons/io5";
import { TbMessageReportFilled } from "react-icons/tb";
import { FaUserCircle, FaUserCog, FaUsers } from "react-icons/fa";
import { PiBooksFill } from "react-icons/pi";
import { GoHistory } from "react-icons/go";

import { useChat } from "@/context/ChatContext";

const menuList = [
  { titleKey: "menu_home", en: "ai" },
  { titleKey: "menu_about", en: "aboutus" },
  { titleKey: "menu_features", en: "features" },
  { titleKey: "menu_resources", en: "resources" },
  { titleKey: "menu_questions", en: "questions" },
  { titleKey: "menu_contacts", en: "contacts" },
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
  const { historyType, setHistoryType } = useChat();
  const [isOpenMobile, setIsOpenMobile] = useState(false);

  const { locale, asPath } = router;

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

  const humbergerMenu = () => (
    <svg
      width="174"
      height="263"
      viewBox="0 0 174 263"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M22.877 22.0254H7.22429"
        stroke="#3646B3"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M16.8059 16.6072H7.27366M22.8262 27.4436H13.2941"
        stroke="#3646B3"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  );

  return (
    (showMenu || menuDefault) && (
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
        bg="#FFFFFF00" // 👈 semi-transparent background
        backdropFilter="blur(38.2px)" // 👈 blur effect
        p={2}
        px={slidesToShow === 1 ? "5px" : "35px"}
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
            {/* Center Logo */}
            <HStack
              position="absolute"
              left="50%"
              transform="translateX(-50%)"
              alignItems="center"
            >
              <Link href={"/"}>
                <Image
                  src="/headerparsalogo2.png"
                  width={
                    finalSlidesToShow == 3
                      ? "18px"
                      : { base: "16px", md: "29px" }
                  }
                  height={
                    finalSlidesToShow == 3
                      ? "25px"
                      : { base: "23px", md: "42px" }
                  }
                  ml={{ base: "0", md: "5px" }}
                  onClick={(e) => router.push("/")}
                  cursor={"pointer"}
                />
              </Link>
              <Link href={"/"}>
                <Image
                  src="/headerlogo2.png"
                  width={
                    finalSlidesToShow == 3
                      ? "70px"
                      : { base: "56px", md: "100px" }
                  }
                  height={
                    finalSlidesToShow == 3
                      ? "30px"
                      : { base: "23px", md: "41px" }
                  }
                  onClick={(e) => router.push("/")}
                  cursor={"pointer"}
                />
              </Link>
            </HStack>

            {/* History */}
            {/* <IconButton
              aria-label="History"
              icon={<GoHistory />}
              variant="ghost"
              fontSize="25px"
              color={isUserLogin ? "#3646B3" : "gray.400"}
              isDisabled={!isUserLogin}
              onClick={() => {
                if (!isUserLogin) return;
                setHistoryType(!historyType);
              }}
            /> */}

            {/* Menu */}
            <Menu
              isOpen={isOpenMobile}
              onOpen={() => setIsOpenMobile(true)}
              onClose={() => setIsOpenMobile(false)}
              placement="bottom-end"
            >
              <MenuButton as={Button} display="inline-flex">
                <AnimatePresence mode="wait" initial={false}>
                  <MotionBox1
                    key={isOpenMobile ? "close" : "menu"}
                    initial={{ rotate: 0, opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.25 }}
                  >
                    {isOpenMobile ? (
                      <Box
                        boxSize={{ base: "27px", md: "45px" }}
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                      >
                        <TfiClose size={"20px"} color={"#3646B3"} />
                      </Box>
                    ) : (
                      <svg
                        width="31"
                        height="31"
                        viewBox="0 0 31 31"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M22.877 15.0508H7.22429"
                          stroke="#3646B3"
                          stroke-width="2"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        />
                        <path
                          d="M16.8059 9.63257H7.27366M22.8262 20.469H13.2941"
                          stroke="#3646B3"
                          stroke-width="2"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        />
                      </svg>
                    )}
                  </MotionBox1>
                </AnimatePresence>
              </MenuButton>

              <AnimatePresence>
                {isOpenMobile && (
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
                  >
                    <MenuItem
                      _hover={{ bgColor: "#3647b318" }}
                      borderRadius="15px"
                      bgColor="#3646B30D"
                      my="5px"
                      h="35px"
                      onClick={() =>
                        handleProfileLink(
                          isUserLogin ? "/dashboard/profile" : "/login",
                        )
                      }
                      gap={"10px"}
                    >
                      <FaUserCircle size="22px" color="#3348ae" />
                      {isUserLogin ? t("menu_profile-2") : t("log_sub")}
                    </MenuItem>
                    {/* {isUserLogin && (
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
                    )} */}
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
                    <MenuItem
                      _hover={{ bgColor: "#3647b318" }}
                      borderRadius="15px"
                      bgColor="#3646B30D"
                      my="5px"
                      h="35px"
                      gap={"10px"}
                    >
                      <IoNewspaper size="22px" color="#3348ae" />
                      {t("news")}
                    </MenuItem>

                    <MenuItem
                      _hover={{ bgColor: "#3647b318" }}
                      borderRadius="15px"
                      bgColor="#3646B30D"
                      my="5px"
                      h="35px"
                      gap={"10px"}
                    >
                      <TbMessageReportFilled size="22px" color="#3348ae" />
                      {t("support_and_communication")}
                    </MenuItem>
                    <MenuItem
                      _hover={{ bgColor: "#3647b318" }}
                      borderRadius="15px"
                      bgColor="#3646B30D"
                      my="5px"
                      h="35px"
                      gap={"10px"}
                    >
                      <FaUsers size="22px" color="#3348ae" />
                      {t("user_access")}
                    </MenuItem>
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
              <Link href={"/"}>
                <Image
                  src="/headerparsalogo2.png"
                  width={
                    finalSlidesToShow == 3
                      ? "18px"
                      : { base: "16px", md: "29px" }
                  }
                  height={
                    finalSlidesToShow == 3
                      ? "25px"
                      : { base: "23px", md: "42px" }
                  }
                  ml={{ base: "0", md: "5px" }}
                  onClick={(e) => router.push("/")}
                  cursor={"pointer"}
                />
              </Link>
              <Link href={"/"}>
                <Image
                  src="/headerlogo2.png"
                  width={
                    finalSlidesToShow == 3
                      ? "70px"
                      : { base: "56px", md: "100px" }
                  }
                  height={
                    finalSlidesToShow == 3
                      ? "30px"
                      : { base: "23px", md: "41px" }
                  }
                  onClick={(e) => router.push("/")}
                  cursor={"pointer"}
                />
              </Link>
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
                      fontSize={{ base: "12px", md: "20px" }}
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
              display={slidesToShow == 1 ? "none" : "flex"}
            >
              {menuList?.map((item) => (
                <Text
                  color={"#3646B3"}
                  fontFamily={"iransans"}
                  fontWeight={"400"}
                  fontSize={finalSlidesToShow == 3 ? "10px" : "20px"}
                  cursor={"pointer"}
                  _hover={{ borderBottom: "1px solid #3646B3" }}
                  onClick={() => scrollToSection(item?.en)}
                >
                  {item?.title}
                </Text>
              ))}
            </HStack>
          </HStack>

          {/* <HStack
            gap={"40px"}
            position="absolute"
            left="50%"
            transform="translateX(-50%)"
            dir={locale === "en" ? "ltr" : "rtl"}
            display={slidesToShow == 1 ? "none" : "flex"}
          >
            {menuList?.map((item) => (
              <Text
                color={"#3646B3"}
                fontFamily={"iransans"}
                fontWeight={"400"}
                fontSize={finalSlidesToShow == 3 ? "15px" : "20px"}
                cursor={"pointer"}
                // _hover={{ borderBottom: "1px solid #3646B3" }}
                _active={{ borderBottom: "1px solid white" }}
                onClick={() => scrollToSection(item?.en)}
                whiteSpace={"nowrap"}
              >
                {t(item?.titleKey)}
              </Text>
            ))}
          </HStack> */}

          <HStack
            gap={"40px"}
            position="absolute"
            left="50%"
            transform="translateX(-50%)"
            dir={locale === "en" ? "ltr" : "rtl"}
            display={slidesToShow == 1 ? "none" : "flex"}
          >
            {menuList?.map((item) => {
              const isActive = item.en === activeSection; // بررسی فعال بودن سکشن

              return (
                <Text
                  key={item.en}
                  color={"#3646B3"}
                  fontFamily={"iransans"}
                  fontWeight={isActive ? "700" : "400"} // ← تغییر وزن فونت به صورت داینامیک
                  fontSize={finalSlidesToShow == 3 ? "15px" : "20px"}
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
            })}
          </HStack>

          <HStack>
            {!isUserLogin ? (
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
                w={{ base: "99px", md: "188px" }}
                h={{ base: "30px", md: "60px" }}
                //           _hover={{
                //             backdropFilter: "blur(12.8px)",
                //             boxShadow: `
                //   0px 3px 7px 0px #0000000D,
                //   0px 12px 12px 0px #0000000A,
                //   0px 28px 17px 0px #00000008,
                //   0px 50px 20px 0px #00000003,
                //   0px 77px 22px 0px #00000000
                // `,
                //           }}
                borderRadius={{ base: "10px", md: "20px" }}
              >
                <Text
                  fontFamily="iransans"
                  fontWeight="500"
                  fontSize={
                    locale === "en"
                      ? { base: "8px", md: "17px" }
                      : locale == "ar"
                        ? { base: "8px", md: "13px" }
                        : { base: "10px", md: "20px" }
                  }
                  color="#3646B3"
                >
                  {t("log_sub")}
                </Text>

                <Image
                  src="/headerpersonlogo.png"
                  height={{ base: "15px", md: "29px" }}
                  width={{ base: "15px", md: "34px" }}
                />
              </HStack>
            ) : (
              <Avatar
                boxSize={{ base: "35px", md: "46px" }}
                // src={`https://minio.aiparsa.ir/parsaqa/${dataMe?.data?.[0]?.profile_image_url}`}
                onClick={(e) => router.replace("/dashboard/activities")}
                cursor={"pointer"}
              />
            )}

            <Menu
              isOpen={isOpen2}
              onOpen={() => setIsOpen2(true)}
              onClose={() => setIsOpen2(false)}
              placement="bottom-end"
            >
              <MenuButton
                as={Button}
                display={isUserLogin ? "inline-flex" : "none"}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <MotionBox1
                    key={isOpen2 ? "close" : "menu"}
                    initial={{ rotate: 0, opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.25 }}
                  >
                    {isOpen2 ? (
                      <Box
                        boxSize={{ base: "27px", md: "45px" }}
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                      >
                        <TfiClose size={"20px"} color={"#3646B3"} />
                      </Box>
                    ) : (
                      <Image
                        src="/headermenu.png"
                        width={{ base: "50px", md: "40px" }}
                        h={{ base: "14px", md: "25px" }}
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
                  >
                    <MenuItem
                      _hover={{ bgColor: "#3647b318" }}
                      borderRadius="15px"
                      bgColor="#3646B30D"
                      my="5px"
                      h="35px"
                      onClick={() =>
                        handleProfileLink(
                          isUserLogin ? "/dashboard/profile" : "/login",
                        )
                      }
                      gap={"10px"}
                    >
                      <FaUserCircle size="22px" color="#3348ae" />
                      {isUserLogin ? t("menu_profile") : t("log_sub")}
                    </MenuItem>
                    {isUserLogin && (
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
                    <MenuItem
                      _hover={{ bgColor: "#3647b318" }}
                      borderRadius="15px"
                      bgColor="#3646B30D"
                      my="5px"
                      h="35px"
                      gap={"10px"}
                    >
                      <IoNewspaper size="22px" color="#3348ae" />
                      {t("news")}
                    </MenuItem>
                    <MenuItem
                      _hover={{ bgColor: "#3647b318" }}
                      borderRadius="15px"
                      bgColor="#3646B30D"
                      my="5px"
                      h="35px"
                      gap={"10px"}
                    >
                      <FaUsers size="22px" color="#3348ae" />
                      {t("users")}
                    </MenuItem>
                    <MenuItem
                      _hover={{ bgColor: "#3647b318" }}
                      borderRadius="15px"
                      bgColor="#3646B30D"
                      my="5px"
                      h="35px"
                      gap={"10px"}
                    >
                      <TbMessageReportFilled size="22px" color="#3348ae" />
                      {t("support_and_communication")}
                    </MenuItem>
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
