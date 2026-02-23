import {
  Avatar,
  Box,
  Button,
  Center,
  chakra,
  Container,
  Divider,
  Flex,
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
  Spinner,
  Stack,
  Text,
  Textarea,
  Tooltip,
  useBreakpoint,
  useBreakpointValue,
  useToast,
  VStack,
} from "@chakra-ui/react";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/router";
import React, { useEffect, useRef, useState } from "react";
import CountUp from "react-countup";
import { IoIosArrowDown } from "react-icons/io";
import { IoArrowBack, IoMic, IoSearch } from "react-icons/io5";
import { TfiClose } from "react-icons/tfi";
import Recorder from "recorder-js";
import useSWRMutation from "swr/mutation";
import { baseUrl } from "../lib/api";
import { useUser } from "@/context/UserContext";
import NextLink from "next/link";

const siteData = [
  {
    title: "سوال",
    number: "234",
    t_title: "question",
  },
  {
    title: "برچسب",
    number: "52353",
    t_title: "tag",
  },
  {
    title: "مرجع",
    number: "43",
    t_title: "reference",
  },
  {
    title: "منبع",
    number: "2",
    size: "base",
    t_title: "source",
  },
];

const SuggestionList = {
  rulings: [
    "اگر کسی در نماز شک کند که رکعت سوم است یا چهارم، چه حکمی دارد؟",
    "آیا روزه گرفتن برای فردی که مسافرت می‌رود واجب است یا باید افطار کند؟",
    "شرایط صحیح بودن وضو چیست؟",
    "اگر لباس نمازگزار نجس باشد ولی خبر نداشته باشد، حکم نماز چیست؟",
  ],
  beliefs: [
    "اصول دین در مذهب شیعه کدام‌اند و چرا تقلید در آن‌ها جایز نیست؟",
    "مفهوم امامت در اعتقاد شیعه چه جایگاهی دارد؟",
    "چرا شیعیان به عصمت پیامبران و امامان معتقدند؟",
    "تفاوت «عدل الهی» در اصول اعتقادی شیعه با برخی مکاتب دیگر اسلامی چیست؟",
  ],
  history: [
    "مهم‌ترین وقایع دوران دعوت مخفیانه پیامبر اسلام چه بودند؟",
    "پیمان عقبه اول و دوم چه نقشی در هجرت پیامبر به مدینه داشتند؟",
    "چرا واقعه غدیر خم در تاریخ اسلام اهمیت ویژه‌ای دارد؟",
    "صلح حدیبیه چه نتایجی برای گسترش اسلام داشت؟",
  ],
  family: [
    "مهم‌ترین عوامل ایجاد تعارض بین زوجین چیست؟",
    "چگونه می‌توان مهارت گفت‌وگوی سالم در خانواده را تقویت کرد؟",
    "نقش همدلی در حل اختلافات خانوادگی چیست؟",
    "مرزهای سالم (Boundaries) در روابط خانوادگی به چه معناست؟",
  ],
};

const dataTranslate = {
  سوال: "question_count",
  برچسب: "tag_count",
  منبع: "source_count",
  مرجع: "public_figure_count",
};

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

