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
  { title: "faq_question_title_1", description: "faq_question_description_1" },
  { title: "faq_question_title_2", description: "faq_question_description_2" },
  { title: "faq_question_title_3", description: "faq_question_description_3" },
  { title: "faq_question_title_4", description: "faq_question_description_4" },
  { title: "faq_question_title_5", description: "faq_question_description_5" },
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
            flexDir={slidesToShow == 1 ? "column" : "row"}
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
              w={slidesToShow == 1 ? "391px" : "610px"}
              h={slidesToShow == 1 ? "391px" : "610px"}
            />
            <VStack
              w={slidesToShow == 1 ? "100%" : "580px"}
              px={slidesToShow == 1 ? "30px" : "0px"}
              alignItems={"start"}
              h={"400px"}
              gap={"20px"}
              dir={locale === "en" ? "ltr" : "rtl"}
            >
              <Text
                color={"#3646B3"}
                fontSize={slidesToShow == 1 ? "25px" : "33px"}
                fontFamily={"morabba"}
                fontWeight={"800"}
              >
                {t("about_parsa_title")}
              </Text>
              <Text
                fontSize={slidesToShow == 1 ? "12px" : "16px"}
                lineHeight={"180%"}
                align={"justify"}
              >
                {" "}
                {t("about_parsa_description")}
              </Text>
              <Button
                leftIcon={<IoArrowBack />}
                color={"#3646B3"}
                bgColor={"#F9C96D4D"}
                minH={slidesToShow == 1 ? "25px" : "40px"}
                w={slidesToShow == 1 ? "114px" : "178px"}
                borderRadius={"20px"}
                boxShadow="0px 19px 24.1px 0px #0000001A"
                border={"1px solid #f6efe34d"}
                fontSize={slidesToShow == 1 ? "10px" : "16px"}
                fontFamily={"iransans"}
                fontWeight={"700"}
              >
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
              fontSize={slidesToShow == 1 ? "25px" : "33px"}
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
            alignItems="stretch"
            justifyContent="center"
            padding={slidesToShow == 1 ? "30px" : "0px"}
          >
            <Box
              as={VStack}
              maxW="container.xl"
              mx={"auto"}
              w={"100%"}
              gap={"20px"}
            >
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
                  fontSize={slidesToShow == 1 ? "25px" : "33px"}
                  fontFamily={"morabba"}
                  fontWeight={"800"}
                  color={"#3646B3"}
                >
                  {t("Parsa_AI")}
                </Text>
              </HStack>
              <Grid
                templateColumns={{
                  base: "repeat(2, 1fr)",
                  md: "repeat(4, 1fr)",
                }}
                gap={6}
                w={"100%"}
              >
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
                    gap={{ base: "10px" }}
                  >
                    <Image src={item?.icon} w={"110px"} h={"110px"} />
                    <Text
                      fontFamily={"iransans"}
                      fontWeight={500}
                      fontSize={slidesToShow == 1 ? "13px" : "16px"}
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
            maxW={{ base: "100vw", md: "100vw" }}
            overflow={"hidden"}
            whiteSpace="normal"
            as={Stack}
            alignItems={"center"}
            gap={"50px"}
            my={"100px"}
          >
            <Box
              w={"100%"}
              height={"min-content"}
              maxW="container.xl"
              id="resources"
            >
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
              width={slidesToShow == 1 ? "100%" : "container.md"}
              as={Stack}
              justifyContent={"center"}
              alignItems={"center"}
              gap={"20px"}
              id="questions"
              px={slidesToShow == 1 ? "20px" : "0px"}
            >
              <Text
                color="#3646B3"
                fontSize={slidesToShow == 1 ? "25px" : "31px"}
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
                    dir={locale === "en" ? "ltr" : "rtl"}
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
                            fontSize={{ base: "15px", md: "21px" }}
                            fontWeight="800"
                            fontFamily="iransans"
                          >
                            {t(item?.title)}
                          </Box>

                          {isExpanded ? (
                            <FiMinus fontSize="25px" />
                          ) : (
                            <IoAdd fontSize="25px" />
                          )}
                        </AccordionButton>

                        <AccordionPanel pb={4}>
                          {t(item?.description)}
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
            flexDir={slidesToShow == 1 ? "column" : "row"}
            gap={"80px"}
            alignItems="center"
            justifyContent="center"
            backgroundImage="url('/homebg.jpg')"
            id="contacts"
            dir={locale === "en" ? "ltr" : "rtl"}
          >
            <Text
              fontSize={slidesToShow == 1 ? "29px" : "33px"}
              ß
              fontFamily={"morabba"}
              fontWeight={"800"}
              color={"#FFFFFF"}
              textAlign={"center"}
              px={slidesToShow == 1 ? "20px" : "0px"}
              letterSpacing={locale === "en" ? "3px" : "inherit"}
            >
              {t("ask_for_free_title")}
            </Text>
            <Button
              h={slidesToShow == 1 ? "59px" : "83px"}
              bgColor={"#F9C96D"}
              color={"#3646B3"}
              borderRadius={"32px"}
              fontSize={slidesToShow == 1 ? "23px" : "32px"}
              fontWeight={"800"}
              fontFamily={"iransans"}
              leftIcon={<Image src="/aistar.png" />}
              w={slidesToShow == 1 ? "275px" : "385px"}
              onClick={() => {
                router.push("/chat?type=ai&search_type=semantic_search");
              }}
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
