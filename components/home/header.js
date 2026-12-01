import {
  Avatar,
  Box,
  Button,
  Center,
  chakra,
  Container,
  Divider,
  HStack,
  Icon,
  IconButton,
  Image,
  Link,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Portal,
  Stack,
  Text,
  Textarea,
  Tooltip,
  useBreakpoint,
  useBreakpointValue,
  useMediaQuery,
  VStack,
} from "@chakra-ui/react";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/router";
import React, { useEffect, useRef, useState } from "react";
import CountUp from "react-countup";
import { IoIosArrowDown } from "react-icons/io";
import { IoArrowBack, IoLogOut, IoNewspaper, IoSearch } from "react-icons/io5";
import { TfiClose } from "react-icons/tfi";
import useSWRMutation from "swr/mutation";
import { baseUrl, baseUrlUser } from "../lib/api";
import { encodeMonoWav } from "../lib/wav";
import { useCustomToast } from "@/components/toast";
import { useUser } from "@/context/UserContext";
import NextLink from "next/link";
import SliderProduct from "../product/slider";
import HeaderSlider from "./headerSlider";
import SuggestedQuestions from "./suggestedQuestion";
import VoiceRecorder from "./VoiceRecorder";

import MobileHeader from "./mobileHeader";
import { buildAskExpertUrl, buildLoginUrl } from "@/components/lib/redirect";
import { FaUserCircle, FaUserCog, FaUsers } from "react-icons/fa";
import { PiBooksFill } from "react-icons/pi";
import { TbMessageReportFilled } from "react-icons/tb";
import useSWR from "swr";

const menuList = [
  { titleKey: "menu_home", en: "ai" },
  { titleKey: "menu_about", en: "aboutus" },
  { titleKey: "menu_features", en: "features" },
  { titleKey: "menu_resources", en: "resources" },
  { titleKey: "menu_questions", en: "questions" },
  // { titleKey: "menu_contacts", en: "contacts" },
];

const texts = [
  "سکه‌هاى طلاى رایج آیا زکات دارند یا خیر؟",
  "در چه مواردى با شهادت یک زن جرم ثابت مى شود؟",
  "بعد از گذشتن نصف شب، نماز مغرب و عشا را به چه نیتی می‌توان بجا آورد؟",
  "آیا اسراف در آب، غسل را باطل می کند؟",
  "چرا خداوند کعبه را در سرزمینی خشک و بی آب و علف قرار داده است؟",
  "دلایل عقلی بر اثبات وجود خدا را بیان کنید.",
  "پسر بزرگ در قضاى نماز و روزۀ پدرش به فتواى مرجع خودش عمل نماید یا مرجع پدرش؟",
];
const textsar = [
  "هل للعملات الذهبية المتداولة زكاة أم لا؟",
  "في أي الحالات يثبت الجُرم بشهادة امرأة واحدة؟",
  "بعد تجاوز منتصف الليل، بأي نية يمكن أداء صلاتي المغرب والعشاء؟",
  "هل يُبطل الإسراف في الماء الغُسل؟",
  "لماذا وضع الله الكعبة في أرضٍ جافةٍ خالية من الماء والزرع؟",
  "اذكر الأدلة العقلية على إثبات وجود الله.",
  "هل يجب على الابن الأكبر في قضاء صلاة وصيام والده أن يعمل بفتوى مرجعه هو أم مرجع والده؟",
];
const texten = [
  "Do commonly circulated gold coins have zakat or not?",
  "In what cases is a crime proven by the testimony of one woman?",
  "After midnight has passed, with what intention may Maghrib and Isha prayers be performed?",
  "Does extravagance in using water invalidate the ritual bath (ghusl)?",
  "Why did God place the Kaaba in a dry and barren land?",
  "State the rational arguments for proving the existence of God.",
  "Should the eldest son follow his own marja‘ (religious authority) or his father's marja‘ in making up his father's missed prayers and fasts?",
];

