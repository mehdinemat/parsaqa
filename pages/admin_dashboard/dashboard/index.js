import AdminListCard from "@/components/admin_dashboard/dashboard/adminListCard";
import AnswerCard from "@/components/admin_dashboard/dashboard/answerCard";
import QuestionCard from "@/components/admin_dashboard/dashboard/questionCard";
import UncheckedQuestionsCard from "@/components/admin_dashboard/dashboard/uncheckedQuestionsCard";
import Header from "@/components/admin_dashboard/header";
import MobileAdminHeader from "@/components/admin_dashboard/dashboardMobileHeader";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Center,
  Divider,
  Flex,
  Grid,
  GridItem,
  HStack,
  IconButton,
  Select,
  Spinner,
  Stack,
  Table,
  TableContainer,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useBreakpointValue,
  VStack,
} from "@chakra-ui/react";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  IoAdd,
  IoEllipsisVerticalSharp,
  IoResize,
  IoSettingsSharp,
} from "react-icons/io5";
import useSWR from "swr";
import RightSidebar from "../rightSidebar";
import DoughnutChart from "@/components/charts/DoughnutChart";
import StackedBarChart from "@/components/charts/StackedBarChart";
import React from "react";
import axios from "axios";
import moment from "moment-jalaali";
import { baseUrlUser } from "@/components/lib/api";
import { StringParam, useQueryParams, withDefault } from "use-query-params";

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

const authFetcher = (url) => {
  return axios.get(baseUrlUser + url);
};

