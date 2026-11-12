import Header from "@/components/admin_dashboard/header";
import MobileAdminHeader from "@/components/admin_dashboard/dashboardMobileHeader";
import QuestionCard from "@/components/admin_dashboard/questions/QuestionCard";
import {
  Box,
  Button,
  Divider,
  Flex,
  Grid,
  GridItem,
  HStack,
  Icon,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  Select,
  Stack,
  Text,
  Textarea,
  useBreakpointValue,
  VStack,
} from "@chakra-ui/react";
import { useTranslation } from "react-i18next";
import { GoPencil } from "react-icons/go";
import { IoArrowBack, IoClose, IoPencil, IoTrash } from "react-icons/io5";
import { CiSearch } from "react-icons/ci";
import useSWR from "swr";
import RightSidebar from "../rightSidebar";
import DoughnutChart from "@/components/charts/DoughnutChart";
import SunburstChart from "@/components/charts/SunburstChart";
import StackedBarChart from "@/components/charts/StackedBarChart";
import HorizontalStackedBarChart from "@/components/charts/HorizontalStackedBarChart";
import React, { useEffect, useState } from "react";
import HorizontalStackedBarList from "@/components/charts/HorizontalStackedBarChart";
import { StringParam, useQueryParams, withDefault } from "use-query-params";
import moment from "moment-jalaali";

function useWindowWidth() {
  const [width, setWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 0,
  );

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);

    window.addEventListener("resize", handleResize);
    // Initial check
    setWidth(window.innerWidth);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return width;
}

