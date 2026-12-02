import { isRtlLocale } from "@/components/lib/localeDirection";
import { Box, HStack, Image, Stack, Text, VStack } from "@chakra-ui/react";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import { FaHeadphonesAlt } from "react-icons/fa";
import { IoDocuments } from "react-icons/io5";
import { MdKeyboardVoice } from "react-icons/md";

const Header = ({ children }) => {
  const router = useRouter();
  const { t, i18n } = useTranslation();

  const isRtl = isRtlLocale(i18n.language);

  return (
    <Box pt={{ base: "60px", md: "80px" }} scrollSnapAlign="start" w={"100%"}>
      <Box
        as={Stack}
        position="relative"
        overflow="hidden"
        justifyContent={"center"}
        alignItems={"start"}
        width="100%"
        height={{ base: "600px", md: "538px" }}
        bg={"#3646B3"}
        p={2}
        px={4}
      >
        {/* Background Image - Mobile */}
        <Image
          alt=""
          aria-hidden={true}
          display={{ base: "block", md: "none" }}
          position="absolute"
          top={0}
          left={0}
          width="100%"
          height="100%"
          objectFit="cover"
          src="/aboutusbg2.jpg"
          transform={isRtl ? "none" : "scaleX(-1)"}
          zIndex={0}
          pointerEvents="none"
        />

        {/* Background Image - Desktop */}
        <Image
          alt=""
          aria-hidden={true}
          display={{ base: "none", md: "block" }}
          position="absolute"
          top={0}
          left={0}
          width="100%"
          height="100%"
          objectFit="cover"
          src="/aboutusbg.jpg"
          transform={isRtl ? "none" : "scaleX(-1)"}
          zIndex={0}
          pointerEvents="none"
        />

        <HStack
          height={"500px"}
          w={"100%"}
          alignItems={"start"}
          justifyContent={"space-between"}
          maxW="container.xl"
          position="relative"
          zIndex={1}
        >
          <VStack
            w={"100%"}
            alignItems={"start"}
            justifyContent={"center"}
            height={"100%"}
            mt={{ base: "90px", md: "0px" }}
          >
            <Stack
              maxW="80%"
              mx="auto"
              py={4}
              top={"0px"}
              textAlign={"start"}
              gap={0}
            >
              <HStack as="h1">
                <Text
                  fontFamily={"morabba"}
                  fontSize={{ base: "25px", md: "64px" }}
                  color={"white"}
                  fontWeight={"800"}
                >
                  {t("about_page")}
                </Text>

                <Text
                  fontFamily={"morabba"}
                  fontSize={{ base: "25px", md: "64px" }}
                  fontWeight={"800"}
                  color={"#29CCCC"}
                >
                  {t("parsa")}
                </Text>
              </HStack>

              <Text
                fontFamily={"morabba"}
                color={"white"}
                fontWeight={"bold"}
                fontSize={{ base: "18px", md: "26px" }}
                my={"0px"}
              >
                {t("religious_qna_social_network")}
              </Text>
            </Stack>
          </VStack>
        </HStack>
      </Box>
    </Box>
  );
};

export default Header;