const Index = () => {
  const [query, setQuery] = useQueryParams({
    date: withDefault(StringParam, "365"),
  });

  const width = useWindowWidth();
  const isUnder1700 = width < 1850;

  const doughnutHeight = useBreakpointValue({ base: "200px", lg: "270px" });
  const doughnutWidth = useBreakpointValue({ base: "200px", lg: "290px" });
  const doughnutCenter = useBreakpointValue({ base: "80px", lg: "110px" });

  const getDateRange = () => {
    const now = new Date();
    const fourteenDaysAgo = new Date(now);
    fourteenDaysAgo.setDate(now.getDate() - 14);

    // Format dates as YYYY-MM-DD
    const formatDate = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };

    return {
      start_at: formatDate(fourteenDaysAgo),
      end_at: formatDate(now),
    };
  };

  const { start_at, end_at } = getDateRange();

  const { t } = useTranslation();

  const { data: dataGlobal, isLoading: isLoadingGlobal } =
    useSWR(`admin/log/global`);
  const { data: dataInteraction, isLoading: isLoadingInteraction } = useSWR(
    `admin/log/user-interaction?created_days_ago=${query.date}`,
  );
  const { data: dataChat, isLoading: isLoadingChat } = useSWR(
    `admin/log/chat-survey?created_days_ago=${query.date}`,
  );
  const { data: chatbotResults, isLoading: isLoadingChatbotResults } = useSWR(
    "admin/log/chatbot-result-status",
  );
  const { data: dataAdminList, isLoading: isLoadingAdminList } = useSWR(
    `admin/client?is_pkg_admin=true`,
    authFetcher,
  );
  const { data: dataClient, isLoading: isLoadingClient } = useSWR(
    `admin/log/client?start_at=${start_at}&end_at=${end_at}`,
  );

  const [type, setType] = useState(false);

  const handleResizeQuestions = () => {
    setType(!type);
  };

  const interactionChartData = React.useMemo(() => {
    if (!dataInteraction?.data) return [];

    const {
      session_count,
      answers_count,
      questions_count,
      comments_count,
      questions_count_with_none_answer,
    } = dataInteraction.data;

    // Filter out zero values and create chart data
    const items = [
      { name: "گفتگو با چت‌بات", value: session_count },
      { name: "پاسخ‌ها", value: answers_count },
      { name: "پرسش‌های بی‌پاسخ", value: questions_count_with_none_answer },
      { name: "دیدگاه ها", value: comments_count },
    ];

    // Return only items with value > 0
    return items.filter((item) => item.value > 0);
  }, [dataInteraction]);

  const chatChartData = React.useMemo(() => {
    if (!dataChat?.data) return [];

    const {
      none_chats_comment_count,
      liked_chats_count,
      dis_liked_chats_count,
    } = dataChat.data;

    const items = [
      { name: "بدون نظر", value: none_chats_comment_count },
      { name: "پسندیده شده", value: liked_chats_count },
      { name: "نپسندیده شده", value: dis_liked_chats_count },
    ];

    return items.filter((item) => item.value > 0);
  }, [dataChat]);

  const successCount = chatbotResults?.data?.success_count;
  const failedCount = chatbotResults?.data?.failed_count;
  const hasChatbotResults =
    chatbotResults?.status === true &&
    Number.isInteger(successCount) && successCount >= 0 &&
    Number.isInteger(failedCount) && failedCount >= 0;

  const clientBarData = React.useMemo(() => {
    if (!dataClient?.data) return null;

    const clientData = dataClient.data;
    const dates = Object.keys(clientData).sort();

    // Define series names and their mapping
    const seriesMapping = {
      "درخواست‌های کاربر": "client_request_count_result",
      "کاربران جدید": "user_created_count_result",
      "عملیات کاربر": "client_action_count_result",
    };

    // Initialize series data
    const series = Object.keys(seriesMapping).map((name) => ({
      name,
      data: [],
    }));

    // Fill data for each date
    dates.forEach((date) => {
      const dayData = clientData[date];
      Object.keys(seriesMapping).forEach((seriesName, index) => {
        const key = seriesMapping[seriesName];
        const value = dayData[key]?.count || 0;
        series[index].data.push(value);
      });
    });

    return {
      series,
      dates,
    };
  }, [dataClient]);

  useEffect(() => {
    console.log(isUnder1700);
  }, [isUnder1700]);

  return (
    // <MainLayout>
    <Box
      w="100%"
      maxW="100%"
      alignItems={"center"}
      justifyContent={"center"}
      mx={{ base: "0", md: "24px" }}
      h="100vh"
      overflow="hidden"
      display={{ base: "flex", lg: "block" }}
      flexDirection="column"
    >
      <MobileAdminHeader />
      <Grid
        templateColumns={{ base: "minmax(0, 1fr)", lg: "repeat(6, 1fr)" }}
        templateRows={{ base: "1fr", lg: "auto" }}
        gap={"5px"}
        w={"100%"}
        h={{ base: "0", lg: "100%" }}
        flex={{ base: "1", lg: "unset" }}
        minH={{ base: "0", lg: "unset" }}
      >
        <GridItem
          colSpan={{ base: 1, lg: 1 }}
          display={{ base: "none", lg: "flex" }}
          position="sticky"
          top="20px"
          alignSelf="start"
        >
          <RightSidebar />
        </GridItem>

        <GridItem
          as={Grid}
          templateColumns={{ base: "minmax(0, 1fr)", lg: "repeat(5, 1fr)" }}
          pt={"20px"}
          colSpan={{ base: 1, lg: 5 }}
          pl={{ base: "8px", md: "50px" }}
          mr={"8px"}
          gap={"15px"}
          pb={"20px"}
          w={"100%"}
          minW={{ base: 0, lg: "auto" }}
          h={{ base: "100%", lg: "auto" }}
          maxH={{ base: "100%", lg: "calc( 100vh - 20px )" }}
          overflowY="auto"
          overflowX="hidden"
          alignSelf="start"
        >
          <GridItem
            as={Grid}
            alignItems={"start"}
            justifyContent={"start"}
            colSpan={{ base: 1, lg: 5 }}
            minW={{ base: 0, lg: "auto" }}
            order={{ base: 1, lg: 0 }}
            templateColumns={{
              base: "minmax(0, 1fr)",
              lg: "repeat(5, 1fr)",
            }}
            maxH={{ base: "unset", lg: "calc( 100vh - 30px )" }}
          >
            <Grid
              as={GridItem}
              colSpan={{ base: 1, lg: 2 }}
              minW={{ base: 0, lg: "auto" }}
              color={"#3646B3"}
              alignItems={"start"}
              gap={{ base: "12px", lg: "0px" }}
              templateColumns={{
                base: "minmax(0, 1fr)",
                lg: "repeat(4, 1fr)",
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
                colSpan={{ base: 1, lg: 3 }}
                minW={{ base: 0, lg: "auto" }}
                bgColor={"#F3F3F3"}
                h={{ base: "auto", lg: "58px" }}
                borderRadius={{ base: "10px", lg: "14px" }}
                w={"100%"}
                justifyContent={"space-between"}
                p={{ base: "8px", lg: "10px" }}
                gap={{ base: "6px", lg: "8px" }}
              >
                <Box
                  onClick={(e) => setQuery({ date: "365" })}
                  cursor={"pointer"}
                  boxShadow={
                    query.date == "365" &&
                    "3.68px 3.68px 3.68px 0px #1619241A, -3.68px -1.84px 3.68px 0px #FFFFFF"
                  }
                  w={{ base: "auto", lg: "97px" }}
                  minW={{ base: 0, lg: "auto" }}
                  flex={{ base: "1", lg: "none" }}
                  as={Stack}
                  alignItems={"center"}
                  bgColor={query.date == "365" && "#D2D7FF"}
                  h={{ base: "34px", lg: "100%" }}
                  justifyContent={"center"}
                  borderRadius={"10px"}
                >
                  <Text
                    fontSize={{ base: "13px", lg: "15px" }}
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
                  w={{ base: "auto", lg: "97px" }}
                  minW={{ base: 0, lg: "auto" }}
                  flex={{ base: "1", lg: "none" }}
                  as={Stack}
                  alignItems={"center"}
                  h={{ base: "34px", lg: "100%" }}
                  justifyContent={"center"}
                  borderRadius={"10px"}
                >
                  <Text
                    fontSize={{ base: "13px", lg: "15px" }}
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
                  w={{ base: "auto", lg: "97px" }}
                  minW={{ base: 0, lg: "auto" }}
                  flex={{ base: "1", lg: "none" }}
                  as={Stack}
                  alignItems={"center"}
                  h={{ base: "34px", lg: "100%" }}
                  justifyContent={"center"}
                  borderRadius={"10px"}
                >
                  <Text
                    fontSize={{ base: "13px", lg: "15px" }}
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
                  w={{ base: "auto", lg: "97px" }}
                  minW={{ base: 0, lg: "auto" }}
                  flex={{ base: "1", lg: "none" }}
                  as={Stack}
                  alignItems={"center"}
                  h={{ base: "34px", lg: "100%" }}
                  justifyContent={"center"}
                  borderRadius={"10px"}
                >
                  <Text
                    fontSize={{ base: "13px", lg: "15px" }}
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
              colSpan={{ base: 1, lg: 3 }}
              minW={{ base: 0, lg: "auto" }}
              color={"#3646B3"}
              justifyContent={{ base: "center", lg: "end" }}
              w={"100%"}
              fontFamily={"iransans"}
              display={{ base: "grid", lg: "flex" }}
              gridTemplateColumns={{
                base: "repeat(2, minmax(0, max-content))",
              }}
              gap={{ base: "10px 30px", lg: "8px" }}
              my={{ base: "20px", md: "0" }}
            >
              <HStack px={{ base: "10px", lg: "20px" }}>
                <Text
                  fontSize={{ base: "18px", lg: "22px" }}
                  fontWeight={"700"}
                >
                  {dataGlobal?.data?.questions_count}
                </Text>
                <Text
                  fontSize={{ base: "12px", lg: "14px" }}
                  fontWeight={"700"}
                >
                  {t("count_questions")}
                </Text>
              </HStack>
              <Divider
                orientation="vertical"
                h={"50px"}
                display={{ base: "none", lg: "block" }}
              />
              <HStack px={{ base: "10px", lg: "20px" }}>
                <Text
                  fontSize={{ base: "18px", lg: "22px" }}
                  fontWeight={"700"}
                >
                  {dataGlobal?.data?.answers_count}
                </Text>
                <Text
                  fontSize={{ base: "12px", lg: "14px" }}
                  fontWeight={"700"}
                >
                  {t("count_answers")}
                </Text>
              </HStack>
              <Divider
                orientation="vertical"
                h={"50px"}
                display={{ base: "none", lg: "block" }}
              />
              <HStack px={{ base: "10px", lg: "20px" }}>
                <Text
                  fontSize={{ base: "18px", lg: "22px" }}
                  fontWeight={"700"}
                >
                  {dataGlobal?.data?.comments_count}
                </Text>
                <Text
                  fontSize={{ base: "12px", lg: "14px" }}
                  fontWeight={"700"}
                >
                  {t("count_comments")}
                </Text>
              </HStack>
              <Divider
                orientation="vertical"
                h={"50px"}
                display={{ base: "none", lg: "block" }}
              />
              <HStack px={{ base: "10px", lg: "20px" }}>
                {/* <Box as={HStack} p={'5px'} bgColor={'#29CCCC2B'} color={'#16A6A6'} borderRadius={'6px'}fontFamily={'iransans'} gap={'2px'}>
                  <Text fontSize={'13px'} fontWeight={'700'}>254</Text>
                  <Text fontSize={'8px'}fontWeight={'700'}>آنلاین</Text>
                </Box> */}
                <Text
                  fontSize={{ base: "18px", lg: "22px" }}
                  fontWeight={"700"}
                >
                  {dataGlobal?.data?.users_count}
                </Text>
                <Text
                  fontSize={{ base: "12px", lg: "14px" }}
                  fontWeight={"700"}
                >
                  {t("user")}
                </Text>
              </HStack>
            </HStack>
            <Box></Box>
          </GridItem>
          <GridItem
            w={"100%"}
            minW={{ base: 0, lg: "auto" }}
            as={Grid}
            display={{ base: "contents", lg: "grid" }}
            templateColumns={{
              base: "minmax(0, 1fr)",
              lg: "repeat(1, 1fr)",
            }}
            gap={"15px"}
            colSpan={{ base: 1, lg: 2 }}
          >
            <Box
              w={"100%"}
              minW={{ base: 0, lg: "auto" }}
              h={{ base: "auto", lg: "calc( 100% - 0px )" }}
              order={{ base: 2, lg: 0 }}
              bgColor={"#F3F3F3"}
              borderRadius={{ base: "12px", lg: "15px" }}
              p={{ base: "12px", lg: "0px" }}
              // padding={'25px'}
              boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      "
              as={GridItem}
              alignItems={"start"}
            >
              <VStack as={Box} w={"100%"} h={"100%"} alignItems={"start"}>
                {/* <Text fontWeight={'900'} fontSize={'22px'}  fontFamily={'iransans'}>نمودار تعامل و نظر کاربران</Text> */}
                <Box
                  w={"100%"}
                  as={Stack}
                  h={"100%"}
                  justifyContent={"start"}
                  // height={'200px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'}
                >
                  {isLoadingInteraction ? (
                    <Center h={"100%"}>
                      {" "}
                      <Spinner color="blue.500" size={"xl"} />
                    </Center>
                  ) : (
                    <DoughnutChart
                      title={t("chart_user_interaction")}
                      chartData={interactionChartData}
                      col={isUnder1700 ? false : true}
                      height={doughnutHeight}
                      width={doughnutWidth}
                      widthCenter={doughnutCenter}
                      heightCenter={doughnutCenter}
                      heightBox="200px"
                    />
                  )}
                </Box>
              </VStack>
              <Box w={"100%"}></Box>
            </Box>
            <Box
              w={"100%"}
              minW={{ base: 0, lg: "auto" }}
              h={{ base: "auto", lg: "calc( 100% - 0px )" }}
              order={{ base: 4, lg: 0 }}
              bgColor={"#F3F3F3"}
              borderRadius={{ base: "12px", lg: "15px" }}
              p={{ base: "12px", lg: "0px" }}
              // padding={'15px'}
              boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      "
              as={GridItem}
              alignItems={"start"}
            >
              <VStack w={"100%"} h={"100%"} alignItems={"start"}>
                {/* <Text fontWeight={'900'} fontSize={'22px'} fontFamily={'iransans'}></Text> */}
                <Box
                  w={"100%"}
                  h={"100%"}
                  as={Stack}
                  justifyContent={"start"}
                  // height={'200px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'}
                >
                  {isLoadingChat ? (
                    <Center h={"100%"}>
                      {" "}
                      <Spinner color="blue.500" size={"xl"} />
                    </Center>
                  ) : (
                    <DoughnutChart
                      title={t("chart_chat_survey")}
                      chartData={chatChartData}
                      col={isUnder1700 ? false : true}
                      height={doughnutHeight}
                      width={doughnutWidth}
                      widthCenter={doughnutCenter}
                      heightCenter={doughnutCenter}
                      heightBox="200px"
                    />
                  )}
                </Box>
              </VStack>
              <Box w={"100%"}></Box>
            </Box>
            <GridItem
              w="100%"
              minW={0}
              order={{ base: 5, lg: 0 }}
              bgColor="#F3F3F3"
              borderRadius={{ base: "12px", lg: "15px" }}
              p="12px"
            >
              {hasChatbotResults ? (
                <DoughnutChart
                  title="نتیجهٔ چت‌بات"
                  chartData={[
                    { name: "چت‌های موفق", value: successCount },
                    { name: "چت‌های ناموفق", value: failedCount },
                  ]}
                  col={!isUnder1700}
                  height={doughnutHeight}
                  width={doughnutWidth}
                  widthCenter={doughnutCenter}
                  heightCenter={doughnutCenter}
                  heightBox="fit-content"
                />
              ) : (
                <VStack align="stretch" spacing="3">
                  <Text fontWeight="bold">نتیجهٔ چت‌بات</Text>
                  <Center minH={doughnutHeight} role="status">
                    {isLoadingChatbotResults ? (
                      <Spinner color="blue.500" label={t("loading")} />
                    ) : (
                      <Text fontSize="sm">{t("error_fetching_data")}</Text>
                    )}
                  </Center>
                </VStack>
              )}
            </GridItem>
          </GridItem>
          <GridItem
            colSpan={{ base: 1, lg: 3 }}
            minW={{ base: 0, lg: "auto" }}
            display={{ base: "contents", lg: "block" }}
          >
            <Box
              as={Grid}
              display={{ base: "contents", lg: "grid" }}
              templateColumns={{
                base: "minmax(0, 1fr)",
                lg: "repeat(1, 1fr)",
              }}
              templateRows={{ base: "none", lg: "repeat(15, 1fr)" }}
              h={{ base: "auto", lg: "calc( 100vh - 120px )" }}
              gap={"15px"}
            >
              <GridItem
                colSpan={1}
                rowSpan={{ base: 1, lg: 10 }}
                order={{ base: 3, lg: 0 }}
                as={Box}
                bgColor={"#F3F3F3"}
                w={"100%"}
                minW={{ base: 0, lg: "auto" }}
                h={{ base: "300px", lg: "unset" }}
                borderRadius={{ base: "10px", lg: "12px" }}
                boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      "
                p={{ base: "12px", lg: "15px" }}
                pr={{ base: "12px", lg: "25px" }}
              >
                {clientBarData?.dates && (
                  <StackedBarChart
                    title={t("chart_users")}
                    chartData={clientBarData.series}
                    dates={clientBarData.dates.map((date) => {
                      // Format date to Persian month/day or keep as is
                      const d = new Date(date);
                      return `${d.getMonth() + 1}/${d.getDate()}`;
                    })}
                    showLegend={true}
                    showPercentage={false}
                  />
                )}
              </GridItem>
              <GridItem
                colSpan={1}
                rowSpan={{ base: 1, lg: 5 }}
                as={Grid}
                display={{ base: "contents", lg: "grid" }}
                maxH={"100%"}
                w={"100%"}
                minW={{ base: 0, lg: "auto" }}
                templateColumns={{
                  base: "minmax(0, 1fr)",
                  lg: "repeat(11, 1fr)",
                }}
                gap={"15px"}
              >
                <GridItem
                  colSpan={{ base: 1, lg: 4 }}
                  order={{ base: 6, lg: 0 }}
                  bgColor={"#F3F3F3"}
                  w={"100%"}
                  minW={{ base: 0, lg: "auto" }}
                  borderRadius={{ base: "10px", lg: "12px" }}
                  boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      "
                  p={{ base: "14px", lg: "22px" }}
                  fontSize={{ base: "14px", lg: "16px" }}
                  fontWeight={"900"}
                  h={{ base: "auto", lg: "100%" }}
                >
                  <Flex
                    justifyContent="space-between"
                    alignItems="center"
                    w="100%"
                    gap="8px"
                  >
                    <Text
                      fontFamily={"iransans"}
                      fontWeight={"900"}
                      fontSize={"15px"}
                      color={"#1E1B39"}
                    >
                      {t("most_searched_keywords")}
                    </Text>
                    <Select
                      w={"102px"}
                      flexShrink={0}
                      h={"28px"}
                      borderRadius={"50px"}
                      bg={"#FFFFFF"}
                      pr={"10px"}
                      py={"5px"}
                      fontSize={"13px"}
                      fontWeight={"700"}
                      border={"none"}
                      color={"#3646B3"}
                    >
                      <option value="all">{t("all")}</option>
                      <option value="today">{t("today")}</option>
                      <option value="week">{t("this_week")}</option>
                    </Select>
                  </Flex>
                  {/* <Box width={'100%'} bgColor={'white'} p={'10px'} mt={'20px'} borderRadius={'10px'}>
   <HStack w={'100%'} justifyContent={'space-between'}  fontSize={'13px'} fontWeight={'700'}>
     <Text>توحید</Text>
     <Text>چت‌بات</Text>
     <Text>1,156 جستجو</Text>
   </HStack>
    <Divider my={'10px'}/>
    <HStack w={'100%'} justifyContent={'space-between'}  fontSize={'13px'} fontWeight={'700'}>
     <Text>توحید</Text>
     <Text>چت‌بات</Text>
     <Text>1,156 جستجو</Text>
   </HStack>
    <Divider my={'10px'}/>
   <HStack w={'100%'} justifyContent={'space-between'}  fontSize={'13px'} fontWeight={'700'}>
     <Text>توحید</Text>
     <Text>چت‌بات</Text>
     <Text>1,156 جستجو</Text>
   </HStack>
    <Divider/>
          </Box> */}
                </GridItem>
                <GridItem
                  colSpan={{ base: 1, lg: 7 }}
                  order={{ base: 7, lg: 0 }}
                  bgColor={"#F3F3F3"}
                  w={"100%"}
                  minW={{ base: 0, lg: "auto" }}
                  borderRadius={{ base: "10px", lg: "12px" }}
                  boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
        "
                  p={{ base: "14px", lg: "22px" }}
                  fontSize={{ base: "14px", lg: "16px" }}
                  fontWeight={"900"}
                  h={{ base: "300px", lg: "100%" }}
                >
                  <Text
                    fontFamily={"iransans"}
                    fontWeight={"900"}
                    fontSize={"15px"}
                    color={"#1E1B39"}
                  >
                    {t("admins")}
                  </Text>
                  <Box
                    as={Stack}
                    gap={"10px"}
                    mt={"20px"}
                    overflowY="auto"
                    height="calc(100% - 30px)"
                    css={{
                      "&::-webkit-scrollbar": { display: "none" },
                      scrollbarWidth: "none",
                    }}
                  >
                    {dataAdminList?.data?.data?.users?.map((item) => (
                      <Box
                        key={item?.id ?? item?.username}
                        as={HStack}
                        bgColor={"white"}
                        minH={{ base: "50px", lg: "60px" }}
                        borderRadius={{ base: "8px", lg: "10px" }}
                        px={{ base: "8px", lg: "10px" }}
                        justifyContent={"space-between"}
                        gap={{ base: "6px", lg: "0px" }}
                      >
                        <HStack
                          gap={{ base: "8px", lg: "12px" }}
                          flex={{ base: "1", lg: "none" }}
                          minW={{ base: 0, lg: "auto" }}
                        >
                          <Button
                            variant={"outline"}
                            flexShrink={0}
                            leftIcon={
                              <svg
                                width="15"
                                height="15"
                                viewBox="0 0 15 15"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  d="M14.8438 7.41833L13.1974 5.44673L13.4268 2.83684L10.9911 2.25529L9.71591 0L7.42188 1.03545L5.12784 0L3.85263 2.25529L1.4169 2.82975L1.64631 5.43964L0 7.41833L1.64631 9.38993L1.4169 12.0069L3.85263 12.5885L5.12784 14.8438L7.42188 13.8012L9.71591 14.8367L10.9911 12.5814L13.4268 11.9998L13.1974 9.38993L14.8438 7.41833Z"
                                  fill="#826DF9"
                                />
                              </svg>
                            }
                            bgColor={"#826DF91A"}
                            borderColor={"#826DF9"}
                            color={"#604FBC"}
                            h={{ base: "28px", lg: "32px" }}
                            w={{ base: "70px", lg: "81px" }}
                            fontFamily={"iransans"}
                            fontSize={{ base: "9px", lg: "10px" }}
                            fontWeight={"600"}
                          >
                            {item?.roles?.find((it) => it?.name == "admin")
                              ? t("admin")
                              : t("user")}
                          </Button>
                          <Avatar
                            src="/avatar.png"
                            flexShrink={0}
                            size={{ base: "sm", lg: "md" }}
                          />
                          <Text
                            fontFamily={"iransans"}
                            fontSize={{ base: "14px", lg: "16px" }}
                            fontWeight={"700"}
                            minW={{ base: 0, lg: "auto" }}
                            overflow={{ base: "hidden", lg: "visible" }}
                            textOverflow={{ base: "ellipsis", lg: "clip" }}
                            whiteSpace={{ base: "nowrap", lg: "normal" }}
                          >
                            {item?.first_name} {item?.last_name}
                          </Text>
                          <Text
                            fontFamily={"iransans"}
                            fontSize={{ base: "12px", lg: "13px" }}
                            color={"#00000066"}
                            minW={{ base: 0, lg: "auto" }}
                            overflow={{ base: "hidden", lg: "visible" }}
                            textOverflow={{ base: "ellipsis", lg: "clip" }}
                            whiteSpace={{ base: "nowrap", lg: "normal" }}
                          >
                            {item?.username}
                          </Text>
                        </HStack>
                        <IconButton
                          aria-label="options"
                          flexShrink={0}
                          icon={<IoEllipsisVerticalSharp />}
                          color={"#00000066"}
                        />
                      </Box>
                    ))}
                  </Box>
                </GridItem>
              </GridItem>
            </Box>
          </GridItem>
        </GridItem>
      </Grid>
    </Box>
    // </MainLayout>
  );
};

export default Index;
