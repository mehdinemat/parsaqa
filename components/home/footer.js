import {
  Box,
  Button,
  Flex,
  Grid,
  GridItem,
  HStack,
  Icon,
  IconButton,
  Image,
  Link,
  ListItem,
  Stack,
  Text,
  UnorderedList,
  VStack,
} from "@chakra-ui/react";
import { isRtlLocale } from "@/components/lib/localeDirection";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import { FaTelegram } from "react-icons/fa";
import {
  IoCall,
  IoLocation,
  IoLogoInstagram,
  IoLogoTwitter,
} from "react-icons/io5";

const Footer = ({ handleFooterLink }) => {
  const { locale } = useRouter();
  const { t } = useTranslation();

  return (
    <Stack
      w={"100%"}
      bg="#F7F7F7"
      alignItems={"center"}
      scrollSnapAlign="start"
      dir={!isRtlLocale(locale) ? "ltr" : "rtl"}
    >
      <Box
        maxW="container.xl"
        as="footer"
        textAlign="center"
        bg="#F7F7F7"
        w="100%"
        height={"auto"}
        minHeight={"400px"}
        alignItems={"center"}
        justifyContent={"center"}
        mx="auto"
        p={"20px"}
        pt={"50px"}
        pb={"30px"}
      >
        <Stack
          direction={{ base: "column", md: "column", lg: "row" }}
          height={"100%"}
          alignItems={{ base: "start", md: "center", lg: "start" }}
          justifyContent={"space-between"}
          gap={"40px"}
        >
          <VStack
            alignItems={{ base: "center", md: "start" }}
            gap={"30px"}
            height={"100%"}
            w={"100%"}
          >
            <VStack alignItems={"start"} gap={"20px"}>
              <Flex
                flexDir={!isRtlLocale(locale) ? "row-reverse" : "row"}
                // dir={!isRtlLocale(locale) ? "ltr" : "rtl"}
                gap={"10px"}
                alignItems={"center"}
              >
                <Image src="/question.png" width={"51px"} height={"72px"} />
                <Image src="/parsaheader.png" width={"118px"} height={"48px"} />
              </Flex>
              <Text
                w={"326px"}
                fontSize={"18px"}
                fontWeight={"400"}
                textAlign={"justify"}
                color={"#333333"}
                lineHeight={"160%"}
                letterSpacing={"-3%"}
                width={{ base: "100%", md: "fit-content" }}
              >
                {t("footer_parsa_info")}
              </Text>
            </VStack>

            <Flex
              templateColumns={{ base: "repeat(2, 1fr)" }}
              bgColor="#FFFFFF"
              borderRadius={"9px"}
              alignItems={"center"}
              justifyContent={"space-between"}
              w={{
                base: "340px",
                md: ["en", "ar"].includes(locale) ? "360px" : "314px",
              }}
              h={"48px"}
              gap={"15px"}
              p={!isRtlLocale(locale) ? "5px 5px 5px 22px" : "5px 22px 5px 5px"}
            >
              <Text
                color={"#3646B3"}
                fontWeight={"600"}
                fontSize={
                  locale === "fa" ? "13px" : { base: "11px", md: "13px" }
                }
              >
                {t("footer_hamta_gate")}
              </Text>

              <Button
                bgColor="#3646B333"
                borderRadius={"4px"}
                w={"138px"}
                h={"38px"}
                gap={"10px"}
                alignItems={"center"}
                justifyContent={"center"}
              >
                <Icon
                  w={{ base: "15px", md: "18px" }}
                  h={{ base: "15px", md: "18px" }}
                >
                  <svg
                    viewBox="0 0 18 18"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M5.7076 11.3646L11.3646 5.7076M3.5856 7.8286L2.1716 9.2426C1.80016 9.61405 1.50551 10.055 1.30449 10.5403C1.10347 11.0256 1 11.5458 1 12.0711C1 12.5964 1.10347 13.1166 1.30449 13.6019C1.50551 14.0872 1.80016 14.5282 2.1716 14.8996C2.54305 15.271 2.98401 15.5657 3.46933 15.7667C3.95464 15.9677 4.4748 16.0712 5.0001 16.0712C5.5254 16.0712 6.04556 15.9677 6.53088 15.7667C7.01619 15.5657 7.45716 15.271 7.8286 14.8996L9.2406 13.4856M7.8276 3.5856L9.2416 2.1716C9.61305 1.80016 10.054 1.50551 10.5393 1.30449C11.0246 1.10347 11.5448 1 12.0701 1C12.5954 1 13.1156 1.10347 13.6009 1.30449C14.0862 1.50551 14.5272 1.80016 14.8986 2.1716C15.27 2.54305 15.5647 2.98401 15.7657 3.46933C15.9667 3.95464 16.0702 4.4748 16.0702 5.0001C16.0702 5.5254 15.9667 6.04556 15.7657 6.53088C15.5647 7.01619 15.27 7.45716 14.8986 7.8286L13.4846 9.2426"
                      stroke="#3646B3"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </Icon>
                <Link
                  color={"#3646B3"}
                  fontWeight={"600"}
                  fontSize={
                    locale === "fa" ? "13px" : { base: "11px", md: "13px" }
                  }
                  letterSpacing={"15%"}
                  href="https://hamtaa.org/"
                  target="_blank"
                  mt={"3px"}
                  _hover={{ textDecoration: "none" }}
                >
                  hamtaa.org
                </Link>
              </Button>
            </Flex>
          </VStack>

          <VStack
            w={"100%"}
            height={"100%"}
            alignItems={{ base: "start", md: "start", lg: "center" }}
          >
            <VStack
              alignItems={{ base: "start", md: "start", lg: "center" }}
              gap={"20px"}
              height={"100%"}
              w={"100%"}
            >
              <Text
                color={"#3646B3"}
                fontSize={"22px"}
                fontWeight={"bold"}
                fontFamily={"morabba"}
                // width={{ base: "none", md: "fit-content" }}
                ms={{ base: "0", md: "0", lg: !isRtlLocale(locale) ? "-130px" : "-80px" }}
              >
                {t("parsa")}
              </Text>
              <UnorderedList
                width={{ base: "100%", md: "fit-content" }}
                display="grid"
                gridTemplateColumns={{
                  base: "repeat(2, 1fr)",
                  md: "repeat(1, 1fr)",
                }}
                gap={{ base: "10px", md: "10px" }}
                ms={"0%"}
                textAlign="start"
                listStyleType={"none"}
                dir={!isRtlLocale(locale) ? "ltr" : "rtl"}
                sx={{
                  li: {
                    color: "black",
                    position: "relative",
                    paddingInline: "25px", // ← direction-aware
                    "::before": {
                      content: '"•"',
                      position: "absolute",
                      insetInline: "0", // ← direction-aware
                      color: "#29CCCC",
                      fontSize: "35px",
                      lineHeight: "1",
                      top: "20%",
                      transform: "translateY(-50%)",
                    },
                  },
                }}
              >
                <ListItem
                  cursor="pointer"
                  onClick={() => handleFooterLink("/")}
                >
                  {t("home")}
                </ListItem>
                <ListItem
                  cursor="pointer"
                  onClick={() => handleFooterLink("/users")}
                >
                  {t("header_users")}
                </ListItem>
                <ListItem
                  cursor="pointer"
                  onClick={() => handleFooterLink("/source_reference")}
                >
                  {t("sources_and_references")}
                </ListItem>
                <ListItem
                  cursor="pointer"
                  onClick={() => handleFooterLink("/")}
                >
                  {t("news")}
                </ListItem>
                <ListItem
                  cursor="pointer"
                  onClick={() => handleFooterLink("/aboutus")}
                >
                  {t("about_us")}
                </ListItem>
                {/* add more items */}
              </UnorderedList>
            </VStack>
          </VStack>

          <VStack
            alignItems={"start"}
            gap={{ base: "30px", md: "50px" }}
            w={"100%"}
            my={"15px"}
          >
            {/* جعبه آبی - اطلاعات تماس */}
            <VStack
              alignItems={"start"}
              gap={"20px"}
              height={"fit-content"}
              w={"100%"}
              minW={{ base: "auto", md: "348px" }}
              border={"1px"}
              borderColor={"#3646B3"}
              borderRadius={"15px"}
              position={"relative"}
              padding={{ base: "15px", md: "20px" }}
            >
              <Text
                color={"#3646B3"}
                bgColor={"#F7F7F7"}
                px={"10px"}
                fontSize={"22px"}
                fontWeight={"700"}
                fontFamily={"morabba"}
                position={"absolute"}
                top={"-20px"}
                right={"12px"}
              >
                {t("support_and_communication")}
              </Text>
              <HStack alignItems={"center"} textAlign={"start"} mt={"20px"}>
                <IconButton
                  icon={<IoLocation color="#29CCCC" fontSize={"20px"} />}
                />
                <Text
                  fontFamily={!isRtlLocale(locale) ? "sans-serif" : "iransans"}
                  fontSize={{ base: "16px", md: "18px" }}
                  dir="ltr"
                >
                  09139751660
                </Text>
              </HStack>
              <HStack>
                <IconButton
                  icon={<IoCall color="#29CCCC" fontSize={"20px"} />}
                />
                <Text fontSize={{ base: "15px", md: "18px" }}>
                  hamta.ai.company@gmail.com
                </Text>
              </HStack>

              <Grid
                templateColumns={{ base: "repeat(2, 1fr)" }}
                bgColor={"#3646B333"}
                height={"46px"}
                borderRadius={"9px"}
                alignItems={"center"}
                justifyContent={"center"}
                width={"100%"}
                padding={"8px"}
              >
                <GridItem>
                  <Text
                    fontWeight={"600"}
                    fontSize={{ base: "12px", md: "14px" }}
                      opacity={0.5}
  cursor="default"
  pointerEvents="none"

                  >
                    {t("footer_support_title")}
                  </Text>
                </GridItem>
                <GridItem
                  padding={"5px"}
                  bgColor={"#3646B3"}
                  borderRadius={"4px"}
                    opacity={0.5}
  cursor="default"
  pointerEvents="none"

                >
                  <Text
                    color={"white"}
                    fontWeight={"600"}
                    fontSize={{ base: "12px", md: "14px" }}
                  >
                    {t("footer_support_button")}
                  </Text>
                </GridItem>
              </Grid>
            </VStack>

            {/* شبکه‌های اجتماعی - بیرون از جعبه آبی */}
            <Flex
              flexDir={"row"}
              alignItems={"start"}
              justifyContent={{
                base: "space-between",
                md: !isRtlLocale(locale) ? "end" : "start",
              }}
              w={"100%"}
              gap={{ base: "10px", md: "20px" }}
              dir={!isRtlLocale(locale) ? "ltr" : "rtl"}
            >
              <Text
                color={"#3646B3"}
                fontSize={{ base: "20px", md: "22px" }}
                fontWeight={"bold"}
                fontFamily={"morabba"}
                width={"fit-content"}
              >
                {t("social_media")}
              </Text>
              <HStack gap={{ base: "15px", md: "30px" }}>
                <IconButton
                isDisabled={true}
                  boxSize={"37px"}
                  icon={<IoLogoTwitter color="#29CCCC" fontSize={"25px"} />}
                  boxShadow={`
          0px 2px 4px 0px #0000000D,
          0px 8px 8px 0px #0000000A,
          0px 18px 11px 0px #00000008,
          0px 32px 13px 0px #00000003,
          0px 50px 14px 0px #00000000
        `}
                />

                <IconButton
                isDisabled={true}
                  boxSize={"37px"}
                  icon={<IoLogoInstagram color="#29CCCC" fontSize={"25px"} />}
                  boxShadow={`
          0px 2px 4px 0px #0000000D,
          0px 8px 8px 0px #0000000A,
          0px 18px 11px 0px #00000008,
          0px 32px 13px 0px #00000003,
          0px 50px 14px 0px #00000000
        `}
                />
                <IconButton
                isDisabled={true}
                  boxSize={"37px"}
                  icon={<FaTelegram color="#29CCCC" fontSize={"25px"} />}
                  boxShadow={`
          0px 2px 4px 0px #0000000D,
          0px 8px 8px 0px #0000000A,
          0px 18px 11px 0px #00000008,
          0px 32px 13px 0px #00000003,
          0px 50px 14px 0px #00000000
        `}
                />
              </HStack>
            </Flex>
          </VStack>
        </Stack>
      </Box>
    </Stack>
  );
};

export default Footer;
