import {
  Box,
  Center,
  HStack,
  Icon,
  Spinner,
  Stack,
  Text,
  VStack,
} from "@chakra-ui/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { IoListOutline } from "react-icons/io5";
import { PiBookmarkSimpleBold } from "react-icons/pi";
import useSWR from "swr";
import filters from "@/data/activityFilters.json";
import BookmarkCard from "@/components/dashboard/bookmarks/bookmarkCard";
import LikeCard from "@/components/dashboard/likes/likeCard";
import CommentCard from "@/components/dashboard/comments/commentCard";
import QuestionCard from "@/components/dashboard/questions/questionCard";
import { useRouter } from "next/router";

const CardWrapper = ({ children }) => (
  <Box w={{ base: "386px", md: "1086px" }} maxW="100%">
    {children}
  </Box>
);

const EmptyState = ({ text }) => (
  <Center h="100%" py="40px">
    <Text
      fontFamily="iransans"
      fontWeight="600"
      fontSize="14px"
      color="#999999"
    >
      {text}
    </Text>
  </Center>
);

const ErrorState = () => {
  const { t } = useTranslation();
  return (
    <Center h="100%" py="40px">
      <Text
        fontFamily="iransans"
        fontWeight="600"
        fontSize="14px"
        color="#B33638"
      >
        {t("error_fetching_data")}
      </Text>
    </Center>
  );
};

const UserActivitiesTabs = ({ activeTab }) => {
  const { t } = useTranslation();

  const router = useRouter();

  const locale = router.locale || "fa";
  const isRtl = ["fa", "ar"].includes(locale);
  const direction = isRtl ? "rtl" : "ltr";

  const [activityFilter, setActivityFilter] = useState("questions");

  const isBookmarks = activeTab === "bookmarks";

  // lazy load: فقط تبِ فعال ریکوئست می‌زند؛ تب‌های بازدیدشده در کش SWR می‌مانند
  const questionKey =
    !isBookmarks && activityFilter === "questions"
      ? `user/action/me?table=question&lang=${locale}`
      : null;
  const answerKey =
    !isBookmarks && activityFilter === "comments"
      ? `user/action/me?table=answer&type=comment&lang=${locale}`
      : null;
  const likeKey =
    !isBookmarks && activityFilter === "likes"
      ? `user/action/me?table=answer&type=like&lang=${locale}`
      : null;
  const bookmarkKey = isBookmarks
    ? `user/action/me?table=question&type=save_message&lang=${locale}`
    : null;

  const {
    data: dataQuestion,
    isLoading: isLoadingQuestion,
    error: errorQuestion,
  } = useSWR(questionKey);
  const {
    data: dataAnswer,
    isLoading: isLoadingAnswer,
    error: errorAnswer,
  } = useSWR(answerKey);
  const {
    data: dataLike,
    isLoading: isLoadingLike,
    error: errorLike,
  } = useSWR(likeKey);
  const {
    data: dataBookmark,
    isLoading: isLoadingBookmark,
    error: errorBookmark,
  } = useSWR(bookmarkKey);

  const activityList =
    activityFilter === "likes"
      ? dataLike?.data?.actions
      : activityFilter === "comments"
        ? dataAnswer?.data?.actions
        : dataQuestion?.data?.actions;

  const isLoading = isBookmarks
    ? isLoadingBookmark
    : activityFilter === "likes"
      ? isLoadingLike
      : activityFilter === "comments"
        ? isLoadingAnswer
        : isLoadingQuestion;

  const error = isBookmarks
    ? errorBookmark
    : activityFilter === "likes"
      ? errorLike
      : activityFilter === "comments"
        ? errorAnswer
        : errorQuestion;

  const renderActivityCard = (item) => {
    if (activityFilter === "likes") {
      return <LikeCard item={item} />;
    }
    if (activityFilter === "comments") {
      return <CommentCard data={item} />;
    }
    return <QuestionCard data={item} />;
  };

  return (
    <VStack
      w="100%"
      maxW={{ base: "386px", md: "1086px" }}
      mt={{ base: "25px", md: "10px" }}
      mx="auto"
      h="100%"
      minH={0}
      gap="16px"
      alignItems="center"
      dir={direction}
    >
      {isBookmarks ? (
        <HStack w="100%" justifyContent="space-between" alignItems="center">
          <HStack color="#000000" alignItems="center">
            <Icon fontSize="24px">
              <PiBookmarkSimpleBold />
            </Icon>
            <Text
              fontSize={{ base: "18px", md: "21px" }}
              fontWeight="900"
              fontFamily="iransans"
              whiteSpace="nowrap"
            >
              {t("reserves")}
            </Text>
          </HStack>
          <Box />
        </HStack>
      ) : (
        <HStack w="100%" justifyContent="space-between" alignItems="center">
          <HStack color="#000000" alignItems="center">
            <Icon fontSize="24px">
              <IoListOutline />
            </Icon>
            <Text
              fontSize={{ base: "18px", md: "21px" }}
              fontWeight="900"
              fontFamily="iransans"
              whiteSpace="nowrap"
            >
              {t("activities")}
            </Text>
          </HStack>
          <Box
            bgColor={{ base: "none", md: "white" }}
            as={HStack}
            gap={{ base: "0", md: "3px" }}
            height="37px"
            width="fit-content"
            px="9px"
            borderRadius="15px"
          >
            {filters.map((f) => {
              const isActive = activityFilter === f.type;
              return (
                <Box
                  key={f.type}
                  onClick={() => setActivityFilter(f.type)}
                  as={Stack}
                  alignItems="center"
                  justifyContent="center"
                  bgColor={isActive ? "#D2D7FF" : "none"}
                  w={{ base: "65px", md: "80px" }}
                  borderRadius="15px"
                  height="100%"
                  cursor="pointer"
                  boxShadow={
                    isActive
                      ? "3.32px 3.32px 3.32px 0px #1619240D, -3.32px -1.66px 3.32px 0px #FFFFFF"
                      : undefined
                  }
                >
                  <Text
                    fontFamily="iransans"
                    fontWeight={isActive ? "800" : "700"}
                    fontSize="12px"
                    color={isActive ? "#3646B3" : undefined}
                    opacity={isActive ? undefined : ".6"}
                  >
                    {t(f.labelKey)}
                  </Text>
                </Box>
              );
            })}
          </Box>
        </HStack>
      )}

      <VStack
        flex="1"
        minH={0}
        w="100%"
        gap="15px"
        alignItems="center"
        overflowY="auto"
        overflowX="hidden"
        pb="10px"
        sx={{
          "&::-webkit-scrollbar": {
            display: "none",
          },
          msOverflowStyle: "none",
          scrollbarWidth: "none",
        }}
      >
        {isLoading ? (
          <Center h="100%">
            <Spinner color="#3646B3" />
          </Center>
        ) : error ? (
          <ErrorState />
        ) : isBookmarks ? (
          dataBookmark?.data?.actions?.length ? (
            dataBookmark?.data?.actions?.map((item, index) => (
              <CardWrapper key={index}>
                <BookmarkCard item={item} />
              </CardWrapper>
            ))
          ) : (
            <EmptyState text={t("no_saved_items")} />
          )
        ) : activityList?.length ? (
          activityList?.map((item, index) => (
            <CardWrapper key={index}>{renderActivityCard(item)}</CardWrapper>
          ))
        ) : (
          <EmptyState text={t("no_activity")} />
        )}
      </VStack>
    </VStack>
  );
};

export default UserActivitiesTabs;
