import {
  Box,
  Center,
  HStack,
  Spinner,
  Text,
  VStack,
  useDisclosure,
} from "@chakra-ui/react";
import {
  getReferences,
  pickAdminText,
  pickLocalizedField,
} from "@/components/lib/localize";
import { useTranslation } from "react-i18next";
import moment from "moment-jalaali";
import { useLayoutEffect, useRef, useState } from "react";
import ActionButtons from "./actionButtons";
import AnswerCard from "../dashboard/answerCard";
import ConfirmDeleteModal from "./confirmDeleteModal";
import ReferenceChip from "./referenceChip";
import TagChip from "./tagChip";
import UserBox from "./userBox";
import { AnswerTabIcon, CommentTabIcon, ViewTabIcon } from "./tabIcons";

const DETAIL_SHADOW = `
  0px 1px 2px 0px #0000000D,
  0px 3px 3px 0px #0000000A,
  0px 6px 4px 0px #00000008,
  0px 11px 4px 0px #00000003,
  0px 17px 5px 0px #00000000
`;

const TabPill = ({ active, icon, count, label, onClick, isStatic = false }) => (
  <HStack
    as={isStatic ? "div" : "button"}
    type={isStatic ? undefined : "button"}
    flex={1}
    maxW="230px"
    h="25px"
    borderRadius="15px"
    p="13px"
    alignItems="center"
    justifyContent="center"
    gap="5px"
    bg={active ? "#3646B3" : "#3646B31A"}
    cursor={isStatic ? "default" : "pointer"}
    pointerEvents={isStatic ? "none" : "auto"}
    onClick={isStatic ? undefined : onClick}
  >
    <HStack gap="5px" flexShrink={0}>
      {icon}
      <Text
        fontSize="12px"
        fontWeight="500"
        color={active ? "#FFFFFF" : "#3646B3"}
        fontFamily="iransans"
        whiteSpace="nowrap"
      >
        {count}
      </Text>
    </HStack>
    <Text
      fontSize="12px"
      fontWeight="500"
      color={active ? "#FFFFFF" : "#3646B3"}
      fontFamily="iransans"
      whiteSpace="nowrap"
    >
      {label}
    </Text>
  </HStack>
);

