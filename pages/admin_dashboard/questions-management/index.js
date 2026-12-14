import MobileAdminHeader from "@/components/admin_dashboard/dashboardMobileHeader";
import ClockDate from "@/components/admin_dashboard/questions-management/clockDate";
import {
  USE_MOCK,
  mockQuestions,
} from "@/components/admin_dashboard/questions-management/mockData";
import { fetcher, baseUrl } from "@/components/lib/api";
import { pickAdminText } from "@/components/lib/localize";
import {
  Box,
  Center,
  Divider,
  Grid,
  GridItem,
  HStack,
  Spinner,
  Text,
} from "@chakra-ui/react";
import axios from "axios";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import useSWR from "swr";
import RightSidebar from "../rightSidebar";
import Head from "next/head";

const QuestionAnswerPanel = dynamic(
  () =>
    import("@/components/admin_dashboard/questions-management/questionAnswerPanel"),
  {
    ssr: false,
    loading: () => (
      <Center h="100%" w="100%">
        <Spinner color="#3646B3" size="lg" />
      </Center>
    ),
  },
);

const PAGE_SIZE = 10;

const questionUrl = (page) =>
  `admin/question?size=${PAGE_SIZE}&page=${page}&status_type=1`;

const Index = () => {
  const { t } = useTranslation();
  const { locale } = useRouter();

  const { data: dataGlobal } = useSWR("admin/log/global", fetcher);

  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [pagesData, setPagesData] = useState({});
  const [selectedId, setSelectedId] = useState(null);
  const [questionBusy, setQuestionBusy] = useState(null);

  const { data, isLoading, isValidating } = useSWR(
    USE_MOCK ? null : [refresh, page],
    ([, p]) => fetcher(questionUrl(p)),
  );

  useEffect(() => {
    if (data?.data?.questions) {
      setPagesData((prev) => ({ ...prev, [page]: data.data.questions }));
    }
  }, [data, page]);

  const questions = useMemo(
    () =>
      USE_MOCK
        ? mockQuestions
        : Object.keys(pagesData)
            .map(Number)
            .sort((a, b) => a - b)
            .flatMap((p) => pagesData[p] || []),
    [pagesData],
  );

  const totalCount = USE_MOCK
    ? mockQuestions.length
    : (data?.data?.total_count ?? 0);
  const hasMore = !USE_MOCK && questions.length < totalCount;

  const handleListScroll = (e) => {
    const el = e.currentTarget;
    if (!hasMore || isLoading || isValidating) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 150) {
      setPage((p) => p + 1);
    }
  };

  const resetList = () => {
    setPagesData({});
    setPage(1);
    setRefresh((r) => r + 1);
  };

  const handleDeleteQuestion = async (q) => {
    setQuestionBusy({ type: "delete", id: q.id });
    try {
      await axios.delete(baseUrl + `admin/question/${q.id}`);
      if (selectedId === q.id) setSelectedId(null);
      resetList();
    } finally {
      setQuestionBusy(null);
    }
  };

  const handleApproveQuestion = async (q) => {
    setQuestionBusy({ type: "approve", id: q.id });
    try {
      await axios.patch(baseUrl + `admin/question/${q.id}`, {
        lang: locale,
        content: pickAdminText(q, locale),
        status_type: 3,
        categories: (q?.categories || []).map((c) => c?.id),
        tags: (q?.tags || []).map((tag) => tag?.id),
      });
      if (selectedId === q.id) setSelectedId(null);
      resetList();
    } finally {
      setQuestionBusy(null);
    }
  };

  return (
    <Box
      w="100%"
      mx={{ base: 0, lg: "24px" }}
      height={"calc( 100vh - 15px )"}
      overflow="hidden"
      display={{ base: "flex", lg: "block" }}
      flexDirection="column"
    >
      <Head>
        <title>
          {t("parsa")} | {t("admin_questions_answers_management")}
        </title>
        <link rel="icon" href="/logoheader.png" />
      </Head>
      <MobileAdminHeader />
      <Grid
        templateColumns={{ base: "minmax(0, 1fr)", lg: "repeat(6, 1fr)" }}
        w="100%"
        gap="5px"
        h={{ base: 0, lg: "100%" }}
        flex={{ base: 1, lg: "initial" }}
        templateRows={{ base: "minmax(0, 1fr)", lg: "none" }}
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
          colSpan={{ base: 1, lg: 5 }}
          px={{ base: "12px", lg: undefined }}
          pl={{ lg: "50px" }}
          mr={{ base: 0, lg: "8px" }}
          pt={{ base: "12px", lg: "20px" }}
          pb={{ base: "16px", lg: 0 }}
          minW={0}
          h="100%"
          overflowX="hidden"
          overflowY={{ base: "auto", lg: "hidden" }}
        >
          <Box
            w="100%"
            h={{ base: "auto", lg: "100%" }}
            overflowWrap={{ base: "anywhere", lg: "normal" }}
            display="flex"
            flexDirection="column"
            gap="20px"
          >
            <HStack
              w="100%"
              flexDirection={{ base: "column", lg: "row" }}
              justifyContent="space-between"
              alignItems="center"
              gap={{ base: "12px", lg: "20px" }}
              flexWrap={{ base: "nowrap", lg: "wrap" }}
            >
              <HStack display={{ base: "contents", lg: "flex" }} gap="20px" alignItems="center" flexWrap="wrap">
                <ClockDate />
                <HStack w={{ base: "100%", lg: "auto" }} order={{ base: 2, lg: 0 }} mt={{ base: "12px", lg: 0 }} justifyContent="space-between" gap="8px">
                  <Text
                    fontFamily="Morabba"
                    fontSize={{ base: "21px", sm: "24px", lg: "30px" }}
                    fontWeight="700"
                    color="#000000"
                  >
                    {t("admin_questions_answers_management")}
                  </Text>
                  <HStack gap="8px" flexShrink={0}>
                    <Text
                      color="#1E1B39"
                      opacity={0.3}
                      fontSize={{ base: "18px", lg: "20px" }}
                      fontWeight="800"
                    >
                      {totalCount}
                    </Text>
                    <Text
                      color="#1E1B39"
                      opacity={0.3}
                      fontSize={{ base: "12px", lg: "14px" }}
                      fontWeight="700"
                    >
                      {t("item_count")}
                    </Text>
                  </HStack>
                </HStack>
              </HStack>
              <HStack
                display={{ base: "grid", lg: "flex" }}
                w={{ base: "100%", lg: "auto" }}
                gridTemplateColumns="repeat(2, minmax(0, max-content))"
                justifyContent={{ base: "center", lg: "normal" }}
                gap={{ base: "8px 12px", lg: "8px" }}
                color="#3646B3"
                fontFamily="iransans"
                flexWrap="wrap"
                alignItems="center"
              >
                <HStack px={{ base: "8px", lg: "20px" }} gap="5px">
                  <Text fontSize={{ base: "18px", lg: "22px" }} fontWeight="700">
                    {dataGlobal?.data?.questions_count}
                  </Text>
                  <Text fontSize={{ base: "12px", lg: "14px" }} fontWeight="700">
                    {t("count_questions")}
                  </Text>
                </HStack>
                <Divider orientation="vertical" h="50px" display={{ base: "none", lg: "block" }} />
                <HStack px={{ base: "8px", lg: "20px" }} gap="5px">
                  <Text fontSize={{ base: "18px", lg: "22px" }} fontWeight="700">
                    {dataGlobal?.data?.answers_count}
                  </Text>
                  <Text fontSize={{ base: "12px", lg: "14px" }} fontWeight="700">
                    {t("count_answers")}
                  </Text>
                </HStack>
                <Divider orientation="vertical" h="50px" display={{ base: "none", lg: "block" }} />
                <HStack px={{ base: "8px", lg: "20px" }} gap="5px">
                  <Text fontSize={{ base: "18px", lg: "22px" }} fontWeight="700">
                    {dataGlobal?.data?.comments_count}
                  </Text>
                  <Text fontSize={{ base: "12px", lg: "14px" }} fontWeight="700">
                    {t("count_comments")}
                  </Text>
                </HStack>
                <Divider orientation="vertical" h="50px" display={{ base: "none", lg: "block" }} />
                <HStack px={{ base: "8px", lg: "20px" }} gap="5px">
                  <Text fontSize={{ base: "18px", lg: "22px" }} fontWeight="700">
                    {dataGlobal?.data?.users_count}
                  </Text>
                  <Text fontSize={{ base: "12px", lg: "14px" }} fontWeight="700">
                    {t("user")}
                  </Text>
                </HStack>
              </HStack>
            </HStack>

            <Box
              w="100%"
              flex={{ base: "none", lg: 1 }}
              minH={0}
              bgColor="#F3F3F3"
              borderRadius="25px"
              px={{ base: "8px", lg: "13px" }}
              py={{ base: "8px", lg: 0 }}
              overflow="hidden"
              boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      "
            >
              <QuestionAnswerPanel
                questions={questions}
                totalCount={totalCount}
                isLoading={isLoading && questions.length === 0}
                hasMore={hasMore}
                isLoadingPage={page > 1 && (isLoading || isValidating)}
                onListScroll={handleListScroll}
                selectedId={selectedId}
                onSelectQuestion={(q) => setSelectedId(q.id)}
                onDeleteQuestion={handleDeleteQuestion}
                isDeletingQuestion={questionBusy?.type === "delete"}
                onApproveQuestion={handleApproveQuestion}
                isApprovingQuestion={questionBusy?.type === "approve"}
              />
            </Box>
          </Box>
        </GridItem>
      </Grid>
    </Box>
  );
};

export default Index;
