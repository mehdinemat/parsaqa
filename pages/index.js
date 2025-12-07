import Header from "@/components/home/header";
import MainLayout from "@/components/mainLayout";
import {
  Box,
  Button,
  Center,
  Grid,
  GridItem,
  HStack,
  Spinner,
  Stack,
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
import animationData from "../public/animations/loading.json";
import ResultSearch from "./result_search";
const Lottie = dynamic(() => import("lottie-react"), {
  ssr: false,
});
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

  const [showMenu, setShowMenu] = useState(false);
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
    }${filters?.tag ? `&tags__id=${filters?.tag}` : ""}`;
  };

  const { data, size, setSize, error, isLoading, isValidating } =
    useSWRInfinite(getKey, null, { keepPreviousData: true });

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
    moveToQuestionBox();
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

  useEffect(() => {
    console.log(useRouter);
  }, [useRouter]);

  return (
    <MainLayout
      questionsRef={questionsRef}
      register={registerSearch}
      watchSearch={watchSearch}
      setIsUserLogin={setIsUserLogin}
      isUserLogin={isUserLogin}
    >
      <Head>
        <title>
          {t("parsa")} | {t("main_page")}
        </title>
        <link rel="icon" href="/headerparsalogo2.png" />
      </Head>
      <Header
        data={dataGeneral?.data}
        hadith={dataHadith?.data}
        t={t}
        register={registerSearch}
        watchSearch={watchSearch}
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
        maxW="container.xl"
        mx="auto"
        p={{ base: "0px", md: "20px" }}
        className="questions"
        ref={questionsRef}
      >
        {/* {isUserLogin && <ChatBot />} */}
        <Grid
          templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(4, 1fr)" }}
          templateAreas={{
            base: `"main" "right" "left" "slider"`,
          }}
          gap={"0px"}
          w={"100%"}
        >
          <GridItem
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
                          {/* <Lottie animationData={animationData} loop={true} /> */}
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
                        {/* <Button
                        height={"32px"}
                        width={"178px"}
                        bgColor={"#3646B31A"}
                        color={"#3646B3"}
                        variant={"outline"}
                        borderRadius={"15px"}
                        fontSize={"16px"}
                        onClick={(e) => router.push("/new_question")}
                        isDisabled={isValidating}
                      >
                        سوال خود را بپرسید
                      </Button> */}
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
                          {/* <Lottie animationData={animationData} loop={true} /> */}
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
                        {/* <Button
                        height={"32px"}
                        width={"178px"}
                        bgColor={"#3646B31A"}
                        color={"#3646B3"}
                        variant={"outline"}
                        borderRadius={"15px"}
                        fontSize={"16px"}
                        onClick={(e) => router.push("/new_question")}
                        isDisabled={isValidating}
                      >
                        سوال خود را بپرسید
                      </Button> */}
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
          </GridItem>

          <GridItem
            order={4}
            colSpan={{ md: 4 }}
            w={"calc( 100% - 20px )"}
            maxW={{ base: "calc( 100vw - 0px )", md: "100vw" }}
            whiteSpace="normal"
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

            <Box w={"100%"} height={"min-content"}>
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
                    title={"منابع"}
                  />
                )}
              </VStack>
            </Box>
          </GridItem>
        </Grid>
      </Box>
    </MainLayout>
  );
}