const MotionMenuList = chakra(motion(MenuList));

const MotionBox = motion(Box);
const MotionBox1 = motion.div;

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

const postRequest = (url, { arg }) => {
  return axios.post(baseUrl + url, arg);
};

const authFetcher = (url) => {
  return axios.get(baseUrlUser + url);
};

const Header = ({
  data,
  t,
  register,
  handleClickSearch,
  handleClickSemanticSearch,
  watchSearch,
  resetSearch,
  handleVoiceSearch,
  hadith,
  handleClickAiSearch,
  setIsUserLogin,
  isUserLogin,
  setValue,
  scrollToSection,
}) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  // const { data: dataRole, isLoading: isLoadingRole } = useSWR(
  //   "admin/role",
  //   authFetcher,
  // );

  const { dataMe } = useUser();

  const [displayed, setDisplayed] = useState("");
  const [index, setIndex] = useState(0); // which string
  const [charIndex, setCharIndex] = useState(0);
  const [suggestion, setSuggestion] = useState("rulings");

  const showToast = useCustomToast();

  const currentSize = useBreakpointValue({ base: "base", md: "md", lg: "lg" });

  const slidesToShow = useBreakpointValue({ base: 1, md: 2, lg: 4 });

  const [isBetween, setIsBetween] = useMediaQuery(
    "(min-width: 950px) and (max-width: 1450px)",
  );
  const finalSlidesToShow = isBetween ? 3 : slidesToShow;

  const { locale, asPath } = router;

  const [activeSection, setActiveSection] = useState("ai");

  useEffect(() => {
    const observerOptions = {
      root: null,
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

    menuList.forEach((item) => {
      const element = document.getElementById(item.en);
      if (element) {
        observer.observe(element);
      }
    });

    return () => {
      menuList.forEach((item) => {
        const element = document.getElementById(item.en);
        if (element) {
          observer.unobserve(element);
        }
      });
    };
  }, []);

  // وقتی کاربر از سکشن اول (هیرو) عبور می‌کند، هدر ثابت شیشه‌ایِ آبی می‌شود تا
  // متن/لوگوی سفید روی سکشن‌های روشنِ پایین صفحه خوانا بماند

  // useEffect(() => {
  //   const handleScroll = () => {
  //     const headerHeight = currentSize === "base" ? 80 : 100;

  //     let currentSection = "ai";

  //     menuList.forEach((item) => {
  //       const element = document.getElementById(item.en);

  //       if (!element) return;

  //       const sectionTop = element.getBoundingClientRect().top;

  //       if (sectionTop <= headerHeight) {
  //         currentSection = item.en;
  //       }
  //     });

  //     setActiveSection(currentSection);
  //   };

  //   handleScroll();

  //   window.addEventListener("scroll", handleScroll, {
  //     passive: true,
  //   });

  //   return () => {
  //     window.removeEventListener("scroll", handleScroll);
  //   };
  // }, [currentSize]);

  const isScrolled = activeSection !== "ai";

  const inputRef = useRef(null);

  const breakpoint = useBreakpoint();

  const [isRecording, setIsRecording] = useState(false);
  const [isAudioProcessing, setIsAudioProcessing] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const voiceRecorderRef = useRef(null);

  const { trigger: uploadAudio } = useSWRMutation("user/asr", sendAudio);

  const handleVoiceRecorded = async (blob) => {
    if (!blob) return;

    setIsAudioProcessing(true);

    try {
      const monoWavBlob = await convertBlobToMonoWav(blob);

      const response = await uploadAudio(monoWavBlob);

      const transcript = extractTranscript(response);

      if (!transcript) {
        throw new Error("ASR returned an empty transcript.");
      }

      handleVoiceSearch(transcript);
    } catch (error) {
      console.error("Voice processing failed:", error);
    } finally {
      setIsAudioProcessing(false);
    }
  };

  useEffect(() => {
    const current =
      locale == "en"
        ? texten[index]
        : locale == "ar"
          ? textsar[index]
          : texts[index];

    // finished typing this text
    if (charIndex > current.length) {
      const pause = setTimeout(() => {
        // reset and go to next text
        setDisplayed("");
        setCharIndex(0);
        setIndex((prev) => (prev + 1) % texts.length);
      }, 300);
      return () => clearTimeout(pause);
    }

    // typing loop
    const timeout = setTimeout(() => {
      setDisplayed(current.slice(0, charIndex));
      setCharIndex(charIndex + 1);
    }, 400); // typing speed

    return () => clearTimeout(timeout);
  }, [charIndex, index]);

  useEffect(() => {
    setIsUserLogin(!!localStorage.getItem("token"));
  }, []);

  const handleAiResponse = () => {
    handleClickAiSearch();
  };

  const currentSearchValue = watchSearch("search");
  const timmedSearch = (currentSearchValue || "").trim();

  const handleAiSearchClick = () => {
    if (isAiLoading) return;
    if (!timmedSearch) return;

    setIsAiLoading(true);
    handleClickAiSearch();
  };

  const handleProfileLink = (link) => {
    router.push(link);
  };

  const handleExit = () => {
    localStorage.removeItem("token");
    setIsUserLogin(false);
    // بعد از خروج از حساب، کاربر به صفحه اصلی هدایت می‌شود
    router.replace("/");
    console.log("salam");
    showToast({ status: "success", message: t("logout_success") });
  };

  return (
    <Box
      dir={locale === "en" ? "rtl" : "rtl"}
      // marginTop={{ base: "60px", md: "100px" }}
      as={Stack}
      justifyContent="flex-start"
      alignItems={"center"}
      width="100%"
      minHeight="100vh"
      sx={{ minHeight: "100dvh" }}
      scrollSnapAlign="start"
      scrollSnapStop="always"
      bg={"#3646B3"}
      borderBottom={"1px"}
      borderBottomColor={"gray.200"}
      bgImage={"/homebg.jpg"}
      bgSize="cover" // 👈 this makes it cover the container
      bgRepeat="no-repeat"
      bgPosition="center"
      position={"relative"}
      id="ai"
    >
      {/* هدر زیر fixed شده است، پس این باکس فقط فضای آن را در چیدمان هیرو نگه می‌دارد */}
      <Box
        height={{ base: "80px", md: "100px" }}
        w="100%"
        flexShrink={0}
        pointerEvents="none"
        aria-hidden="true"
      />

      <HStack
        px={{ base: "10px", md: "20px", lg: "35px" }}
        backdropFilter="blur(7px)"
        bgColor={isScrolled ? "#3647b390" : "#FFFFFF00"}
        transition="background-color 0.3s ease, box-shadow 0.3s ease"
        height={{ base: "80px", md: "100px" }}
        w="100%"
        position="fixed"
        top="0"
        left="0"
        zIndex={1000}
        // Stack به فرزند دوم marginTop می‌دهد؛ برای هدر fixed آن را صفر می‌کنیم
        sx={{ mt: "0px !important" }}
        alignItems="center"
        justifyContent={"space-between"}
        boxShadow={isScrolled ? "md" : "sm"}
      >
        <HStack>
          <Link as={NextLink} href="/">
            <Image
              alt=""
              aria-hidden={true}
              src="./headerquestionlogo.png"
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
              ml={{ base: "0px", md: "5px" }}
              cursor={"pointer"}
            />
          </Link>
          <Link as={NextLink} href="/">
            <Image
              alt=""
              aria-hidden={true}
              src="/headerparsalogo.png"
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
              cursor="pointer"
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
                <Text fontSize={{ base: "12px", md: "16px", lg: "20px" }}>
                  {locale == "en"
                    ? t("header_english")
                    : locale == "fa"
                      ? t("header_persian")
                      : locale == "ar" && t("header_arabic")}
                </Text>
                <IoIosArrowDown width="12px" fontSize="12px" />
              </HStack>
            </MenuButton>
            <MenuList minW="90px" w="90px" p="4px" borderRadius={"10px"}>
              <MenuItem onClick={() => router.push("/", "/", { locale: "en" })}>
                {t("header_english")}
              </MenuItem>
              <MenuItem onClick={() => router.push("/", "/", { locale: "ar" })}>
                {t("header_arabic")}
              </MenuItem>
              <MenuItem onClick={() => router.push("/", "/", { locale: "fa" })}>
                {t("header_persian")}
              </MenuItem>
            </MenuList>
          </Menu>
        </HStack>

        <HStack
          gap={{ base: "40px", md: "20px", lg: "40px" }}
          position="absolute"
          left="50%"
          transform="translateX(-50%)"
          display={{ base: "none", md: "none", lg: "flex" }}
          dir={locale == "en" ? "ltr" : "rtl"}
        >
          {menuList?.map((item) => {
            const isActive = item.en === activeSection;

            return (
              <Text
                key={item.en}
                color={"#FFFFFF"}
                fontFamily={"iransans"}
                whiteSpace={"nowrap"}
                fontWeight={isActive ? "700" : "400"}
                fontSize={
                  finalSlidesToShow == 3
                    ? "15px"
                    : { base: "14px", md: "16px", lg: "20px" }
                }
                cursor={"pointer"}
                borderBottom={
                  isActive ? "2px solid #FFFFFF" : "2px solid transparent"
                }
                transition="all 0.3s ease"
                onClick={() => {
                  scrollToSection(item?.en);
                  setActiveSection(item?.en);
                }}
              >
                {t(item?.titleKey)}
              </Text>
            );
          })}
        </HStack>

        <HStack align="center">
          <Button
            onClick={() => router.push(buildAskExpertUrl(isUserLogin))}
            bgColor={"#FFFFFF33"}
            color={"#FFFFFF"}
            w={{ base: "102px", md: "180px", lg: "255px" }}
            h={{ base: "30px", md: "44px", lg: "59px" }}
            fontSize={{ base: "11.25px", md: "15px", lg: "20px" }}
            fontFamily={"iransans"}
            fontWeight={"500"}
            borderRadius={{ base: "10px", md: "20px" }}
            _hover={{ bgColor: "#FFFFFF33" }}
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
              w={{ base: "30px", md: "130px", lg: "188px" }}
              h={{ base: "30px", md: "44px", lg: "60px" }}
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
                    ? { base: "9px", md: "14px", lg: "17px" }
                    : locale == "ar"
                      ? { base: "7px", md: "11px", lg: "13px" }
                      : { base: "11px", md: "15px", lg: "20px" }
                }
                color="#3646B3"
                display={{ base: "none", md: "flex" }}
              >
                {t("log_sub")}
              </Text>

              <Icon
                height={{ base: "15px", md: "22px", lg: "29px" }}
                width={{ base: "15px", md: "22px", lg: "28px" }}
              >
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
          )}
          {/* ) : (
            <Avatar
              boxSize={{ base: "35px", md: "46px" }}
              // src={`https://minio.aiparsa.ir/parsaqa/${dataMe?.data?.[0]?.profile_image_url}`}
              onClick={(e) => router.replace("/dashboard/activities")}
              cursor={"pointer"}
            /> */}

          <Menu
            isOpen={isOpen}
            onOpen={() => setIsOpen(true)}
            onClose={() => setIsOpen(false)}
            placement="bottom-end"
          >
            <MenuButton
              as={Button}
              display={isUserLogin ? "inline-flex" : "none"}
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
              borderRadius={"10px"}
            >
              <AnimatePresence mode="wait" initial={false}>
                <MotionBox1
                  key={isOpen ? "close" : "menu"}
                  initial={{ rotate: 0, opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.25 }}
                >
                  {isOpen ? (
                    // <IconButton
                    //   icon={<TfiClose boxSize={{ base: "10px", md: "20px" }} />}
                    //   bgColor={"#3646B31A"}
                    // />
                    <Box
                      boxSize={{ base: "17px", md: "28px" }}
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      bgColor={"#3646B31A"}
                      borderRadius={{ base: "10px", md: "15px", lg: "15px" }}
                    >
                      <TfiClose
                        boxSize={{ base: "12px", md: "15px", lg: "20px" }}
                      />
                    </Box>
                  ) : (
                    <Image
                      alt=""
                      aria-hidden={true}
                      src="/menuheader.png"
                      height={{ base: "17px", md: "29px" }}
                      width={{ base: "17px", md: "28px" }}
                    />
                  )}
                </MotionBox1>
              </AnimatePresence>
            </MenuButton>

            <AnimatePresence>
              {isOpen && (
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
                  dir={locale === "en" ? "ltr" : "rtl"}
                >
                  <MenuItem
                    _hover={{ bgColor: "#3647b318" }}
                    borderRadius="15px"
                    bgColor="#3646B30D"
                    my="5px"
                    h="35px"
                    onClick={() =>
                      handleProfileLink(
                        isUserLogin ? "/profile?type=ai" : "/login",
                      )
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

      <VStack
        height={{ base: "100vh", md: "100vh" }}
        as={Container}
        maxW="5xl"
        w={"100%"}
        flex="1"
        minH={0}
        alignItems={"center"}
        justifyContent={"space-between"}
        mt={{ base: "20px", md: "60px" }}
        px={{ base: "16px", md: "0px" }}
      >
        <VStack
          w={"100%"}
          alignItems={"center"}
          justifyContent={"center"}
          height={{ base: "auto", md: "100%" }}
          mt={{ base: "0px", md: "-50px" }}
        >
          <Text
            as="h1"
            fontFamily="morabba"
            fontSize={{ base: "23px", md: "36px", lg: "50px" }}
            color="white"
            textAlign="center"
            fontWeight="700"
            mt={{ base: "0px", md: "30px", lg: "50px" }}
            mb={{ base: "10px", md: "30px", lg: "50px" }}
            sx={{
              "@media (min-width: 120em)": {
                marginBottom: "40px",
              },
            }}
            // display={{ base: isMenuOpen ? "none" : "block", md: "block" }}
            textShadow={`
    0px -5px 13.4px #FFFFFF9E,
    0px 5px 11px #0000007D,
    0px 20px 20px #0000006E,
    0px 45px 27px #00000040,
    0px 81px 32px #00000012,
    0px 126px 35px #00000003
  `}
          >
            {t("home_parsa_header_title")}
          </Text>

          <VStack
            dir={locale === "en" ? "ltr" : "rtl"}
            mb={{ base: "12px", md: "16px" }}
            mt={{ base: "25px" }}
            gap={0}
            alignItems={"center"}
            justifyContent={"center"}
            position="relative"
            borderRadius={{ base: "20px", md: "25px", lg: "30px" }}
            px={{ base: "5px", md: "8px", lg: "10px" }}
            py={
              isRecording || isAudioProcessing
                ? "3px"
                : { base: "5px", md: "10px" }
            }
            bgColor={"#FFFFFF"}
            height={
              isRecording || isAudioProcessing
                ? { base: "50px", md: "63px", lg: "63px" }
                : { base: "111px", md: "135px", lg: "163px" }
            }
            minHeight={
              isRecording || isAudioProcessing
                ? { base: "63px", md: "63px", lg: "63px" }
                : { base: "111px", md: "135px", lg: "163px" }
            }
            flexShrink={0}
            w={{ base: "100%", md: "620px", lg: "874px" }}
            transition="height 0.4s cubic-bezier(0.4, 0, 0.2, 1), padding 0.4s cubic-bezier(0.4, 0, 0.2, 1)"
            boxShadow={`
        0px 18px 40px 0px #00000040,
        0px 73px 73px 0px #00000036,
        0px 164px 99px 0px #00000021,
        0px 292px 117px 0px #0000000A,
        0px 457px 128px 0px #00000000
      `}
            sx={{
              "@media (min-width: 120em)": {
                // marginBottom: "80px",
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
            {!isRecording && !isAudioProcessing && (
              <Textarea
                resize={"none"}
                borderRadius={{ base: "20px", md: "22px", lg: "25px" }}
                ref={inputRef}
                fontSize={{ base: "14px", md: "17px", lg: "20px" }}
                fontWeight={"500"}
                width="100%"
                bgColor="#FFFFFF"
                backdropFilter="blur(9px)"
                minHeight={{ base: "57px", md: "72px", lg: "89px" }}
                textIndent="5px"
                placeholder={t("home_parsa_placeholder_input")}
                _placeholder={{
                  color: "#000000",
                  opacity: 0.3,
                }}
                dir={locale === "en" ? "ltr" : "rtl"}
                color="black"
                border="none"
                {...register("search")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleAiSearchClick();
                  }
                }}
                _focus={{
                  outline: "none",
                  boxShadow: "none",
                }}
              />
            )}
            <HStack
              w={"100%"}
              justifyContent={"space-between"}
              alignItems={"center"}
              flexWrap={{ base: "wrap", md: "nowrap" }}
              rowGap={{ base: "6px", md: 0 }}
              mt={
                isRecording || isAudioProcessing
                  ? "0px"
                  : { base: "3px", md: "8px" }
              }
              mb={{ base: "0", md: "-3px" }}
            >
              <Box
                flex={isRecording || isAudioProcessing ? "1" : "0 0 auto"}
                minW={0}
                display="flex"
                alignItems="center"
              >
                <VoiceRecorder
                  ref={voiceRecorderRef}
                  isProcessing={isAudioProcessing}
                  disabled={isAiLoading}
                  onRecorded={handleVoiceRecorded}
                  onRecordingChange={setIsRecording}
                  onProcessingStart={() => setIsAudioProcessing(true)}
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

              <HStack
                height={"100%"}
                alignItems={"center"}
                justifyContent={"end"}
                paddingY={"5px"}
              >
                {/* {!isRecording && !isAudioProcessing && (
                  <Button
                    dir={locale === "en" ? "ltr" : "rtl"}
                    bgColor={"#3646B333"}
                    h={{ base: "32px", md: "36px", lg: "40px" }}
                    w="fit-content"
                    minW={{ base: "auto", md: "140px", lg: "171px" }}
                    whiteSpace="nowrap"
                    flexShrink={0}
                    p={{ base: "6px 10px", md: "10px 13px 10px 15px" }}
                    fontSize={{ base: "12px", md: "15px", lg: "18px" }}
                    fontWeight={"700"}
                    color={"#3646B3"}
                    borderRadius="15px"
                    onClick={() => router.push(buildAskExpertUrl(isUserLogin))}
                  >
                    {t("Ask_Expert")}
                  </Button>
                )} */}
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
                  <Button
                    dir={locale === "en" ? "ltr" : "rtl"}
                    bgColor={"#081438"}
                    h={{ base: "32px", md: "36px", lg: "40px" }}
                    w={"fit-content"}
                    minW={0}
                    flexShrink={0}
                    p={{
                      base: "6px 8px",
                      md: "8px 12px",
                      lg: "10px 13px 10px 15px",
                    }}
                    fontSize={{ base: "10px", md: "14px" }}
                    iconSpacing={{ base: "3px", md: "8px" }}
                    fontWeight={"700"}
                    color={"white"}
                    borderRadius="15px"
                    isLoading={isAiLoading}
                    loadingText={t("processing")}
                    disabled={isAiLoading}
                    // disabled={isAiLoading || !timmedSearch}
                    leftIcon={
                      currentSize != "base" ? (
                        <svg
                          width="13"
                          height="14"
                          viewBox="0 0 13 14"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M6.5 0L7.09264 2.68791C7.49455 4.5087 8.81335 5.92895 10.5041 6.36177L13 7L10.5041 7.63823C8.81335 8.07105 7.49455 9.4913 7.09264 11.3121L6.5 14L5.90736 11.3121C5.50545 9.4913 4.18665 8.07105 2.49591 7.63823L0 7L2.49591 6.36177C4.18665 5.92895 5.50545 4.5087 5.90736 2.68791L6.5 0Z"
                            fill="#29CCCC"
                          />
                        </svg>
                      ) : (
                        <svg
                          width="12"
                          height="11"
                          viewBox="0 0 6 7"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M2.89814 0.694336L3.15614 1.86452C3.33111 2.6572 3.90526 3.2755 4.64132 3.46393L5.72791 3.74179L4.64132 4.01964C3.90526 4.20807 3.33111 4.82638 3.15614 5.61906L2.89814 6.78924L2.64013 5.61906C2.46516 4.82638 1.89102 4.20807 1.15496 4.01964L0.0683594 3.74179L1.15496 3.46393C1.89102 3.2755 2.46516 2.6572 2.64013 1.86452L2.89814 0.694336Z"
                            fill="#29CCCC"
                          />
                        </svg>
                      )
                    }
                    rightIcon={
                      isAiLoading ? undefined : currentSize != "base" ? (
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 18 18"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          style={{
                            transform: locale === "en" ? "scaleX(-1)" : "none",
                          }}
                        >
                          <path
                            fill-rule="evenodd"
                            clip-rule="evenodd"
                            d="M0.720694 7.78459L16.2645 0.12078C17.0776 -0.28007 18 0.365831 18 1.33614V5.32419C18 6.16725 17.4516 6.89296 16.6905 7.05663L11.0017 8.28076C10.2766 8.43656 10.2766 9.56335 11.0017 9.71937L16.6905 10.9435C17.4516 11.1072 18 11.8327 18 12.676L18 16.6638C18 17.6341 17.0776 18.2802 16.2645 17.8791L0.720694 10.2155C-0.240232 9.74163 -0.240232 8.25828 0.720694 7.78459Z"
                            fill="white"
                          />
                        </svg>
                      ) : (
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 9 9"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          style={{
                            transform: locale === "en" ? "scaleX(-1)" : "none",
                          }}
                        >
                          <path
                            fill-rule="evenodd"
                            clip-rule="evenodd"
                            d="M0.950104 4.21324L7.71712 0.8768C8.07107 0.70229 8.47266 0.983484 8.47266 1.40591V3.14211C8.47266 3.50913 8.2339 3.82507 7.90256 3.89633L5.42594 4.42925C5.11027 4.49708 5.11027 4.98763 5.42594 5.05555L7.90256 5.58848C8.2339 5.65973 8.47266 5.97557 8.47266 6.3427V8.0788C8.47266 8.50122 8.07107 8.78251 7.71712 8.60791L0.950104 5.27156C0.531765 5.06524 0.531765 4.41947 0.950104 4.21324"
                            fill="white"
                          />
                        </svg>
                      )
                    }
                    onClick={(e) => handleAiSearchClick()}
                  >
                    <Text
                      display={{
                        base:
                          !isRecording && !isAudioProcessing ? "flex" : "none",
                        md: "flex",
                      }}
                    >
                      {t("ai_response")}
                    </Text>
                  </Button>
                </Tooltip>
              </HStack>
            </HStack>
          </VStack>
          <SuggestedQuestions
            t={t}
            setValue={setValue}
            disabled={isRecording || isAudioProcessing}
          />
        </VStack>
      </VStack>
    </Box>
  );
};

export default Header;
