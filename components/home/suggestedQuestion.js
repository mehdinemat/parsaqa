import { Box, Spinner, Text, VStack } from "@chakra-ui/react";
import { useRouter } from "next/router";
import useRecommendedQuestions from "@/hooks/useRecommendedQuestions";

const SuggestedQuestions = ({ t, setValue, disabled }) => {
  const router = useRouter();
  const { locale } = router;
  const isEn = locale === "en";
  const { questions, isLoading, error } = useRecommendedQuestions();

  return (
    <VStack
      align="stretch"
      w={{ base: "100%", md: "620px", lg: "874px" }}
      height={{ base: "400px", md: "340px", lg: "315px" }}
      bgColor="#EBEDF8"
      borderRadius={{ base: "20px", md: "25px", lg: "30px" }}
      px={{ base: "15px", md: "20px", lg: "25px" }}
      py={{ base: "10px", md: "15px" }}
      boxShadow="0px 18px 40px 0px #00000025"
      dir={isEn ? "ltr" : "rtl"}
      zIndex={99}
      opacity={disabled ? 0.5 : 1}
      pointerEvents={disabled ? "none" : "auto"}
      transition="opacity 0.3s ease"
    >
      <Text
        color="#3646B3"
        fontWeight="700"
        fontSize={{ base: "14px", md: "16px", lg: "18px" }}
        mb={{ base: "3px", md: "5px" }}
        textAlign="start"
      >
        {t("suggested_questions")}
      </Text>

      <Box
        flex="1"
        minH="0"
        overflowY="auto"
        sx={{
          "&::-webkit-scrollbar": { width: "2px" },
          "&::-webkit-scrollbar-thumb": {
            background: "#3646B333",
            borderRadius: "10px",
          },
          scrollbarWidth: "2px",
        }}
        dir={isEn ? "rtl" : "ltr"}
        mx={"-10px"}
      >
        {isLoading ? (
          <Box
            height="100%"
            display="flex"
            justifyContent="center"
            alignItems="center"
          >
            <Spinner color="#3646B3" boxSize={{ base: "20px", md: "30px" }} />
          </Box>
        ) : error ? (
          <Box
            height="100%"
            display="flex"
            justifyContent="center"
            alignItems="center"
          >
            <Text
              color="#C53030"
              fontSize={{ base: "12px", md: "14px" }}
              textAlign="center"
              px="15px"
            >
              {t("suggested_questions_error")}
            </Text>
          </Box>
        ) : questions.length === 0 ? (
          <Box
            height="100%"
            display="flex"
            justifyContent="center"
            alignItems="center"
          >
            <Text
              color="#3646B3"
              fontSize={{ base: "12px", md: "14px" }}
              textAlign="center"
              opacity={0.7}
              px="15px"
            >
              {t("no_suggestions_available")}
            </Text>
          </Box>
        ) : (
          <Box>
            {questions.map((q, index) => (
              <Text
                key={q.id}
                cursor="pointer"
                textAlign="start"
                fontSize={{ base: "13px", md: "15px", lg: "16px" }}
                fontWeight="400"
                color="#1A202C"
                py={{ base: "10px", md: "14px" }}
                borderBottom={
                  index < questions.length - 1 ? "1px solid" : "none"
                }
                borderColor="#0000001A"
                _hover={{ color: "#3646B3" }}
                onClick={() => {
                  if (disabled) return;
                  router.push(`/question_answer/${q.id}`);
                }}
                mx={{ base: "10px", md: "15px" }}
                dir={isEn ? "ltr" : "rtl"}
              >
                {q.text}
              </Text>
            ))}
          </Box>
        )}
      </Box>
    </VStack>
  );
};

export default SuggestedQuestions;
