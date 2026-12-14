import { Box, Center, HStack, Spinner, Text, VStack } from "@chakra-ui/react";
import { baseUrl, fetcher } from "@/components/lib/api";
import { pickAdminText } from "@/components/lib/localize";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import useSWR from "swr";
import axios from "axios";
import { USE_MOCK, mockAnswers } from "./mockData";
import AnswerEditView from "./answerEditView";
import QuestionCard from "../dashboard/questionCard";
import QuestionComments from "./questionComments";
import QuestionDetail from "./questionDetail";

const QuestionAnswerPanel = ({
  questions,
  totalCount,
  isLoading,
  hasMore,
  isLoadingPage,
  onListScroll,
  selectedId,
  onSelectQuestion,
  onDeleteQuestion,
  isDeletingQuestion,
  onApproveQuestion,
  isApprovingQuestion,
}) => {
  const { t } = useTranslation();
  const { locale } = useRouter();
  const isRtl = ["fa", "ar"].includes(locale);

  const [selectedAnswerId, setSelectedAnswerId] = useState(null);
  const [editing, setEditing] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [answerBusyId, setAnswerBusyId] = useState(null);

  const answersUrl =
    !USE_MOCK && selectedId
      ? `admin/question/${selectedId}/answer?page=1&size=10`
      : null;
  const {
    data: answersData,
    isLoading: answersLoading,
    mutate: mutateAnswers,
  } = useSWR(answersUrl, fetcher);

  const answers = USE_MOCK
    ? mockAnswers[selectedId] || []
    : answersData?.data?.answers || [];
  const totalAnswers = USE_MOCK
    ? answers.length
    : answersData?.data?.total_count ?? answers.length;
  const selectedQuestion = questions.find((q) => q.id === selectedId) || null;
  const selectedAnswer = answers.find((a) => a.id === selectedAnswerId) || null;

  useEffect(() => {
    setSelectedAnswerId(null);
    setEditing(false);
    setShowComments(false);
  }, [selectedId]);

  const patchAnswer = async (id, payload) => {
    setAnswerBusyId(id);
    try {
      await axios.patch(baseUrl + `admin/question/answer/${id}`, payload);
      await mutateAnswers();
    } catch (err) {
      console.error(
        "patchAnswer error:",
        err?.response?.status,
        err?.response?.data,
      );
    } finally {
      setAnswerBusyId(null);
    }
  };

  const handleDeleteAnswer = async (id) => {
    setAnswerBusyId(id);
    try {
      await axios.delete(baseUrl + `admin/question/answer/${id}`);
      await mutateAnswers();
      if (selectedAnswerId === id) {
        setSelectedAnswerId(null);
        setEditing(false);
      }
    } finally {
      setAnswerBusyId(null);
    }
  };

  const currentAnswerContent = selectedAnswer
    ? pickAdminText(selectedAnswer, locale)
    : "";

  const handleApproveAnswer = (id) =>
    patchAnswer(id, {
      lang: locale,
      content: currentAnswerContent,
      status_type: 3,
    });

  const handleBackFromEdit = async (draft) => {
    if (draft && selectedAnswerId) {
      await patchAnswer(selectedAnswerId, {
        lang: locale,
        content: draft.content,
      });
    }
    setEditing(false);
  };

  return (
    <HStack
      flexDirection={{ base: "column", lg: "row" }}
      w="100%"
      h={{ base: "auto", lg: "100%" }}
      gap={{ base: "24px", lg: "20px" }}
      alignItems={{ base: "stretch", xl: "center" }}
    >
      <Box
        w={{ base: "100%", xl: "735px" }}
        maxW="100%"
        maxH={{ base: "60vh", xl: "97%" }}
        h={{ xl: "97%" }}
        dir={isRtl ? "ltr" : "rtl"}
        overflowY="auto"
        className="thin-scrollbar"
        onScroll={onListScroll}
      >
        {isLoading ? (
          <Center w="100%" h={{ base: "60vh", xl: "100%" }}>
            <Spinner color="#3646B3" boxSize="50px" thickness="4px" />
          </Center>
        ) : (
          <VStack
            w="calc(100% - 10px)"
            gap="14px"
            alignItems="stretch"
            dir={isRtl ? "rtl" : "ltr"}
            mr={isRtl ? "10px" : "0px"}
            ml={isRtl ? "0px" : "10px"}
          >
            {questions.length ? (
              questions.map((q) => (
                <QuestionCard
                  key={q.id}
                  data={q}
                  locale={locale}
                  selected={q.id === selectedId}
                  mobileCompact
                  onSelect={onSelectQuestion}
                />
              ))
            ) : (
              <Center py="60px">
                <Text fontSize="14px" color="gray.500" fontFamily="iransans">
                  {t("no_data")}
                </Text>
              </Center>
            )}
            {isLoadingPage && (
              <Center py="15px">
                <Spinner color="#3646B3" size="sm" />
              </Center>
            )}
          </VStack>
        )}
      </Box>

      <Box flex={{ base: "none", lg: 1 }} minW={0} w="100%" maxH={{ base: "none", lg: "97%" }} h={{ xl: "97%" }}>
        {!selectedQuestion ? (
          <Center
            h="100%"
            w="100%"
            minH={{ base: "104px", lg: 0 }}
            px={{ base: "12px", lg: 0 }}
            bgColor="white"
            borderRadius="20px"
          >
            <Text
              fontSize="15px"
              fontWeight="500"
              color="#3646B3"
              fontFamily="iransans"
              textAlign="center"
            >
              {t("select_question_to_view")}
            </Text>
          </Center>
        ) : editing && selectedAnswer ? (
          <AnswerEditView
            key={selectedAnswer.id}
            answer={selectedAnswer}
            locale={locale}
            onBack={handleBackFromEdit}
            onAddReference={(sourceId) =>
              patchAnswer(selectedAnswer.id, {
                lang: locale,
                content: currentAnswerContent,
                source_id: sourceId,
              })
            }
            onRemoveReference={() =>
              patchAnswer(selectedAnswer.id, {
                lang: locale,
                content: currentAnswerContent,
                source_id: null,
              })
            }
            onDeleteAnswer={() => handleDeleteAnswer(selectedAnswer.id)}
            isDeleting={answerBusyId === selectedAnswer.id}
            onApproveAnswer={() => handleApproveAnswer(selectedAnswer.id)}
            isApproving={answerBusyId === selectedAnswer.id}
            isSaving={answerBusyId === selectedAnswer.id}
          />
        ) : showComments ? (
          <QuestionComments
            key={selectedQuestion.id}
            question={selectedQuestion}
            locale={locale}
            onBack={() => setShowComments(false)}
          />
        ) : (
          <QuestionDetail
            key={selectedQuestion.id}
            question={selectedQuestion}
            locale={locale}
            answers={answers}
            totalAnswers={totalAnswers}
            answersLoading={answersLoading}
            selectedAnswerId={selectedAnswerId}
            onSelectAnswer={(a) => setSelectedAnswerId(a.id)}
            onEditSelectedAnswer={() => setEditing(true)}
            onOpenComments={() => setShowComments(true)}
            onDeleteQuestion={onDeleteQuestion}
            isDeletingQuestion={isDeletingQuestion}
            onApproveQuestion={onApproveQuestion}
            isApprovingQuestion={isApprovingQuestion}
          />
        )}
      </Box>
    </HStack>
  );
};

export default QuestionAnswerPanel;
