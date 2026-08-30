import { Box, Button, HStack, Text } from "@chakra-ui/react";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { buildLoginUrl } from "@/components/lib/redirect";
const dontLogin = ({ redirectPath, title = "" }) => {
  const router = useRouter();
  const { t } = useTranslation();
  return (
    <Box
      bgColor={"#3646B3"}
      h={{ base: "50px", md: "100px" }}
      borderRadius={"10px"}
      w={"100%"}
    >
      <HStack
        w={"100%"}
        h={"100%"}
        alignItems={"center"}
        justifyContent={"space-between"}
        px={"24px"}
      >
        <Text
          color={"white"}
          fontWeight={"700"}
          fontSize={{ base: "10px", md: "20px" }}
        >
          {" "}
          {title || t("to_continue_the_conversation_log_in_to_your_account")}
        </Text>
        <Button
          color={"white"}
          bgColor={"#23D9D7"}
          borderRadius={"10px"}
          h={{ base: "25px", md: "50px" }}
          fontSize={{ base: "9", md: "18px" }}
          fontWeight={"700"}
          onClick={(e) => router.push(buildLoginUrl(redirectPath || router.asPath))}
        >
          {t("login_to_user_account")}
        </Button>
      </HStack>
    </Box>
  );
};

export default dontLogin;