const QuestionDetail = ({
  question,
  locale,
  answers,
  totalAnswers,
  answersLoading,
  selectedAnswerId,
  onSelectAnswer,
  onEditSelectedAnswer,
  onOpenComments,
  onDeleteQuestion,
  isDeletingQuestion,
  onApproveQuestion,
  isApprovingQuestion,
}) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("answer");
  const { isOpen, onOpen, onClose } = useDisclosure();
  const isRtl = ["fa", "ar"].includes(locale);

  const questionText = pickAdminText(question, locale);
  const references = getReferences(question);
  const commentCount = question?.comment_count ?? 0;
  const viewCount = question?.viewer ?? 0;
  const canEdit = !!selectedAnswerId;

  const CLAMP_HEIGHT = 100;
  const [expanded, setExpanded] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);
  const [fullHeight, setFullHeight] = useState(0);
  const questionTextRef = useRef(null);

  useLayoutEffect(() => {
    const el = questionTextRef.current;
    if (!el) return undefined;
    const check = () => {
      const h = el.scrollHeight;
      setFullHeight(h);
      setIsTruncated(h > CLAMP_HEIGHT + 1);
    };
    check();
    if (typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [questionText]);

  return (
    <VStack
      as={Box}
      w="100%"
      maxW="789px"
      h={{ base: "auto", xl: "100%" }}
      minH={{ xl: "100%" }}
      maxH="100%"
      bgColor="white"
      borderRadius="20px"
      p={{ base: "12px", lg: "23px 23px 15px 23px" }}
      gap="20px"
      position="relative"
      alignItems="stretch"
      overflow="hidden"
      boxShadow={DETAIL_SHADOW}
    >
      <HStack
        w="100%"
        alignItems="center"
        justifyContent="space-between"
        gap="10px"
      >
        <Text
          fontWeight="700"
          fontSize="25px"
          color="#3646B3"
          fontFamily="iransans"
          noOfLines={1}
        >
          {t("question_label")}
        </Text>
        <UserBox user={question?.user} variant="large" showFullName />
      </HStack>

      <Box w="100%">
        <Box
          ref={questionTextRef}
          position="relative"
          w="100%"
          overflow="hidden"
          maxHeight={expanded ? fullHeight : CLAMP_HEIGHT}
          transition="max-height 0.3s ease"
        >
          <Text
            w="100%"
            fontWeight="400"
            fontSize={{ base: "16px", lg: "20px" }}
            lineHeight="184%"
            textAlign="justify"
            fontFamily="iransans"
            // noOfLines={expanded ? undefined : 3}
          >
            {questionText}
          </Text>
          {isTruncated && (
            <Box
              position="absolute"
              bottom="0"
              left="0"
              right="0"
              h="35px"
              backgroundImage="linear-gradient(to top, rgba(255, 255, 255, 0.81) 30%, rgba(255, 255, 255, 0.2) 100%)"
              pointerEvents="none"
              opacity={expanded ? 0 : 1}
              transition="opacity 0.3s ease"
            />
          )}
        </Box>
        {(isTruncated || expanded) && (
          <Box
            as="button"
            width={"100%"}
            type="button"
            display="flex"
            alignItems="center"
            justifyContent={"center"}
            mt="10px"
            cursor="pointer"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
          >
            <Box
              transition="transform 0.3s ease"
              transform={expanded ? "rotate(180deg)" : "rotate(0deg)"}
              _hover={{ opacity: 0.7 }}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#3646B3"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </Box>
          </Box>
        )}
      </Box>

      <HStack w="100%" gap="4.73px" overflowX="auto" className="thin-scrollbar">
        {question?.tags?.map((tag) => (
          <TagChip
            key={tag?.id ?? tag?.name}
            label={pickLocalizedField(tag, "name", locale) || tag?.name}
          />
        ))}
      </HStack>

      <HStack w="100%" gap="4.73px" overflowX="auto" className="thin-scrollbar">
        {references.map((ref) => (
          <ReferenceChip
            key={ref?.id ?? ref?.source_name}
            label={
              pickLocalizedField(ref, "source_name", locale) || ref?.source_name
            }
          />
        ))}
      </HStack>

      <Text
        w="100%"
        textAlign="start"
        fontSize="13px"
        fontWeight="400"
        fontFamily="iransans"
        color="#3646B3"
      >
        {moment(question?.created_at).format("jYYYY/jMM/jDD")}
      </Text>

      <HStack w="100%" gap="10px" flexWrap={{ base: "wrap", lg: "nowrap" }}>
        <TabPill
          active={activeTab === "answer"}
          icon={
            <AnswerTabIcon
              color={activeTab === "answer" ? "#FFFFFF" : "#3646B3"}
            />
          }
          count={totalAnswers ?? 0}
          label={t("answer_one")}
          onClick={() => setActiveTab("answer")}
        />
        <TabPill
          active={activeTab === "comment"}
          icon={
            <CommentTabIcon
              color={activeTab === "comment" ? "#FFFFFF" : "#3646B3"}
            />
          }
          count={commentCount}
          label={t("comments")}
          onClick={() => onOpenComments?.()}
        />
        <TabPill
          count={viewCount}
          label={t("view")}
          onClick={() => setActiveTab("view")}
          active={false}
          isStatic
          icon={<ViewTabIcon color="#3646B3" />}
        />
      </HStack>

      <Box
        flex={1}
        w="100%"
        minH="120px"
        position="relative"
        dir={isRtl ? "ltr" : "rtl"}
        overflowY="auto"
        className="thin-scrollbar"
      >
        {activeTab === "answer" && (
          <VStack
            w="calc(100% - 10px)"
            h="100%"
            gap="14px"
            alignItems="stretch"
            dir={isRtl ? "rtl" : "ltr"}
            mr={isRtl ? "10px" : "0px"}
            ml={isRtl ? "0px" : "10px"}
          >
            {answersLoading ? (
              <Center py="40px">
                <Spinner color="#3646B3" />
              </Center>
            ) : answers.length ? (
              answers.map((answer) => (
                <AnswerCard
                  key={answer?.id}
                  data={answer}
                  locale={locale}
                  selected={answer?.id === selectedAnswerId}
                  onSelect={onSelectAnswer}
                />
              ))
            ) : (
              <Center py="40px" h={"100%"}>
                <Text fontSize="14px" color="gray.500" fontFamily="iransans">
                  {t("no_data")}
                </Text>
              </Center>
            )}
          </VStack>
        )}
        {/* {activeTab === "view" && (
          <Center h="100%">
            <VStack gap="5px" alignItems="center">
              <Text
                fontSize="30px"
                fontWeight="800"
                color="#3646B3"
                fontFamily="iransans"
              >
                {viewCount}
              </Text>
              <Text
                fontSize="14px"
                fontWeight="500"
                color="gray.600"
                fontFamily="iransans"
              >
                {t("view")}
              </Text>
            </VStack>
          </Center>
        )} */}
      </Box>

      <Box w="100%" flexShrink={0}>
        <ActionButtons
          onDelete={onOpen}
          onEdit={onEditSelectedAnswer}
          onApprove={onApproveQuestion}
          isDeleting={isDeletingQuestion}
          isEditDisabled={!canEdit}
          isApproving={isApprovingQuestion}
        />
      </Box>

      <ConfirmDeleteModal
        isOpen={isOpen}
        onClose={onClose}
        isLoading={isDeletingQuestion}
        onConfirm={async () => {
          onClose();
          await onDeleteQuestion?.(question);
        }}
      />
    </VStack>
  );
};

export default QuestionDetail;
