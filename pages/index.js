import PageSeo from "@/components/seo/PageSeo";
import { buildPublicPageSeo } from "@/components/seo/publicPageMetadata";
import Header from "@/components/home/header";
import { fetchPublicApi } from "@/components/lib/serverApi.cjs";
import { getLocaleTranslations } from "@/components/lib/ssrTranslations.cjs";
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
  Icon,
  Image,
  Spinner,
  Stack,
  Text,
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
import { IoAdd, IoArrowBack, IoArrowForward } from "react-icons/io5";
import HeaderSlider from "@/components/home/headerSlider";
import { FiMinus } from "react-icons/fi";
const Lottie = dynamic(() => import("lottie-react"), {
  ssr: false,
});

export async function getStaticProps({ locale, revalidateReason }) {
  if (!["fa", "en", "ar"].includes(locale)) {
    return { props: {} };
  }

  const ssrTranslations = getLocaleTranslations(locale);
  const lists = [
    { key: "user/public-figure", isValid: (body) => Array.isArray(body?.data?.result) },
    { key: "user/source", isValid: (body) => Array.isArray(body?.data) },
  ];
  const results = await Promise.allSettled(
    lists.map(({ key }) => fetchPublicApi(key, { timeoutMs: 30000 })),
  );

  const ssrFallback = {};
  const failedKeys = [];
  lists.forEach(({ key, isValid }, index) => {
    const result = results[index];
    if (result.status === "fulfilled" && isValid(result.value)) {
      ssrFallback[key] = result.value;
    } else {
      failedKeys.push(key);
    }
  });

  // A build can publish partial data. Throw during ISR to keep serving the
  // cached HTML and page data until a later regeneration succeeds.
  if (failedKeys.length && ["stale", "on-demand"].includes(revalidateReason)) {
    throw new Error(`Homepage regeneration failed for: ${failedKeys.join(", ")}`);
  }

  return {
    props: { ssrLocale: locale, ssrTranslations, ssrFallback },
    revalidate: 3600,
  };
}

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
    router.push({
      pathname: "/profile",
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

  // Clicking an item of the home page مرجع / منابع sliders only opens the
  // مراجع و منابع page (source_reference) where the full lists are displayed.
  // From there a click on an item opens the questions filter page with that
  // item preselected.
  const handleClickResource = (item) => {
     router.push({
      pathname: "/questions_filter",
      query: { public_figure_id: item.id, filter: "reference" },
    });
  };
    const handleClickRefrences = (item) => {
     router.push({
      pathname: "/questions_filter",
      query: { source_id: item.id, filter: "source" },
    });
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
      // صفحه اصلی هدر ثابت خودش را دارد (components/home/header) پس هدر ثابت
      // پیش‌فرض غیرفعال می‌شود تا دو هدر روی هم نیفتند
      hideSideHeader
      // lockScroll={shouldLockScroll}
    >
      <PageSeo seo={buildPublicPageSeo(locale, "/", t)} />
      <Head>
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
            height={{ base: "950px", md: "auto", lg: "880px" }}
            pb={{ md: "30px" }}
            display="flex"
            flexDir={{ base: "column", md: "column", lg: "row" }}
            alignItems="center"
            justifyContent={{ base: "start", md: "center" }}
            gap={{ base: "20px", md: "30px", lg: "0px" }}
            // py={{ base: "40px", md: "0px" }}
            id="aboutus"
            backgroundImage="url('/bg3.jpg')"
            bgSize="cover"
            bgRepeat="no-repeat"
            bgPosition={{ base: "left", md: "center" }}
            dir={locale === "en" ? "ltr" : "rtl"}
          >
            <Image
              alt=""
              aria-hidden={true}
              src="/aboutus.png"
              w={{ base: "391px", md: "450px", lg: "610px" }}
              h={{ base: "391px", md: "450px", lg: "610px" }}
              mt={"50px"}
            />
            <VStack
              w={{ base: "100%", md: "100%", lg: "580px" }}
              px={{ base: "30px", md: "40px", lg: "0px" }}
              alignItems={"start"}
              h={{ base: "400px", md: "auto", lg: "400px" }}
              gap={"20px"}
            >
              <Text
                as="h2"
                color={"#3646B3"}
                fontSize={{ base: "25px", md: "28px", lg: "33px" }}
                fontFamily={"morabba"}
                fontWeight={"800"}
              >
                {t("about_parsa_title")}
              </Text>
              <Text
                fontSize={{ base: "12px", md: "14px", lg: "16px" }}
                lineHeight={"180%"}
                align={"justify"}
                ml={"0px"}
              >
                {" "}
                {t("about_parsa_description")}
              </Text>
              {/* <Button
                leftIcon={
                  locale === "en" ? <IoArrowForward /> : <IoArrowBack />
                }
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
              </Button> */}
            </VStack>
          </GridItem>

          <GridItem
            colSpan={{ md: 4 }}
            position="relative"
            overflow="hidden"
            minH={{ base: "555px", md: "486px" }}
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
              as="h2"
              fontSize={{ base: "25px", md: "28px", lg: "33px" }}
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
            padding={{ base: "30px", md: "20px", lg: "0px" }}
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
                  alt=""
                  aria-hidden={true}
                  src="/aistarb.png"
                  color={"black"}
                  position={"absolute"}
                  right={"-45px"}
                  top={"-10px"}
                />
                <Image
                  alt=""
                  aria-hidden={true}
                  src="/aistarb.png"
                  color={"black"}
                  w={"20px"}
                  position={"absolute"}
                  right={"-25px"}
                  top={"15px"}
                />
                <Text
                  as="h2"
                  fontSize={{ base: "25px", md: "28px", lg: "33px" }}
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
                  md: "repeat(3, 1fr)",
                  lg: "repeat(4, 1fr)",
                }}
                gap={{ base: 5, md: 5, lg: 6 }}
                // w={"100%"}
              >
                {parsaAiList?.map((item) => (
                  <GridItem
                    as={VStack}
                    alignItems={"center"}
                    justifyContent={"center"}
                    w={{ base: "100%", md: "100%", lg: "250px" }}
                    h={{ base: "141px", md: "180px", lg: "216px" }}
                    bgColor={item?.color}
                    borderRadius={"30px"}
                    p={"16px"}
                    boxShadow="0px 32px 75.9px 0px #00000026"
                    gap={{ base: "10px" }}
                  >
                    <Image
                      alt=""
                      aria-hidden={true}
                      src={item?.icon}
                      w={{ base: "70px", md: "110px" }}
                      h={{ base: "70px", md: "110px" }}
                    />
                    <Text
                      fontFamily={"iransans"}
                      fontWeight={500}
                      fontSize={{ base: "10px", md: "13px", lg: "16px" }}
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
            // mx={{ base: "10px" }}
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
                  borderRadius={"13px"}
                  title={t("sources")}
                  onItemClick={handleClickResource}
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
                    borderRadius={"16px"}
                    title={t("sources_title")}
                    onItemClick={handleClickRefrences}
                  />
                )}
              </VStack>
            </Box>

            <Box
              width={{ base: "100%", md: "container.md" }}
              as={Stack}
              justifyContent={"center"}
              alignItems={"center"}
              gap={"20px"}
              id="questions"
              px={{ base: "20px", md: "0px" }}
            >
              <Text
                as="h2"
                color="#3646B3"
                fontSize={{ base: "25px", md: "28px", lg: "31px" }}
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
                          cursor={"pointer"}
                        >
                          <Box
                            fontSize={{ base: "15px", md: "21px" }}
                            fontWeight="800"
                            fontFamily="iransans"
                          >
                            {t(item?.title)}
                          </Box>

                          <Icon
                            fontSize={{ base: "22px", md: "24px", lg: "25px" }}
                          >
                            {isExpanded ? <FiMinus /> : <IoAdd />}
                          </Icon>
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
            flexDir={{ base: "column", md: "row" }}
            gap={{ base: "50px", md: "50px", lg: "80px" }}
            alignItems="center"
            justifyContent="center"
            backgroundImage="url('/homebg.jpg')"
            id="contacts"
            dir={locale === "en" ? "ltr" : "rtl"}
          >
            <Text
              fontSize={{ base: "22.68px", md: "26px", lg: "33px" }}
              fontFamily={"iransans"}
              fontWeight={"400"}
              color={"#FFFFFF"}
              textAlign={"center"}
              px={{ base: "80px", md: "0px" }}
              letterSpacing={locale === "en" ? "3px" : "inherit"}
              sx={{ wordSpacing: { base: "0px", md: "3px", lg: "6px" } }}
            >
              {t("ask_for_free_title")
                .split(/(رایــگان|مجانًا|Free)/)
                .map((part, i) =>
                  ["رایــگان", "مجانًا", "Free"].includes(part) ? (
                    <Text key={i} as="span" fontWeight={900}>
                      {part}
                    </Text>
                  ) : (
                    part
                  ),
                )}
            </Text>
            <Button
              h={{ base: "48px", md: "52px", lg: "57px" }}
              w={{ base: "223px", md: "240px", lg: "265px" }}
              bgColor={"#F9C96D"}
              color={"#3646B3"}
              borderRadius={{ base: "18px", md: "23px" }}
              fontSize={{ base: "18px", md: "20px", lg: "22px" }}
              fontWeight={"800"}
              fontFamily={"iransans"}
              gap={{ base: "5px", md: "10px" }}
              leftIcon={
                locale != "en" && (
                  <Image
                    alt=""
                    aria-hidden={true}
                    src="/aistar.png"
                    w={{ base: "18px", md: "21px" }}
                    h={{ base: "19px", md: "23px" }}
                  />
                )
              }
              rightIcon={
                locale == "en" && (
                  <Image
                    alt=""
                    aria-hidden={true}
                    src="/aistar.png"
                    w={{ base: "18px", md: "21px" }}
                    h={{ base: "19px", md: "23px" }}
                  />
                )
              }
              onClick={() => {
                router.push("/profile?type=ai");
              }}
            >
              {t("Chat_with_Parsa")}
            </Button>
          </GridItem>
        </Grid>
      </Box>
    </MainLayout>
  );
}
