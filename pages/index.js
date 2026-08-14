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
  Grid,
  GridItem,
  HStack,
  Image,
  Spinner,
  Stack,
  Text,
  useBreakpointValue,
  VStack,
} from "@chakra-ui/react";
import "slick-carousel/slick/slick-theme.css";
import "slick-carousel/slick/slick.css";

import QuestionMCard from "@/components/home/mobile/questionMCard";
import QuestionCard from "@/components/questionCars";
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
import ResultSearch from "./result_search";
import { IoAdd, IoArrowBack } from "react-icons/io5";
import HeaderSlider from "@/components/home/headerSlider";
import { FiMinus } from "react-icons/fi";
const Lottie = dynamic(() => import("lottie-react"), {
  ssr: false,
});

const parsaAiList = [
  {
    titleKey: "parsa_ai_feature_1",
    icon: "/ai_home/1.png",
    color: "#E4EDFF",
  },
  {
    titleKey: "parsa_ai_feature_2",
    icon: "/ai_home/2.png",
    color: "#FFFFFF",
  },
  { titleKey: "parsa_ai_feature_3", icon: "/ai_home/3.png", color: "#E4EDFF" },
  {
    titleKey: "parsa_ai_feature_4",
    icon: "/ai_home/4.png",
    color: "#FFFFFF",
  },
  { titleKey: "parsa_ai_feature_5", icon: "/ai_home/5.png", color: "#E4EDFF" },
  {
    titleKey: "parsa_ai_feature_6",
    icon: "/ai_home/6.png",
    color: "#FFFFFF",
  },
  {
    titleKey: "parsa_ai_feature_7",
    icon: "/ai_home/7.png",
    color: "#E4EDFF",
  },
  {
    titleKey: "parsa_ai_feature_8",
    icon: "/ai_home/8.png",
    color: "#FFFFFF",
  },
];

const dropList = [
  { title: "", description: "" },
  { title: "", description: "" },
  { title: "", description: "" },
  { title: "", description: "" },
  { title: "", description: "" },
];