const postRequest = (url, { arg }) => {
  return axios.post(baseUrl + url, arg);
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
}) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const { dataMe } = useUser();

  const [displayed, setDisplayed] = useState("");
  const [index, setIndex] = useState(0); // which string
  const [charIndex, setCharIndex] = useState(0);
  const [suggestion, setSuggestion] = useState("rulings");

  const toast = useToast();

  const currentSize = useBreakpointValue({ base: "base", md: "md", lg: "lg" });

  const { locale, asPath } = router;

  const inputRef = useRef(null);
  const mediaRecorderRef = useRef(null);

  const breakpoint = useBreakpoint();

  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [audioChunks, setAudioChunks] = useState([]);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [voiceText, setVoiceText] = useState("");
  const [searchActive, setSearchActive] = useState(false);
  const [recordingActive, setRecordingActive] = useState(false);
  const [showInput, setShowInput] = useState(false);
  const [loadingRecording, setLoadingRecording] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const audioContextRef = useRef(null);
  const streamRef = useRef(null);
  const recorderRef = useRef(null);

  const { trigger: uploadAudio, isMutating } = useSWRMutation(
    "user/asr",
    sendAudio,
    {
      onSuccess: (data) => {
        handleVoiceSearch(data?.data?.text);
      },
    },
  );

  // const handleMicClick = async () => {
  //   try {
  //     const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  //     mediaRecorderRef.current = new MediaRecorder(stream);
  //     mediaRecorderRef.current.start();
  //     setIsRecording(true);

  //     mediaRecorderRef.current.ondataavailable = (e) => {
  //       const audioBlob = new Blob([e.data], { type: "audio/wav" });
  //       const audioUrl = URL.createObjectURL(audioBlob);
  //     };
  //   } catch (error) {
  //     console.error("Microphone access denied:", error);
  //   }
  // };

  const handleCancelRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleMicClick = async () => {
    setRecordingActive(true);

    if (isRecording) return;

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
  };

  const handleStopRecording = async () => {
    if (!recorderRef.current || !isRecording) return;

    setLoadingRecording(true);

    const { blob } = await recorderRef.current.stop();

    // Stop mic
    streamRef.current.getTracks().forEach((track) => track.stop());
    setIsRecording(false);

    try {
      const audioContext = audioContextRef.current;
      const arrayBuffer = await blob.arrayBuffer();

      // Decode WAV (stereo → AudioBuffer)
      const decodedBuffer = await audioContext.decodeAudioData(arrayBuffer);

      // Force mono
      const monoBuffer = audioContext.createBuffer(
        1,
        decodedBuffer.length,
        decodedBuffer.sampleRate,
      );
      monoBuffer.copyToChannel(decodedBuffer.getChannelData(0), 0);

      // Encode REAL mono WAV
      const monoWavBlob = encodeMonoWav(monoBuffer);

      // Upload ✅
      const response = await uploadAudio(monoWavBlob);
      console.log("Upload response:", response);
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setLoadingRecording(false);
      setRecordedBlob(null);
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
    }, 40); // typing speed

    return () => clearTimeout(timeout);
  }, [charIndex, index]);

  useEffect(() => {
    setIsUserLogin(!!localStorage.getItem("token"));
  }, []);

  const handleAiResponse = () => {
    handleClickAiSearch();
  };

  const handleProfileLink = (link) => {
    router.push(link);
  };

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
  return (
    <Box
      // marginTop={{ base: "60px", md: "100px" }}
      as={Stack}
      justifyContent={"center"}
      alignItems={"center"}
      width="100%"
      height={"100vh"}
      scrollSnapAlign="start"
      scrollSnapStop="always"
      bg={"#3646B3"}
      p={2}
      px={4}
      borderBottom={"1px"}
      borderBottomColor={"gray.200"}
      bgImage={"/homebg.jpg"}
      bgSize="cover" // 👈 this makes it cover the container
      bgRepeat="no-repeat"
      bgPosition="center"
      position={"relative"}
    >
      <HStack
        maxW="container.xl"
        height={"40px"}
        justifyContent="space-between"
        w="100%"
        mt={{ base: "0px", md: "10px" }}
        alignItems="center" // make sure children align properly
      >
        <HStack>
          <NextLink href="/" passHref>
            <Link>
              <Image
                src="./headerquestionlogo.png"
                width={{ base: "16px", md: "29px" }}
                height={{ base: "23px", md: "42px" }}
                ml={{ base: "0px", md: "5px" }}
                cursor={"pointer"}
              />
            </Link>
          </NextLink>
          <NextLink href="/" passHref>
            <Link>
              <Image
                src="/headerparsalogo.png"
                width={{ base: "56px", md: "100px" }}
                height={{ base: "23px", md: "41px" }}
                cursor="pointer"
              />
            </Link>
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
                <Text fontSize="20px">
                  {locale == "en"
                    ? t("header_english")
                    : locale == "fa"
                      ? t("header_persian")
                      : locale == "ar" && t("header_arabic")}
                </Text>
                <IoIosArrowDown width="12px" fontSize="12px" />
              </HStack>
            </MenuButton>
            <MenuList>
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

        <HStack align="center">
          {!isUserLogin ? (
            <HStack
              zIndex={99}
              height={"60px"}
              width={"fit-content"}
              cursor="pointer"
              onClick={() => router.push("/login")}
              role="group" // 👈 important: allows child hover detection
              alignItems={"center"}
              justifyContent={"center"}
              transition="all 0.3s ease" // smooth hover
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
              <Text
                fontFamily="iransans"
                fontWeight="500"
                fontSize={{ base: "10px", md: "20px" }}
                color="white"
              >
                {t("log_sub")}
              </Text>

              <Image
                src="/adduserheader.png"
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
            isOpen={isOpen}
            onOpen={() => setIsOpen(true)}
            onClose={() => setIsOpen(false)}
            placement="bottom-end"
          >
            <MenuButton
              as={Button}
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
                    <IconButton
                      icon={<TfiClose size={"20px"} />}
                      bgColor={"#3646B31A"}
                    />
                  ) : (
                    <Image
                      src="/menuheader.png"
                      height={{ base: "17px", md: "29px" }}
                      width={{ base: "17px", md: "28px" }}
                    />
                  )}
                </MotionBox1>
              </AnimatePresence>
              {/* <Image
                src="/menuheader.png"
                height={{ base: "17px", md: "29px" }}
                width={{ base: "17px", md: "28px" }}
                mr={{ base: "5px", md: "20px" }}
              /> */}
            </MenuButton>

            <AnimatePresence>
              {isOpen && (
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
      <VStack
        height={"100vh"}
        as={Container}
        maxW="5xl"
        w={"100%"}
        alignItems={"center"}
        justifyContent={"space-between"}
        mt={{ base: "0px", md: "60px" }}
      >
        <VStack
          w={"100%"}
          alignItems={"center"}
          justifyContent={"center"}
          height={"100%"}
          mt={{ base: isMenuOpen ? "-260px" : "-80px", md: "-50px" }}
        >
          <Text
            fontFamily="morabba"
            fontSize={{ base: "39px", md: "50px" }}
            color="white"
            textAlign="center"
            fontWeight="700"
            mb={{ base: "20px" }}
            sx={{
              "@media (min-width: 120em)": {
                marginBottom: "40px",
              },
            }}
            display={{ base: isMenuOpen ? "none" : "block", md: "block" }}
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

          {!isMenuOpen && (
            <Box
              display={{ base: "flex", md: "none" }}
              w={{ base: "380px", md: "545px" }}
              h={{ base: "101px", md: "127px" }}
              flexDir={"column"}
              borderRadius="13px"
              position="relative"
              bg="#FFFFFF12"
              backdropFilter="blur(5px)"
              padding={"15px"}
              mb={"20px"}
              // sx={{
              //   overflow: "hidden", // ensures rounded corners
              //   _before: {
              //     content: '""',
              //     position: "absolute",
              //     inset: 0,
              //     borderRadius: "13px",
              //     padding: "0.7px", // border thickness
              //     background:
              //       "linear-gradient(180deg, rgba(255, 255, 255, 0.55) 0%, rgba(255, 255, 255, 0) 36.54%, rgba(255, 255, 255, 0) 72.12%, rgba(255, 255, 255, 0.33) 100%)",
              //     WebkitMask:
              //       "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
              //     WebkitMaskComposite: "xor",
              //     maskComposite: "exclude",
              //     pointerEvents: "none",
              //   },
              // }}
            >
              <Text
                color={"#76FFFF"}
                wordBreak="break-word"
                align={"justify"}
                mb={"5px"}
                fontSize={{ base: "6px", md: "10px" }}
                fontFamily={"doran"}
              >
                {hadith?.Masoum?.MasoumTitle}:
              </Text>
              <Text
                color={"#76FFFF"}
                wordBreak="break-word"
                align={"justify"}
                mb={"15px"}
                fontWeight={"700"}
                fontSize={{ base: "9px", md: "14px" }}
                fontFamily={"doran"}
              >
                {hadith?.Texts?.[0]?.HadithSimpleText}
              </Text>
              <Text
                color={"#76FFFF"}
                wordBreak="break-word"
                align={"justify"}
                fontWeight={"400"}
                fontSize={{ base: "7px", md: "12px" }}
                fontFamily={"doran"}
              >
                {hadith?.Texts?.[1]?.HadithSimpleText}
              </Text>
            </Box>
          )}

          <VStack
            mb={{ base: "20px", md: "45px" }}
            gap={0}
            alignItems={"center"}
            position="relative"
            borderRadius={{ base: "9px", md: "20px" }}
            p={{ base: "5px", md: "12px" }}
            bgColor={"#FFFFFF"}
            height={{ base: "111px", md: "163px" }}
            width={{ base: "380px", md: "874px" }}
            boxShadow={`
        0px 18px 40px 0px #00000040,
        0px 73px 73px 0px #00000036,
        0px 164px 99px 0px #00000021,
        0px 292px 117px 0px #0000000A,
        0px 457px 128px 0px #00000000
      `}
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
              borderRadius={{ base: "5px", md: "10px" }}
              ref={inputRef}
              fontSize={{ base: "14px", md: "20px" }}
              fontWeight={"500"}
              width={{ base: "370px", md: "850px" }}
              bgColor="#EBEDF8"
              backdropFilter="blur(9px)"
              minHeight={{ base: "57px", md: "89px" }}
              height={{ base: "57px", md: "89px" }}
              textIndent="5px"
              placeholder={
                isRecording
                  ? t("listening")
                  : "در میان هزاران پرسش و پاسخ جستجو کنید..."
              }
              color="black"
              border="none"
              {...register("search")}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAiResponse();
                }
              }}
            />
            <HStack
              w={"100%"}
              justifyContent={"space-between"}
              alignItems={"center"}
              mt={{ base: "3px", md: "5px" }}
            >
              <Flex align="center" gap="2">
                <>
                  {!isRecording ? (
                    isMutating ? (
                      <Spinner color="black" />
                    ) : (
                      <Icon
                        as={IoMic}
                        fontSize={{ base: "16px", md: "25px" }}
                        color="#3646B3"
                        cursor="pointer"
                        mr="10px"
                        onClick={handleMicClick}
                      />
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
                        onClick={async () => {
                          handleStopRecording();
                          // setTimeout(handleUpload, 500);
                        }}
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
                            <feComposite in2="hardAlpha" operator="out" />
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
                      <Image src="/Device.png" height={"40px"} />
                    </HStack>
                  )}
                </>

                {/* } */}
                {!isRecording && (
                  <Menu
                    isOpen={isMenuOpen}
                    onOpen={() => setIsMenuOpen(true)}
                    onClose={() => setIsMenuOpen(false)}
                  >
                    {({ isOpen }) => (
                      <>
                        <MenuButton
                          as={Button}
                          rightIcon={
                            <Box
                              transition="transform 0.25s ease"
                              transform={
                                isOpen ? "rotate(180deg)" : "rotate(0deg)"
                              }
                              display="flex"
                              alignItems="center"
                              mr={"10px"}
                            >
                              <IoIosArrowDown fontSize={"20px"} />
                            </Box>
                          }
                          mr="10px"
                          bgColor="#EBEDF8"
                          color="#3646B3"
                          borderRadius="10px"
                          h={{ base: "32px", md: "40px" }}
                          fontSize={"12px"}
                        >
                          {t("suggested_questions")}
                        </MenuButton>

                        <Portal>
                          <MenuList
                            borderRadius="12px"
                            zIndex={2000}
                            width={{ base: "380px", md: "874px" }}
                            bgColor="#EBEDF8"
                            sx={{
                              transform: `translate3d(${currentSize == "base" ? "20px" : currentSize == "md" ? "130px" : "65px"}, ${currentSize == "base" ? "0px" : "3px"}, 0) !important`,
                            }}
                          >
                            <VStack
                              align="stretch"
                              px={{ base: "5px", md: "10px" }}
                              py={{ base: "0px", md: "5px" }}
                            >
                              <HStack
                                w="100%"
                                gap={{ base: "5px", md: "12px" }}
                              >
                                <Button
                                  h={{ base: "36px", md: "40px" }}
                                  borderRadius="10px"
                                  w="100%"
                                  size="sm"
                                  bgColor={
                                    suggestion === "rulings"
                                      ? "#3646B3"
                                      : "#3646B31A"
                                  }
                                  color={
                                    suggestion === "rulings"
                                      ? "white"
                                      : "#3646B3"
                                  }
                                  onClick={() => setSuggestion("rulings")}
                                  fontSize={{ base: "12px", md: "12px" }}
                                >
                                  احکام
                                </Button>

                                <Button
                                  h={{ base: "36px", md: "40px" }}
                                  borderRadius="10px"
                                  w="100%"
                                  size="sm"
                                  bgColor={
                                    suggestion === "beliefs"
                                      ? "#3646B3"
                                      : "#3646B31A"
                                  }
                                  color={
                                    suggestion === "beliefs"
                                      ? "white"
                                      : "#3646B3"
                                  }
                                  onClick={() => setSuggestion("beliefs")}
                                  fontSize={{ base: "12px", md: "12px" }}
                                >
                                  اعتقادات
                                </Button>

                                <Button
                                  h={{ base: "36px", md: "40px" }}
                                  borderRadius="10px"
                                  w="100%"
                                  size="sm"
                                  bgColor={
                                    suggestion === "history"
                                      ? "#3646B3"
                                      : "#3646B31A"
                                  }
                                  color={
                                    suggestion === "history"
                                      ? "white"
                                      : "#3646B3"
                                  }
                                  onClick={() => setSuggestion("history")}
                                  fontSize={{ base: "12px", md: "12px" }}
                                >
                                  تاریخ و سیره
                                </Button>

                                <Button
                                  h={{ base: "36px", md: "40px" }}
                                  borderRadius="10px"
                                  w="100%"
                                  size="sm"
                                  bgColor={
                                    suggestion === "family"
                                      ? "#3646B3"
                                      : "#3646B31A"
                                  }
                                  color={
                                    suggestion === "family"
                                      ? "white"
                                      : "#3646B3"
                                  }
                                  onClick={() => setSuggestion("family")}
                                  fontSize={{ base: "12px", md: "12px" }}
                                >
                                  مشاوره و خانواده
                                </Button>
                              </HStack>

                              <Box mt="15px" px="10px">
                                {SuggestionList?.[suggestion]?.map(
                                  (sug, index) => (
                                    <VStack
                                      key={sug}
                                      w="100%"
                                      alignItems="start"
                                      cursor="pointer"
                                      onClick={() => setValue("search", sug)}
                                    >
                                      <Text
                                        fontWeight="400"
                                        fontSize={{ base: "12px", md: "16px" }}
                                      >
                                        {sug}
                                      </Text>

                                      {index <
                                        SuggestionList[suggestion].length -
                                          1 && (
                                        <Divider
                                          my="8px"
                                          borderColor="#000"
                                          opacity="0.1"
                                        />
                                      )}
                                    </VStack>
                                  ),
                                )}
                              </Box>
                            </VStack>
                          </MenuList>
                        </Portal>
                      </>
                    )}
                  </Menu>
                )}
              </Flex>

              <HStack
                height={"100%"}
                alignItems={"center"}
                justifyContent={"end"}
                paddingY={"5px"}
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
                  <Button
                    bgColor={"#081438"}
                    w={{ base: "80px", md: "179px" }}
                    height={{ base: "32px", md: "40px" }}
                    width={{ base: "150px" }}
                    fontSize={{ base: "12px", md: "14px" }}
                    fontWeight={"700"}
                    color={"white"}
                    borderRadius="10px"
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
                      currentSize != "base" ? (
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
                    onClick={(e) => handleAiResponse()}
                  >
                    {t("ai_response")}
                  </Button>
                </Tooltip>
              </HStack>
            </HStack>
          </VStack>

          <Box
            display={{ base: "none", md: "flex" }}
            flexDir={"column"}
            w={{ base: "380px", md: "545px" }}
            h={{ base: "101px", md: "127px" }}
            borderRadius="13px"
            position="relative"
            bg="#FFFFFF12"
            backdropFilter="blur(5px)"
            padding={"15px"}
          >
            <Text
              color={"#76FFFF"}
              wordBreak="break-word"
              align={"justify"}
              mb={"5px"}
              fontSize={{ base: "6px", md: "10px" }}
              fontFamily={"doran"}
            >
              {hadith?.Masoum?.MasoumTitle}:
            </Text>
            <Text
              color={"#76FFFF"}
              wordBreak="break-word"
              align={"justify"}
              mb={"15px"}
              fontWeight={"700"}
              fontSize={{ base: "9px", md: "14px" }}
              fontFamily={"doran"}
            >
              {hadith?.Texts?.[0]?.HadithSimpleText}
            </Text>
            <Text
              color={"#76FFFF"}
              wordBreak="break-word"
              align={"justify"}
              fontWeight={"400"}
              fontSize={{ base: "7px", md: "12px" }}
              fontFamily={"doran"}
            >
              {hadith?.Texts?.[1]?.HadithSimpleText}
            </Text>
          </Box>
          <HStack
            as={Center}
            justifyContent="center"
            w="fit-content"
            mt={"20px"}
          >
            {siteData?.map((item, index) => (
              <React.Fragment key={index}>
                <VStack
                  position="relative"
                  bgColor="#FFFFFF12"
                  borderRadius={{ base: "9px", md: "13px" }}
                  spacing={0}
                  w={{ base: "88px", md: "132px" }}
                  h={{ base: "48px", md: "65px" }}
                  textAlign="center"
                  display={item?.size != breakpoint ? "flex" : "none"}
                  justifyContent="center"
                  p="5px"
                  backdropFilter="blur(4px)"
                  overflow="hidden"
                >
                  <CountUp
                    start={0}
                    end={data?.[dataTranslate?.[item?.title]]}
                    duration={2.75}
                    decimals={0}
                    onEnd={() => console.log("Ended! 👏")}
                    onStart={() => console.log("Started! 💨")}
                  >
                    {({ countUpRef, start }) => {
                      // Automatically start count on mount
                      useEffect(() => {
                        start();
                      }, [start]);

                      return (
                        <Stack>
                          <Text
                            color="white"
                            fontWeight="300"
                            ref={countUpRef}
                            fontSize={{ base: "14px", md: "20px" }}
                          >
                            {item?.number}
                          </Text>
                        </Stack>
                      );
                    }}
                  </CountUp>
                  <Text
                    color="white"
                    fontWeight="200"
                    fontSize={{ base: "9px", md: "14px" }}
                  >
                    {t(item?.t_title)}
                  </Text>
                </VStack>

                {/* Only add divider if it's not the last item */}
              </React.Fragment>
            ))}
          </HStack>
        </VStack>
        <Box
          as={VStack}
          alignItems="center"
          role="group"
          cursor="pointer"
          position={"relative"}
          mb={"30px"}
          width={"100px"}
          bottom={"0px"}
          onClick={() => {
            const el = document.querySelector(".questions");
            if (el) {
              el.scrollIntoView({ behavior: "smooth" });
            }
          }}
        >
          <Image
            src="./navigate2.png"
            transition="all 0.3s ease"
            height="7px"
            w={"2px"}
            _groupHover={{ height: "40px" }}
            position={"absolute"}
            bottom={"12px"}
          />
          <Image src="./navigate.png" w={"36px"} />
        </Box>
      </VStack>
    </Box>
  );
};

export default Header;
