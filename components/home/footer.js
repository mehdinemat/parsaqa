import { Box, Flex, Grid, GridItem, HStack, IconButton, Image, ListItem, Stack, Text, UnorderedList, VStack } from "@chakra-ui/react";
import { useTranslation } from "react-i18next";
import { FaTelegram } from "react-icons/fa";
import { IoCall, IoLocation, IoLogoInstagram, IoLogoTwitter } from "react-icons/io5";

const Footer = ({handleFooterLink}) => {

   const { t } = useTranslation();
 
  return (
  <Stack
            w={"100%"}
            bg="#F7F7F7"
            alignItems={"center"}
            scrollSnapAlign="start"
          >
            <Box
              maxW="container.xl"
              as="footer"
              textAlign="center"
              bg="#F7F7F7"
              w="100%"
              alignItems={"center"}
              justifyContent={"center"}
              mx="auto"
              p={"20px"}
              pt={"50px"}
              pb={"30px"}
            >
              <Stack
                direction={{ base: "column", md: "row" }}
                height={"100%"}
                alignItems={"start"}
                justifyContent={"space-between"}
                gap={"40px"}
              >
                <VStack
                  alignItems={"start"}
                  gap={"20px"}
                  height={"100%"}
                  w={"100%"}
                >
                  <Flex
                    flexDir={{ base: "row", md: "column" }}
                    gap={"10px"}
                    alignItems={"center"}
                  >
                    <Image src="/question.png" width={"51px"} height={"72px"} />
                    <Image
                      src="/parsaheader.png"
                      width={"118px"}
                      height={"48px"}
                    />
                  </Flex>
                  <Text
                    w={"326px"}
                    fontSize={"16px"}
                    textAlign={"justify"}
                    color={"#333333"}
                    letterSpacing={"-3%"}
                    width={{ base: "100%", md: "fit-content" }}
                  >
                    {t("footer_parsa_info")}
                  </Text>
                </VStack>

                <VStack w={"100%"} height={"100%"}>
                  <VStack
                    alignItems={"start"}
                    gap={"20px"}
                    height={"100%"}
                    w={"100%"}
                  >
                    <Text
                      color={"#3646B3"}
                      fontSize={"22px"}
                      fontWeight={"bold"}
                      fontFamily={"morabba"}
                    >
                      {t("parsa")}
                    </Text>
                    <UnorderedList
                      width={"100%"}
                      display="grid"
                      gridTemplateColumns="repeat(2, 1fr)" // 🔥 two columns
                      gap="10px" // spacing between items
                      textAlign="start"
                      sx={{
                        li: {
                          color: "black",
                          "::marker": {
                            color: "#29CCCC", // custom bullet color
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
                        کاربران
                      </ListItem>
                      <ListItem
                        cursor="pointer"
                        onClick={() => handleFooterLink("/source_reference")}
                      >
                        منابع و مراجع
                      </ListItem>
                      <ListItem
                        cursor="pointer"
                        onClick={() => handleFooterLink("/")}
                      >
                        اخبار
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
                  <Flex
                    flexDir={{ base: "column", md: "row" }}
                    alignItems={"start"}
                    justifyContent={"start"}
                    w={"100%"}
                    mb={{ base: "10px", md: "none" }}
                  >
                    <Text
                      color={"#3646B3"}
                      fontSize={"22px"}
                      fontWeight={"bold"}
                      fontFamily={"morabba"}
                      width={"fit-content"}
                      mb={{ base: "10px", md: "none" }}
                    >
                      {t("social_media")}
                    </Text>
                    <HStack gap={"20px"}>
                      <IconButton
                        icon={
                          <IoLogoTwitter color="#29CCCC" fontSize={"20px"} />
                        }
                        boxShadow={`
                        0px 2px 4px 0px #0000000D,
                        0px 8px 8px 0px #0000000A,
                        0px 18px 11px 0px #00000008,
                        0px 32px 13px 0px #00000003,
                        0px 50px 14px 0px #00000000
                      `}
                      />
                      <IconButton
                        icon={
                          <IoLogoInstagram color="#29CCCC" fontSize={"20px"} />
                        }
                        boxShadow={`
                        0px 2px 4px 0px #0000000D,
                        0px 8px 8px 0px #0000000A,
                        0px 18px 11px 0px #00000008,
                        0px 32px 13px 0px #00000003,
                        0px 50px 14px 0px #00000000
                      `}
                      />
                      <IconButton
                        icon={<FaTelegram color="#29CCCC" fontSize={"20px"} />}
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

                <VStack
                  alignItems={"start"}
                  gap={"20px"}
                  height={"fit-content"}
                  w={"fit-content"}
                  minW={"348px"}
                  border={"1px"}
                  borderColor={"#3646B3"}
                  borderRadius={"15px"}
                  position={"relative"}
                  padding={"20px"}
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
                    پشتیبانی و راه ارتباطی
                  </Text>
                  <HStack alignItems={"center"} textAlign={"start"} mt={"20px"}>
                    <IconButton
                      icon={<IoLocation color="#29CCCC" fontSize={"20px"} />}
                    />
                    <Text fontSize={"18px"} dir="ltr">
                      09139751660
                    </Text>
                  </HStack>
                  <HStack>
                    <IconButton
                      icon={<IoCall color="#29CCCC" fontSize={"20px"} />}
                    />
                    <Text fontSize={"18px"}>hamta.ai.company@gmail.com</Text>
                  </HStack>

                  <Grid
                    templateColumns={{ base: "repeat(2, 1fr)" }}
                    bgColor={"#3646B333"}
                    height={"46px"}
                    borderRadius={"9px"}
                    alignItems={"center"}
                    justifyContent={"center"}
                    width={"308px"}
                    padding={"8px"}
                  >
                    <GridItem>
                      <Text fontWeight={"600"} fontSize={"14px"}>
                        پشتیبانی و رفع مشکلات
                      </Text>
                    </GridItem>
                    <GridItem
                      padding={"5px"}
                      bgColor={"#3646B3"}
                      borderRadius={"4px"}
                    >
                      <Text
                        color={"white"}
                        fontWeight={"600"}
                        fontSize={"14px"}
                      >
                        ثبت تیکت
                      </Text>
                    </GridItem>
                  </Grid>
                </VStack>
              </Stack>
            </Box>
          </Stack>
  );
};

export default Footer;
