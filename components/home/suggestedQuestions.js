import { Box, Text, VStack } from "@chakra-ui/react";
import { useRouter } from "next/router";

const suggestionKeys = [
  "suggested_q1",
  "suggested_q2",
  "suggested_q3",
  "suggested_q4",
  "suggested_q5",
];

const SuggestedQuestions = ({ t, setValue }) => {
  const { locale } = useRouter();
  const isEn = locale === "en";

  return (
    <VStack
      align="stretch"
      width={{ base: "380px", md: "874px" }}
      height="315px"
      bgColor="#EBEDF8"
      borderRadius={{ base: "9px", md: "20px" }}
      px={{ base: "15px", md: "25px" }}
      py={{ base: "10px", md: "15px" }}
      boxShadow="0px 18px 40px 0px #00000025"
      zIndex={99}
    >
      <Text
        color="#3646B3"
        fontWeight="700"
        fontSize={{ base: "12px", md: "18px" }}
        mb={{ base: "8px", md: "10px" }}
        textAlign="start"
        dir={isEn ? "ltr" : "rtl"}
      >
        {t("suggested_questions")}
      </Text>

      <Box
        flex="1"
        minH="0"
        overflowY="auto"
        sx={{
          direction: isEn ? "rtl" : "ltr",
          "&::-webkit-scrollbar": { width: "2px" },
          "&::-webkit-scrollbar-thumb": {
            background: "#3647b325",
            borderRadius: "4px",
          },
          scrollbarWidth: "2px",
        }}
        mx={"-12px"}
      >
        <Box>
          {suggestionKeys.map((qKey) => (
            <Text
              key={qKey}
              cursor="pointer"
              textAlign="start"
              fontSize={{ base: "12px", md: "18px" }}
              fontWeight="400"
              color="#1A202C"
              py={{ base: "10px", md: "14px" }}
              borderBottom="1px solid"
              borderColor="#0000001A"
              _hover={{ color: "#3646B3" }}
              _last={{ borderBottom: "none", pb: 0 }}
              onClick={() => setValue("search", t(qKey))}
              mx={"15px"}
              dir={isEn ? "ltr" : "rtl"}
            >
              {t(qKey)}
            </Text>
          ))}
        </Box>
      </Box>
    </VStack>
  );
};

export default SuggestedQuestions;