export default function Home({ children }) {
  const [hoveredIndex, setHoveredIndex] = useState({ selected: "", val: "" });
  const [isUserLogin, setIsUserLogin] = useState("");

  const [chatType, setChatType] = useState(1);

  const [showMore, setShowMore] = useState(false);

  const [filters, setFilters] = useQueryParams({
    category_id: withDefault(StringParam, "28"),
    search: withDefault(StringParam, ""),
    search_type: withDefault(StringParam, ""),
    type: withDefault(StringParam, ""),
    order_by: withDefault(StringParam, ""),
    model: withDefault(StringParam, "e5"),
    source: withDefault(ArrayParam, []),
    category_id: withDefault(StringParam, "28"),
    tag: withDefault(StringParam, ""),
  });

  const router = useRouter();
  const { locale } = useRouter();
  const slidesToShow = useBreakpointValue({ base: 1, md: 2, lg: 4 }); // responsive value

  const [categoryId, setCategoryId] = useState("");

  const panelsRef = useRef(null);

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

  const ArrowIcon = () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ transform: locale === "en" ? "scaleX(-1)" : "none" }}
    >
      <path
        d="M1.07567 7.73095C0.977181 7.73088 0.879667 7.71142 0.788697 7.67366C0.697728 7.63591 0.615086 7.58061 0.545489 7.51092C0.475891 7.44123 0.420701 7.35852 0.383071 7.2675C0.345441 7.17648 0.326106 7.07894 0.326172 6.98045C0.326238 6.88195 0.345702 6.78444 0.383454 6.69347C0.421205 6.6025 0.476505 6.51986 0.546196 6.45026C0.615886 6.38066 0.698602 6.32547 0.789621 6.28784C0.880641 6.25021 0.978181 6.23088 1.07667 6.23095L1.07567 7.73095ZM2.20617 6.98145L2.20617 7.73145L2.20567 7.73145L2.20617 6.98145ZM7.22467 6.23145C7.42358 6.23145 7.61435 6.31046 7.755 6.45112C7.89565 6.59177 7.97467 6.78253 7.97467 6.98144C7.97467 7.18036 7.89565 7.37112 7.755 7.51178C7.61435 7.65243 7.42358 7.73145 7.22467 7.73145L7.22467 6.23145ZM7.23392 7.73145C7.03501 7.73145 6.84424 7.65243 6.70359 7.51178C6.56294 7.37112 6.48392 7.18036 6.48392 6.98145C6.48392 6.78253 6.56294 6.59177 6.70359 6.45112C6.84424 6.31046 7.03501 6.23145 7.23392 6.23145L7.23392 7.73145ZM12.6507 6.23144C12.8496 6.23144 13.0403 6.31046 13.181 6.45112C13.3217 6.59177 13.4007 6.78253 13.4007 6.98144C13.4007 7.18036 13.3217 7.37112 13.181 7.51178C13.0403 7.65243 12.8496 7.73144 12.6507 7.73144L12.6507 6.23144ZM1.07667 6.23095L1.09542 6.23095L1.09467 7.73095L1.07567 7.73095L1.07667 6.23095ZM1.09542 6.23095L1.31792 6.23095L1.31667 7.73095L1.09467 7.73095L1.09542 6.23095ZM1.31792 6.23095L1.53992 6.23095L1.53892 7.73095L1.31667 7.73095L1.31792 6.23095ZM1.53992 6.23095L1.76242 6.2312L1.76117 7.7312L1.53892 7.73095L1.53992 6.23095ZM1.76242 6.2312L1.98442 6.23145L1.98342 7.73145L1.76117 7.7312L1.76242 6.2312ZM1.98442 6.23145L2.20667 6.23145L2.20567 7.73145L1.98342 7.73145L1.98442 6.23145ZM2.20617 6.23145L7.22467 6.23145L7.22467 7.73145L2.20617 7.73145L2.20617 6.23145ZM7.23392 6.23145L12.6507 6.23144L12.6507 7.73144L7.23392 7.73145L7.23392 6.23145Z"
        fill="#3646B3"
      />
      <path
        d="M6.42847 13.1945L1.13447 7.90021C1.01258 7.77833 0.915888 7.63363 0.84992 7.47439C0.783953 7.31514 0.75 7.14445 0.75 6.97208C0.75 6.79971 0.783953 6.62903 0.84992 6.46978C0.915888 6.31053 1.01258 6.16584 1.13447 6.04396L6.42872 0.749958"
        stroke="#3646B3"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  );

  const getKey = (pageIndex, previousPageData) => {
    // stop if no more data
    if (previousPageData && !previousPageData?.data?.result.length) return null;

    return `user/question?lang=${locale}&page=${pageIndex + 1}${
      categoryId ? `&categories__id=${categoryId}` : ""
    }${filters?.tag ? `&tags__id=${filters?.tag}` : ""}&size=40`;
  };

  const { data, size, setSize, error, isLoading, isValidating } =
    useSWRInfinite(getKey, null, { keepPreviousData: true });
  console.log(data?.flatMap((page) => page?.data?.result));
  const questions = data ? data?.flatMap((page) => page?.data?.result) : [];

  const { data: dataGeneral, error: errorGeneral } = useSWR("user/general");

  const { data: dataHadith, error: errorHadith } = useSWR("user/general/hadis");
  const { data: dataSource, error: errorSource } = useSWR("user/source");
  const { data: dataReferences, error: errorReferences } =
    useSWR("user/public-figure");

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
    router.push({
      pathname: "/chat",
      query: {
        search: search || watchSearch("search"),
        type: "ai",
        search_type: "semantic_search",
      },
    });
    // moveToQuestionBox();
  };

  const handleVoiceSearch = (text) => {
    setValueSearch("search", text);
  };

  useEffect(() => {
    setIsUserLogin(!!localStorage.getItem("token"));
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

  const shouldLockScroll = !filters?.search;

  return (
    <MainLayout
      questionsRef={questionsRef}
      register={registerSearch}
      watchSearch={watchSearch}
      setIsUserLogin={setIsUserLogin}
      isUserLogin={isUserLogin}
      scrollToSection={scrollToSection}
      // lockScroll={shouldLockScroll}
    >
      <Head>
        <title>
          {t("parsa")} | {t("main_page")}
        </title>
        <link rel="icon" href="/headerparsalogo2.png" />
      </Head>
      <Header
        scrollToSection={scrollToSection}
        data={dataGeneral?.data}
        hadith={dataHadith?.data}
        t={t}
        register={registerSearch}
        watchSearch={watchSearch}
        setValue={setValueSearch}
        resetSearch={resetSearch}
        handleClickSearch={handleClickSearch}
        handleClickSemanticSearch={handleClickSemanticSearch}
        handleClickAiSearch={handleClickAiSearch}
        handleVoiceSearch={handleVoiceSearch}
        setIsUserLogin={setIsUserLogin}
        isUserLogin={isUserLogin}
      />
      <Box
        scrollSnapAlign="start"
        w="100%"
        alignItems={"center"}
        justifyContent={"center"}
        // maxW="container.xl"
        mx="auto"
        p={{ base: "0px", md: "0px" }}
        className="questions"
        ref={questionsRef}
      >
        <Grid
          templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(4, 1fr)" }}
          templateAreas={{
            base: `"main" "right" "left" "slider"`,
          }}
          gap={"0px"}
          w={"100%"}
        >
          <GridItem
            colSpan={{ md: 4 }}
            position="relative"
            overflow="hidden"
            bgColor="#F2F2F2"
            backdropFilter="blur(20px)"
            height="880px"
            display="flex"
            flexDir={"row"}
            alignItems="center"
            justifyContent="center"
            id="aboutus"
            backgroundImage="url('/bg3.jpg')"
            bgSize="cover" // 👈 this makes it cover the container
            bgRepeat="no-repeat"
            bgPosition="center"
          >
            <Image
              src="/aboutus.png"
              w={"610px"}
              h={"610px"}
              mt={{ base: "0", lg: "60px" }}
            />
            <VStack
              w={"580px"}
              alignItems={"start"}
              h={"400px"}
              gap={"20px"}
              dir={locale === "en" ? "ltr" : "rtl"}
            >
              <Text
                color={"#3646B3"}
                fontSize={"33px"}
                fontFamily={"morabba"}
                fontWeight={"800"}
              >
                {t("about_parsa_title")}
              </Text>
              <Text
                whiteSpace="pre-line"
                fontSize={"16px"}
                lineHeight={"180%"}
                align={"justify"}
              >
                {t("about_parsa_description")}
              </Text>
              <Button
                color={"#3646B3"}
                bgColor={"#F9C96D4D"}
                minH={"40px"}
                w={"178px"}
                borderRadius={"20px"}
                boxShadow="0px 19px 24.1px 0px #0000001A"
                border={"1px solid #f6efe34d"}
                fontSize={"16px"}
                fontFamily={"iransans"}
                fontWeight={"700"}
                gap={"10px"}
              >
                <ArrowIcon />
                {t("read_more")}
              </Button>
            </VStack>
          </GridItem>

          <GridItem
            colSpan={{ md: 4 }}
            position="relative"
            overflow="hidden"
            minH="486px"
            display="flex"
            flexDir={"column"}
            gap={"30px"}
            alignItems="center"
            justifyContent="start"
            pt={"50px"}
            id="features"
            backgroundImage="url('/bg2.jpg')"
            bgSize="cover" // 👈 this makes it cover the container
            bgRepeat="no-repeat"
            bgPosition="center"
          >
            <Text
              fontSize={"33px"}
              fontFamily={"morabba"}
              fontWeight={"800"}
              color={"#FFFFFF"}
            >
              {t("Parsa_features")}
            </Text>
            <HeaderSlider t={t} />
          </GridItem>

          <GridItem
            colSpan={{ md: 4 }}
            position="relative"
            overflow="hidden"
            bgColor="#F2F2F2"
            backdropFilter="blur(20px)"
            minH="704px"
            display="flex"
            flexDir={"column"}
            gap={"30px"}
            alignItems="center"
            justifyContent="center"
          >
            <Box as={VStack} maxW="container.xl" gap={"20px"}>
              <HStack position={"relative"}>
                <Image
                  src="/aistarb.png"
                  color={"black"}
                  position={"absolute"}
                  right={"-45px"}
                  top={"-10px"}
                />
                <Image
                  src="/aistarb.png"
                  color={"black"}
                  w={"20px"}
                  position={"absolute"}
                  right={"-25px"}
                  top={"15px"}
                />
                <Text
                  fontSize={"33px"}
                  fontFamily={"morabba"}
                  fontWeight={"800"}
                  color={"#3646B3"}
                >
                  {t("Parsa_AI")}
                </Text>
              </HStack>
              <Grid templateColumns="repeat(4, 1fr)" gap={6} w={"100%"}>
                {parsaAiList?.map((item) => (
                  <GridItem
                    as={VStack}
                    alignItems={"center"}
                    justifyContent={"center"}
                    w={"100%"}
                    h={"216px"}
                    bgColor={item?.color}
                    borderRadius={"30px"}
                    p={"16px"}
                    boxShadow="0px 32px 75.9px 0px #00000026"
                  >
                    <Image src={item?.icon} w={"110px"} h={"110px"} />
                    <Text
                      fontFamily={"iransans"}
                      fontWeight={500}
                      fontSize={"16px"}
                      lineHeight={"150%"}
                      textAlign={"center"}
                    >
                      {t(item?.titleKey)}
                    </Text>
                  </GridItem>
                ))}
              </Grid>
            </Box>
          </GridItem>

          <GridItem
            // order={4}
            colSpan={{ md: 4 }}
            w={"calc( 100% - 0px )"}
            maxW={{ base: "calc( 100vw - 0px )", md: "100vw" }}
            whiteSpace="normal"
            as={Stack}
            alignItems={"center"}
            gap={"50px"}
            my={"100px"}
          >
            <Box maxW="container.xl" id="resources">
              {dataReferences?.data && (
                <SliderCom
                  items={dataReferences?.data?.result?.map((val) => ({
                    title: val?.full_name,
                    image: val?.image_url,
                    id: val?.id,
                    link: val?.website,
                    buttoh: "اطلاعات بیشتر",
                  }))}
                  height={"fit-content"}
                  borderRadius={"5px"}
                  title={t("sources")}
                />
              )}
            </Box>

            <Box w={"100%"} height={"min-content"} maxW="container.xl">
              <VStack mt={"20px"} w={"100%"} alignItems={"start"}>
                {dataSource?.data && (
                  <SliderSource
                    items={dataSource?.data?.map((val) => ({
                      title: val?.fa_source_name,
                      image: val?.logo_link,
                      id: val?.id,
                      count: val?.question_count,
                      link: val?.source_link,
                      buttoh: "اطلاعات بیشتر",
                    }))}
                    height={"133px"}
                    borderRadius={"5px"}
                    title={t("sources_title")}
                  />
                )}
              </VStack>
            </Box>

            <Box
              width="container.md"
              as={Stack}
              justifyContent={"center"}
              alignItems={"center"}
              gap={"20px"}
              id="questions"
            >
              <Text
                color="#3646B3"
                fontSize={"31px"}
                fontWeight={"800"}
                fontFamily="morabba"
              >
                {t("FAQ_title")}
              </Text>
              <Accordion allowToggle w={"100%"}>
                {dropList?.map((item) => (
                  <AccordionItem
                    w="100%"
                    border="none"
                    mb="10px"
                    borderRadius="12px"
                  >
                    {({ isExpanded }) => (
                      <Box
                        bg={isExpanded ? "#E2E6FF" : "#EBEDF880"}
                        borderRadius="12px"
                      >
                        <AccordionButton
                          as={HStack}
                          justifyContent="space-between"
                          height="78px"
                          borderRadius="12px"
                        >
                          <Box
                            fontSize="21px"
                            fontWeight="800"
                            fontFamily="iransans"
                          >
                            این ابزار هوشمند چگونه به سؤالات پاسخ می‌دهد؟
                          </Box>

                          {isExpanded ? (
                            <FiMinus fontSize="25px" />
                          ) : (
                            <IoAdd fontSize="25px" />
                          )}
                        </AccordionButton>

                        <AccordionPanel pb={4}>
                          Lorem ipsum dolor sit amet, consectetur adipiscing
                          elit.
                        </AccordionPanel>
                      </Box>
                    )}
                  </AccordionItem>
                ))}
              </Accordion>
            </Box>
          </GridItem>

          <GridItem
            colSpan={{ md: 4 }}
            position="relative"
            overflow="hidden"
            bgColor="#62616176"
            backdropFilter="blur(20px)"
            minH="326px"
            display="flex"
            flexDir={"row"}
            gap={"80px"}
            alignItems="center"
            justifyContent="center"
            backgroundImage="url('/homebg.jpg')"
            id="contacts"
            dir={locale === "en" ? "ltr" : "rtl"}
          >
            <Text
              fontSize={"33px"}
              ß
              fontFamily={"morabba"}
              fontWeight={"800"}
              color={"#FFFFFF"}
              textAlign={"center"}
            >
              {t("ask_for_free_title")}
            </Text>
            <Button
              h={"83px"}
              bgColor={"#F9C96D"}
              color={"#3646B3"}
              borderRadius={"32px"}
              fontSize={"32px"}
              fontWeight={"800"}
              fontFamily={"iransans"}
              leftIcon={<Image src="/aistar.png" />}
              w={"385px"}
              dir={locale === "en" ? "ltr" : "rtl"}
              gap={"25px"}
            >
              {t("Chat_with_Parsa")}
            </Button>
          </GridItem>

          {/* <GridItem
            p={{ base: 0, md: "0" }}
            order={{ base: 1, md: 2 }}
            as={GridItem}
            colSpan={{ md: 4 }}
            w="calc( 100% - 10px )"
            overflowWrap="break-word"
            wordBreak="break-word"
            maxW="100vw"
            whiteSpace="normal"
            pr={{ base: 0, md: "21px" }}
            area={{ base: "main", md: "auto" }}
          >
            {!filters?.search ? (
              false ? (
                <HStack
                  w={"100%"}
                  alignItems={"center"}
                  justifyContent={"center"}
                >
                  <Spinner />
                </HStack>
              ) : (
                <>
                  <VStack display={{ base: "none", md: "flex" }} mt={"70px"}>
                    {questions?.map((item, index) => (
                      <QuestionCard
                        key={index}
                        data={item}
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
              )
            ) : (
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
              />
            )}
          </GridItem> */}
        </Grid>
      </Box>
    </MainLayout>
  );
}
