import ClockDate from "@/components/admin_dashboard/questions2/clockDate";
import {
  USE_MOCK,
  mockQuestions,
} from "@/components/admin_dashboard/questions2/mockData";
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
  () => import("@/components/admin_dashboard/questions2/questionAnswerPanel"),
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
    <Box w="100%" mx="24px" height={"calc( 100vh - 15px )"} overflow="hidden">
      <Head>
        <title>
          {t("parsa")} | {t("faq")}
        </title>
        <link rel="icon" href="/logoheader.png" />
      </Head>
      <Grid
        templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(6, 1fr)" }}
        w="100%"
        gap="5px"
        h="100%"
      >
        <GridItem
          colSpan={1}
          display={{ base: "none", md: "flex" }}
          position="sticky"
          top="20px"
          alignSelf="start"
        >
          <RightSidebar />
        </GridItem>
        <GridItem
          colSpan={5}
          pl="50px"
          mr="8px"
          pt="20px"
          h="100%"
          overflow="hidden"
        >
          <Box
            w="100%"
            h="100%"
            display="flex"
            flexDirection="column"
            gap="20px"
          >
            <HStack
              w="100%"
              justifyContent="space-between"
              alignItems="center"
              gap="20px"
              flexWrap="wrap"
            >
              <HStack gap="20px" alignItems="center" flexWrap="wrap">
                <ClockDate />
                <HStack gap="8px">
                  <Text
                    fontFamily="Morabba"
                    fontSize="30px"
                    fontWeight="700"
                    color="#000000"
                  >
                    {t("questions_title")}
                  </Text>
                  <Text
                    color={"#1E1B39"}
                    opacity={"0.3"}
                    fontSize="20px"
                    fontWeight="800"
                  >
                    {totalCount}
                  </Text>
                  <Text
                    color={"#1E1B39"}
                    opacity={"0.3"}
                    fontSize="14px"
                    fontWeight="700"
                  >
                    {t("item_count")}
                  </Text>
                </HStack>
              </HStack>
              <HStack
                color="#3646B3"
                fontFamily="iransans"
                flexWrap="wrap"
                alignItems="center"
              >
                <HStack px="20px" gap="5px">
                  <Text fontSize="22px" fontWeight="700">
                    {dataGlobal?.data?.questions_count}
                  </Text>
                  <Text fontSize="14px" fontWeight="700">
                    {t("count_questions")}
                  </Text>
                </HStack>
                <Divider orientation="vertical" h="50px" />
                <HStack px="20px" gap="5px">
                  <Text fontSize="22px" fontWeight="700">
                    {dataGlobal?.data?.answers_count}
                  </Text>
                  <Text fontSize="14px" fontWeight="700">
                    {t("count_answers")}
                  </Text>
                </HStack>
                <Divider orientation="vertical" h="50px" />
                <HStack px="20px" gap="5px">
                  <Text fontSize="22px" fontWeight="700">
                    {dataGlobal?.data?.comments_count}
                  </Text>
                  <Text fontSize="14px" fontWeight="700">
                    {t("count_comments")}
                  </Text>
                </HStack>
                <Divider orientation="vertical" h="50px" />
                <HStack px="20px" gap="5px">
                  <Text fontSize="22px" fontWeight="700">
                    {dataGlobal?.data?.users_count}
                  </Text>
                  <Text fontSize="14px" fontWeight="700">
                    {t("user")}
                  </Text>
                </HStack>
              </HStack>
            </HStack>

            <Box
              w="100%"
              flex={1}
              minH={0}
              bgColor="#F3F3F3"
              borderRadius="25px"
              px="13px"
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
