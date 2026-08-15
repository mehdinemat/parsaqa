import useSWR from "swr";
import { useRouter } from "next/router";
import { fetcher } from "@/components/lib/api";

// آدرس + کوئری‌پارامترهای ثابت، فقط همین‌جا؛ کامپوننت نباید بداند
const ENDPOINT =
  "user/question/recommendation/by-user?size=10&is_send_answer=false";

// انتخاب متن بر اساس زبان فعلی؛ content فقط fallback است
const pickLocalizedText = (item, locale) => {
  const match = item?.other_contents?.find((c) => c.lang__name === locale);
  return match?.text || item?.content || item?.title || "";
};

const useRecommendedQuestions = () => {
  const { locale } = useRouter();
  const { data, error, isLoading } = useSWR(ENDPOINT, fetcher);

  const result = data?.status ? data?.data?.result || [] : [];
  const questions = result.map((item) => ({
    id: item.id,
    text: pickLocalizedText(item, locale),
  }));

  return { questions, isLoading, error };
};

export default useRecommendedQuestions;