const Index = () => {
  const [query, setQuery] = useQueryParams({
    date: withDefault(StringParam, "365"),
    tag_search: withDefault(StringParam, ""),
  });

  const width = useWindowWidth();
  const isUnder1700 = width < 1850;

  // اندازه‌های ریسپانسیو نمودار پرسش و پاسخ‌ها (مقادیر md همان مقادیر اصلی هستند)
  const qaDoughnutHeight = useBreakpointValue({ base: "200px", md: "415px" });
  const qaDoughnutWidth = useBreakpointValue({ base: "200px", md: "470px" });
  const qaDoughnutCenter = useBreakpointValue({ base: "80px", md: "170px" });

  const { data: dataQuestionAnswer, isLoading: isLoadingDataQuestionAnswer } =
    useSWR(`admin/log/question-answer`);
  const { data: dataCategory, isLoading: isLoadingCategory } =
    useSWR(`admin/log/category`);
  const { data: dataGlobal, isLoading: isLoadingGlobal } =
    useSWR(`admin/log/global`);
  const { data: dataTag, isLoading: isLoadingTag } = useSWR(
    `admin/log/tag?name__icontains=${query?.tag_search}`,
  );
  const { data: dataSource, isLoading: isLoadingSource } =
    useSWR(`admin/log/source`);
  const { t } = useTranslation();

  const questionAnswerChartData = React.useMemo(() => {
    if (!dataQuestionAnswer?.data) return [];

    const {
      question_null_answer_count,
      question_one_answer_count,
      question_more_one_answer_count,
    } = dataQuestionAnswer.data;

    // Get total count for reference
    const totalCount = dataQuestionAnswer.data.total_count?.count || 0;

    const items = [
      {
        name: t("unanswered"),
        value: question_null_answer_count?.count || 0,
        percentage: question_null_answer_count?.percentage || 0,
      },
      {
        name: t("one_answer"),
        value: question_one_answer_count?.count || 0,
        percentage: question_one_answer_count?.percentage || 0,
      },
      {
        name: t("multiple_answers"),
        value: question_more_one_answer_count?.count || 0,
        percentage: question_more_one_answer_count?.percentage || 0,
      },
    ];

    return items.filter((item) => item.value > 0);
  }, [dataQuestionAnswer]);

  const tagChartData = React.useMemo(() => {
    if (!dataTag?.data?.tags) return [];
    return dataTag.data.tags;
  }, [dataTag]);

  const sourceChartData = React.useMemo(() => {
    if (!dataSource?.data?.sources) return [];
    return dataSource.data.sources;
  }, [dataSource]);

  return (
    // <MainLayout>
    <Box
      w="100%"
      maxW="100%"
      alignItems={"center"}
      justifyContent={"center"}
      // maxW="container.xl"
      mx={{ base: "0", md: "24px" }}
      // p={{ base: "20px", md: "60px" }}
      h="100vh"
      overflow="hidden"
      display={{ base: "flex", md: "block" }}
      flexDirection="column"
      // mt={{ base: "40px", md: "60px" }}
    >
      <MobileAdminHeader />
      <Grid
        templateColumns={{ base: "minmax(0, 1fr)", md: "repeat(6, 1fr)" }}
        templateRows={{ base: "1fr", md: "auto" }}
        w={"100%"}
        gap={"5px"}
        h={{ base: "0", md: "100%" }}
        flex={{ base: "1", md: "unset" }}
        minH={{ base: "0", md: "unset" }}
      >
        <GridItem
          colSpan={1}
          display={{ base: "none", lg: "flex" }}
          position="sticky"
          top="20px"
          alignSelf="start"
        >
          <RightSidebar />
        </GridItem>
        <GridItem
          as={Grid}
          templateColumns={{ base: "minmax(0, 1fr)", md: "repeat(6, 1fr)" }}
          gap={"15px"}
          colSpan={{ base: 1, md: 5 }}
          minW={{ base: 0, md: "auto" }}
          w={"100%"}
          pl={{ base: "8px", md: "50px" }}
          mr={"8px"}
          pt={"20px"}
          pb={{ base: "20px", md: "0px" }}
          h={{ base: "100%", md: "auto" }}
          overflowY="auto"
          overflowX="hidden"
          maxH={{ base: "100%", md: "calc( 100vh - 0px )" }}
          alignSelf="start"
        >
          {/* ───────────── هدر: ساعت + تاریخ + تب‌ها + آمار ───────────── */}
          <GridItem
            as={Grid}
            alignItems={"start"}
            justifyContent={"start"}
            colSpan={{ base: 1, md: 6 }}
            minW={{ base: 0, md: "auto" }}
            templateColumns={{
              base: "minmax(0, 1fr)",
              md: "repeat(6, 1fr)",
            }}
          >
            <Grid
              as={GridItem}
              colSpan={{ base: 1, md: 3 }}
              minW={{ base: 0, md: "auto" }}
              color={"#3646B3"}
              alignItems={"start"}
              gap={{ base: "12px", md: "0px" }}
              templateColumns={{
                base: "minmax(0, 1fr)",
                md: "repeat(4, 1fr)",
              }}
            >
              <VStack
                as={GridItem}
                colSpan={1}
                w="100%"
                minW={{ base: 0, lg: "auto" }}
                flexDirection={{ base: "row", md: "column" }}
                justifyContent="space-between"
                alignItems={{ base: "center", md: "start" }}
                px={{ base: "10px", md: "0" }}
                mb={{ base: "10px", md: "0" }}
              >
                <Text>
                  {moment().format("HH:mm")}{" "}
                  {moment().format("A") === "AM" ? t("am_abbr") : t("pm_abbr")}
                </Text>

                <Text>{moment().format("jYYYY/jMM/jDD")}</Text>
              </VStack>

              <GridItem
                as={HStack}
                colSpan={{ base: 1, md: 3 }}
                minW={{ base: 0, md: "auto" }}
                bgColor={"#F3F3F3"}
                height={{ base: "auto", md: "58px" }}
                borderRadius={{ base: "10px", md: "14px" }}
                w={"100%"}
                justifyContent={"space-between"}
                p={{ base: "8px", md: "10px" }}
                gap={{ base: "6px", md: "8px" }}
              >
                <Box
                  onClick={(e) => setQuery({ date: "365" })}
                  cursor={"pointer"}
                  boxShadow={
                    query.date == "365" &&
                    "3.68px 3.68px 3.68px 0px #1619241A, -3.68px -1.84px 3.68px 0px #FFFFFF"
                  }
                  w={{ base: "auto", md: "97px" }}
                  minW={{ base: 0, md: "auto" }}
                  flex={{ base: "1", md: "none" }}
                  as={Stack}
                  alignItems={"center"}
                  bgColor={query.date == "365" && "#D2D7FF"}
                  h={{ base: "34px", md: "100%" }}
                  justifyContent={"center"}
                  borderRadius={"10px"}
                >
                  <Text
                    fontSize={{ base: "13px", md: "15px" }}
                    fontFamily={"iransans"}
                    color={"#3646B3"}
                    fontWeight={"800"}
                  >
                    {t("yearly")}
                  </Text>
                </Box>
                <Box
                  onClick={(e) => setQuery({ date: "30" })}
                  bgColor={query.date == "30" && "#D2D7FF"}
                  boxShadow={
                    query.date == "30" &&
                    "3.68px 3.68px 3.68px 0px #1619241A, -3.68px -1.84px 3.68px 0px #FFFFFF"
                  }
                  cursor={"pointer"}
                  w={{ base: "auto", md: "97px" }}
                  minW={{ base: 0, md: "auto" }}
                  flex={{ base: "1", md: "none" }}
                  as={Stack}
                  alignItems={"center"}
                  h={{ base: "34px", md: "100%" }}
                  justifyContent={"center"}
                  borderRadius={"10px"}
                >
                  <Text
                    fontSize={{ base: "13px", md: "15px" }}
                    fontFamily={"iransans"}
                    color={"#161A25"}
                    opacity={".6"}
                  >
                    {t("monthly")}
                  </Text>
                </Box>
                <Box
                  onClick={(e) => setQuery({ date: "7" })}
                  bgColor={query.date == "7" && "#D2D7FF"}
                  boxShadow={
                    query.date == "7" &&
                    "3.68px 3.68px 3.68px 0px #1619241A, -3.68px -1.84px 3.68px 0px #FFFFFF"
                  }
                  cursor={"pointer"}
                  w={{ base: "auto", md: "97px" }}
                  minW={{ base: 0, md: "auto" }}
                  flex={{ base: "1", md: "none" }}
                  as={Stack}
                  alignItems={"center"}
                  h={{ base: "34px", md: "100%" }}
                  justifyContent={"center"}
                  borderRadius={"10px"}
                >
                  <Text
                    fontSize={{ base: "13px", md: "15px" }}
                    fontFamily={"iransans"}
                    color={"#161A25"}
                    opacity={".6"}
                  >
                    {t("weekly")}
                  </Text>
                </Box>
                <Box
                  onClick={(e) => setQuery({ date: "1" })}
                  bgColor={query.date == "1" && "#D2D7FF"}
                  boxShadow={
                    query.date == "1" &&
                    "3.68px 3.68px 3.68px 0px #1619241A, -3.68px -1.84px 3.68px 0px #FFFFFF"
                  }
                  cursor={"pointer"}
                  w={{ base: "auto", md: "97px" }}
                  minW={{ base: 0, md: "auto" }}
                  flex={{ base: "1", md: "none" }}
                  as={Stack}
                  alignItems={"center"}
                  h={{ base: "34px", md: "100%" }}
                  justifyContent={"center"}
                  borderRadius={"10px"}
                >
                  <Text
                    fontSize={{ base: "13px", md: "15px" }}
                    fontFamily={"iransans"}
                    color={"#161A25"}
                    opacity={".6"}
                  >
                    {t("daily")}
                  </Text>
                </Box>
              </GridItem>
            </Grid>
            <HStack
              as={GridItem}
              colSpan={{ base: 1, md: 3 }}
              minW={{ base: 0, md: "auto" }}
              color={"#3646B3"}
              justifyContent={{ base: "center", md: "end" }}
              w={"100%"}
              fontFamily={"iransans"}
              display={{ base: "grid", md: "flex" }}
              gridTemplateColumns={{
                base: "repeat(2, minmax(0, max-content))",
              }}
              gap={{ base: "10px 30px", md: "8px" }}
              mt={{ base: "12px", md: "0px" }}
            >
              <HStack px={{ base: "10px", md: "20px" }}>
                <Text
                  fontSize={{ base: "18px", md: "22px" }}
                  fontWeight={"700"}
                >
                  {dataGlobal?.data?.questions_count}
                </Text>
                <Text
                  fontSize={{ base: "12px", md: "14px" }}
                  fontWeight={"700"}
                >
                  {t("count_questions")}
                </Text>
              </HStack>
              <Divider
                orientation="vertical"
                h={"50px"}
                display={{ base: "none", md: "block" }}
              />
              <HStack px={{ base: "10px", md: "20px" }}>
                <Text
                  fontSize={{ base: "18px", md: "22px" }}
                  fontWeight={"700"}
                >
                  {dataGlobal?.data?.answers_count}
                </Text>
                <Text
                  fontSize={{ base: "12px", md: "14px" }}
                  fontWeight={"700"}
                >
                  {t("count_answers")}
                </Text>
              </HStack>
              <Divider
                orientation="vertical"
                h={"50px"}
                display={{ base: "none", md: "block" }}
              />
              <HStack px={{ base: "10px", md: "20px" }}>
                <Text
                  fontSize={{ base: "18px", md: "22px" }}
                  fontWeight={"700"}
                >
                  {dataGlobal?.data?.comments_count}
                </Text>
                <Text
                  fontSize={{ base: "12px", md: "14px" }}
                  fontWeight={"700"}
                >
                  {t("count_comments")}
                </Text>
              </HStack>
              <Divider
                orientation="vertical"
                h={"50px"}
                display={{ base: "none", md: "block" }}
              />
              <HStack px={{ base: "10px", md: "20px" }}>
                {/* <Box as={HStack} p={'5px'} bgColor={'#29CCCC2B'} color={'#16A6A6'} borderRadius={'6px'}fontFamily={'iransans'} gap={'2px'}>
                  <Text fontSize={'13px'} fontWeight={'700'}>254</Text>
                  <Text fontSize={'8px'}fontWeight={'700'}>آنلاین</Text>
                </Box> */}
                <Text
                  fontSize={{ base: "18px", md: "22px" }}
                  fontWeight={"700"}
                >
                  {dataGlobal?.data?.users_count}
                </Text>
                <Text
                  fontSize={{ base: "12px", md: "14px" }}
                  fontWeight={"700"}
                >
                  {t("user")}
                </Text>
              </HStack>
            </HStack>
            <Box></Box>
          </GridItem>

          {/* ───────────── ۱) نمودار دسته‌بندی‌ها ───────────── */}
          <GridItem colSpan={{ base: 1, md: 3 }} minW={{ base: 0, md: "auto" }}>
            <Box
              bgColor={"#F3F3F3"}
              borderRadius={"15px"}
              padding={{ base: "14px", md: "25px" }}
              boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      "
              h={"100%"}
            >
              <Text
                fontWeight={"900"}
                fontSize={{ base: "16px", md: "22px" }}
                fontFamily={"iransans"}
              >
                {t("chart_categories")}
              </Text>
              <Box w={"100%"}>
                <SunburstChart
                  height="400px"
                  apiEndpoint="admin/log/category"
                />
              </Box>
            </Box>
          </GridItem>

          {/* ───────────── ۲) نمودار کلیدواژه‌ها ───────────── */}
          <GridItem colSpan={{ base: 1, md: 3 }} minW={{ base: 0, md: "auto" }}>
            <Box
              bgColor={"#F3F3F3"}
              borderRadius={"15px"}
              padding={{ base: "14px", md: "25px" }}
              boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      "
              h={"100%"}
            >
              <Flex
                justifyContent="space-between"
                alignItems="center"
                mb={"15px"}
                flexWrap={{ base: "wrap", md: "nowrap" }}
                gap={{ base: "8px", md: "0px" }}
              >
                <Text
                  fontWeight={"900"}
                  fontSize={{ base: "16px", md: "22px" }}
                  fontFamily={"iransans"}
                >
                  {t("chart_keywords")}
                </Text>

                <InputGroup
                  mb={3}
                  w={{ base: "100%", md: "164.31px" }}
                  h={"19.08px"}
                >
                  <InputRightElement pointerEvents="none">
                    <Icon boxSize={"25px"} as={CiSearch} />
                  </InputRightElement>
                  <Input
                    placeholder={t("search_keyword")}
                    _placeholder={{
                      fontSize: "13px",
                    }}
                    borderRadius={"10px"}
                    bg={"#FFFFFF"}
                    fontFamily={"iransans"}
                    fontSize={"10px"}
                    p={"10px"}
                    pl={"22px"}
                    onChange={(e) => setQuery({ tag_search: e.target.value })}
                    border="none"
                    _focus={{
                      bg: "white",
                      border: "1px solid",
                      borderColor: "blue.200",
                    }}
                  />
                </InputGroup>
              </Flex>
              <Box w={"100%"}>
                <HorizontalStackedBarList
                  chartData={tagChartData}
                  color="#29CCCC4D"
                  barWidth={38}
                  yAxisColor="#0000004D"
                />
              </Box>
            </Box>
          </GridItem>

          {/* ───────────── ۳) نمودار پرسش و پاسخ‌ها ───────────── */}
          <GridItem
            colSpan={{ base: 1, md: 3 }}
            minW={{ base: 0, md: "auto" }}
            pb={"10px"}
          >
            <Box
              bgColor={"#F3F3F3"}
              borderRadius={"15px"}
              p={{ base: "12px", md: "0px" }}
              // padding={'15px'}
              boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      "
              h={"100%"}
            >
              {/* <Text  fontWeight={'900'} fontSize={'22px'}  fontFamily={'iransans'}>نمودار  پرسش و پاسخ ها</Text> */}
              <Box
                w={"100%"}
                as={Stack}
                justifyContent={"start"}
                // height={'200px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'}
              >
                <DoughnutChart
                  title={t("chart_questions_answers")}
                  chartData={questionAnswerChartData}
                  col={isUnder1700 ? false : true}
                  height={qaDoughnutHeight}
                  width={qaDoughnutWidth}
                  widthCenter={qaDoughnutCenter}
                  heightCenter={qaDoughnutCenter}
                />
              </Box>
            </Box>
          </GridItem>

          {/* ───────────── ۴) نمودار منابع ───────────── */}
          <GridItem
            colSpan={{ base: 1, md: 3 }}
            minW={{ base: 0, md: "auto" }}
            pb={"10px"}
          >
            <Box
              bgColor={"#F3F3F3"}
              borderRadius={"15px"}
              padding={{ base: "14px", md: "25px" }}
              boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      "
              h={"100%"}
            >
              <Text
                fontWeight={"900"}
                fontSize={{ base: "16px", md: "22px" }}
                fontFamily={"iransans"}
              >
                {t("chart_sources")}
              </Text>
              <Box
                w={"100%"}
                mt={"20px"}
                // height={'200px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'}
              >
                <HorizontalStackedBarList
                  chartData={sourceChartData}
                  color="#2D5BFF" // Different color for sources
                  barWidth={8}
                  nameKey="fa_source_name" // Persian name for display
                  valueKey="question_count"
                />
              </Box>
            </Box>
          </GridItem>
        </GridItem>
      </Grid>
    </Box>
    // </MainLayout>
  );
};

export default Index;
