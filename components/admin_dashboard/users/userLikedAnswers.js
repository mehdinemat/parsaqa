import { Box, Link, Spinner, Text, VStack } from "@chakra-ui/react";
import axios from "axios";
import NextLink from "next/link";
import useSWR from "swr";
import { useTranslation } from "react-i18next";
import { adminUrl } from "@/components/lib/api";

const fetchLikedAnswers = async (path) => {
  const { data } = await axios.get(new URL(path, adminUrl).href);
  if (data?.status !== true || !Array.isArray(data.data?.answers)) {
    throw new Error("Invalid liked answers response");
  }
  return data.data;
};

export default function UserLikedAnswers({ userId }) {
  const { t } = useTranslation();
  const { data, error, isLoading } = useSWR(
    userId == null
      ? null
      : `api/admin/log/action-stats-like?${new URLSearchParams({ user_id: userId })}`,
    fetchLikedAnswers,
  );

  if (userId == null) return null;
  if (isLoading) return <Spinner label={t("loading", { lng: "fa" })} />;
  if (error || !data) {
    return <Text role="status">{t("error_fetching_data", { lng: "fa" })}</Text>;
  }

  return (
    <VStack align="stretch" spacing="3">
      <Text fontWeight="bold">
        {t("likes_count", { lng: "fa" })} {data.like_count}
      </Text>
      {data.answers.length === 0 && <Text>این کاربر هنوز پاسخی را نپسندیده است.</Text>}
      {data.answers.map((answer) => (
        <Box as="article" key={answer.id} bg="gray.50" borderRadius="lg" p="3">
          <Text lang={answer.lang} dir="auto" whiteSpace="pre-wrap" overflowWrap="anywhere">
            {answer.content}
          </Text>
          {Number.isSafeInteger(answer.question_id) && answer.question_id > 0 && (
            <Link
              as={NextLink}
              href={`/question_answer/${answer.question_id}`}
              color="blue.600"
              fontSize="sm"
              display="inline-block"
              mt="2"
            >
              مشاهدهٔ سؤال
            </Link>
          )}
        </Box>
      ))}
    </VStack>
  );
}
