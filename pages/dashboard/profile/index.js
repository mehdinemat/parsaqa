import {
  Box,
  Button,
  Grid,
  GridItem,
  HStack,
  Text,
  useBreakpointValue,
  VStack,
} from "@chakra-ui/react";

import Bookmarks from "@/components/dashboard/bookmarks";
import Friends from "@/components/dashboard/friends";
import MyQuestion from "@/components/dashboard/myQuestion";
import Scores from "@/components/dashboard/scores";
import MainLayout from "@/components/mainLayout";
import MobileUserPage from "@/components/profile/MobileUserPage";
import { useUser } from "@/context/UserContext";
import { useRouter } from "next/router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CiBookmark } from "react-icons/ci";
import { IoPeopleOutline, IoSettingsSharp } from "react-icons/io5";
import useSWR from "swr";
import RightSidebar from "../rightSidebar";
import { FaBookmark } from "react-icons/fa";
import { IoIosArrowBack } from "react-icons/io";
import MessageCard from "@/components/dashboard/messageCard";
import Head from "next/head";

const Index = () => {
  const { t } = useTranslation();
  const { locale } = useRouter();

  const isMobile = useBreakpointValue({ base: true, md: false });

  const [isUserLogin, setIsUserLogin] = useState("");

  const { dataMe, isLoadingMe } = useUser();
  const { data: dataQuestions, isLoading: isLoadingQuestions } = useSWR(
    `user/question?lang=${locale}`,
  );
  const { data: dataRank, isLoading: isLoadingRank } = useSWR(
    `user/client/my/rank?rate_type=1`,
  );
  const { data: dataRank2, isLoading: isLoadingRank2 } = useSWR(
    `user/client/my/rank?rate_type=2`,
  );
  const { data: dataRank3, isLoading: isLoadingRank3 } = useSWR(
    `user/client/my/rank?rate_type=3`,
  );
  const { data: dataSaved, isLoading: isLoadingSaved } = useSWR(
    `user/action/me?type=save_message`,
  );
  const { data: dataFollowers, isLoading: isLoadingFollowers } = useSWR(
    dataMe?.data?.[0]?.id &&
      `user/client/follows/${dataMe?.data?.[0]?.id}?query_type=following`,
  );

  const { data: dataBookmars, isLoading: isLoadingBookmarks } = useSWR(
    `user/client/my-actions?table_type=question&action_type=save_message`,
  );

  const { data: dataHistory, isLoading: isLoadingHistory } =
    useSWR(`user/chat/session`);

  const [type, setType] = useState(false);

  const handleResizeQuestions = () => {
    setType(!type);
  };

  return (
    <MainLayout
      menuDefault={true}
      isUserLogin={isUserLogin}
      setIsUserLogin={setIsUserLogin}
    >
      <Head>
        <title>
          {t("parsa")} | {t("user_profile_page")}
        </title>
        <link rel="icon" href="/headerparsalogo2.png" />
      </Head>
      {isMobile ? (
        <MobileUserPage dataSaved={dataSaved} />
      ) : (
        <Box
          w="100%"
          alignItems={"center"}
          justifyContent={"center"}
          scrollSnapAlign="start"
          // maxW="container.xl"
          px="34px"
          // p={{ base: "20px", md: "60px" }}
          my={"34px"}
          mt={{ base: "40px", md: "10px" }}
        >
          <Grid
            templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(8, 1fr)" }}
            w={"100%"}
            mt={"80px"}
          >
            <GridItem colSpan={1} display={{ base: "none", md: "flex" }}>
              <RightSidebar />
            </GridItem>
            <GridItem as={VStack} gap={"8px"} colSpan={7} mr={"8px"}>
              <Grid templateColumns="repeat(3, 1fr)" gap={3} w={"100%"}>
                <GridItem
                  bgColor={"white"}
                  w={"100%"}
                  height={"100%"}
                  colSpan={3}
                  borderRadius={"15px"}
                >
                  <VStack
                    w={"100%"}
                    alignItems={"start"}
                    h={"calc( 100% - 300px )"}
                  >
                    <Grid
                      templateColumns="repeat(3, 1fr)"
                      gap={2}
                      w={"100%"}
                      h={"fit-content"}
                    >
                      <GridItem
                        colSpan={1}
                        bgColor={"#F7F7F7"}
                        padding={"16px"}
                        borderRadius={"15px"}
                        h={"calc( 100vh - 100px )"}
                        overflowY={"scroll"}
                      >
                        <HStack w={"100%"} justifyContent={"space-between"}>
                          <HStack alignItems={"center"} fontSize={"20px"}>
                            <svg
                              width="28"
                              height="26"
                              viewBox="0 0 28 26"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M9.93932 0L10.8455 3.79398C11.4601 6.36403 13.4767 8.36871 16.0621 8.97964L19.8786 9.88051L16.0621 10.7814C13.4767 11.3923 11.4601 13.397 10.8455 15.967L9.93932 19.761L9.03309 15.967C8.41853 13.397 6.40191 11.3923 3.81657 10.7814L0 9.88051L3.81657 8.97964C6.40191 8.36871 8.41853 6.36403 9.03309 3.79398L9.93932 0Z"
                                fill="black"
                              />
                              <path
                                d="M22.1723 14.115L22.6602 16.283C22.9911 17.7516 24.077 18.8971 25.4691 19.2462L27.5242 19.761L25.4691 20.2758C24.077 20.6249 22.9911 21.7704 22.6602 23.239L22.1723 25.407L21.6843 23.239C21.3534 21.7704 20.2675 20.6249 18.8754 20.2758L16.8203 19.761L18.8754 19.2462C20.2675 18.8971 21.3534 17.7516 21.6843 16.283L22.1723 14.115Z"
                                fill="black"
                              />
                              <path
                                d="M24.4645 1.4115L24.7433 2.49549C24.9324 3.22979 25.5529 3.80256 26.3484 3.97711L27.5228 4.2345L26.3484 4.49189C25.5529 4.66644 24.9324 5.23921 24.7433 5.97351L24.4645 7.0575L24.1857 5.97351C23.9966 5.23921 23.3761 4.66644 22.5806 4.49189L21.4062 4.2345L22.5806 3.97711C23.3761 3.80256 23.9966 3.22979 24.1857 2.49549L24.4645 1.4115Z"
                                fill="black"
                              />
                            </svg>
                            <Text fontWeight={"900"}>گفتگو با پرسیاب</Text>
                          </HStack>
                          <Button
                            bgColor={"#3646B3"}
                            borderRadius={"25px"}
                            fontSize={"12px"}
                            h={"28px"}
                            leftIcon={
                              <svg
                                width="12"
                                height="11"
                                viewBox="0 0 12 11"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  fill-rule="evenodd"
                                  clip-rule="evenodd"
                                  d="M1.09008 2.1318C1.09008 1.84911 1.20493 1.57799 1.40936 1.3781C1.61379 1.1782 1.89105 1.0659 2.18016 1.0659H9.44736C9.73646 1.0659 10.0137 1.1782 10.2182 1.3781C10.4226 1.57799 10.5374 1.84911 10.5374 2.1318V4.44126C10.5374 4.58261 10.5949 4.71817 10.6971 4.81811C10.7993 4.91806 10.9379 4.97421 11.0825 4.97421C11.227 4.97421 11.3657 4.91806 11.4679 4.81811C11.5701 4.71817 11.6275 4.58261 11.6275 4.44126V2.1318C11.6275 1.56642 11.3978 1.02418 10.989 0.624391C10.5801 0.2246 10.0256 0 9.44736 0H2.18016C1.60195 0 1.04741 0.2246 0.638554 0.624391C0.229695 1.02418 0 1.56642 0 2.1318L0 10.1261C9.47551e-05 10.2314 0.0321121 10.3344 0.0920083 10.4219C0.151904 10.5095 0.236993 10.5777 0.336527 10.618C0.436061 10.6583 0.545576 10.6689 0.65124 10.6483C0.756904 10.6278 0.853978 10.5771 0.930201 10.5027L2.95266 8.52722H5.99544C6.13999 8.52722 6.27862 8.47107 6.38084 8.37112C6.48305 8.27117 6.54048 8.13562 6.54048 7.99427C6.54048 7.85292 6.48305 7.71736 6.38084 7.61741C6.27862 7.51747 6.13999 7.46132 5.99544 7.46132H2.5021L2.34222 7.61765L1.09008 8.83988V2.1318ZM9.44736 9.23782C9.3028 9.23782 9.16417 9.18167 9.06196 9.08172C8.95974 8.98178 8.90232 8.84622 8.90232 8.70487V7.63897H7.81224C7.66768 7.63897 7.52905 7.58282 7.42684 7.48287C7.32462 7.38292 7.2672 7.24736 7.2672 7.10602C7.2672 6.96467 7.32462 6.82911 7.42684 6.72916C7.52905 6.62922 7.66768 6.57307 7.81224 6.57307H8.90232V5.50716C8.90232 5.36582 8.95974 5.23026 9.06196 5.13031C9.16417 5.03036 9.3028 4.97421 9.44736 4.97421C9.59191 4.97421 9.73054 5.03036 9.83276 5.13031C9.93497 5.23026 9.9924 5.36582 9.9924 5.50716V6.57307H11.0825C11.227 6.57307 11.3657 6.62922 11.4679 6.72916C11.5701 6.82911 11.6275 6.96467 11.6275 7.10602C11.6275 7.24736 11.5701 7.38292 11.4679 7.48287C11.3657 7.58282 11.227 7.63897 11.0825 7.63897H9.9924V8.70487C9.9924 8.84622 9.93497 8.98178 9.83276 9.08172C9.73054 9.18167 9.59191 9.23782 9.44736 9.23782Z"
                                  fill="white"
                                />
                              </svg>
                            }
                          >
                            گفتگو جدید
                          </Button>
                        </HStack>
                        <Box
                          as={VStack}
                          w={"100%"}
                          transition="height 0.3s ease"
                          height={type ? "100%" : "100%"}
                          mt={"25px"}
                          gap={"6px"}
                        >
                          {dataHistory?.data?.chat_sessions?.map((message) => (
                            <MessageCard item={message} />
                          ))}
                        </Box>
                      </GridItem>
                      {/* <GridItem colSpan={1} bgColor={'#F7F7F7'} padding={'16px'} borderRadius={'15px'}>
                      <HStack alignItems={'center'} fontSize={'20px'}>
                        <HiOutlineBellAlert />
                        <Text fontWeight={'bold'}>اعلان ها</Text>
                      </HStack>
                      <Box as={VStack} w={'100%'} transition="height 0.3s ease" height={type ? '100%' : '320px'} overflowY={'scroll'} mt={'25px'}>
                        <Info />
                        <Info />
                        <Info />

                      </Box>
                    </GridItem> */}

                      <GridItem
                        colSpan={1}
                        bgColor={"#F7F7F7"}
                        padding={"16px"}
                        borderRadius={"15px"}
                        h={"calc( 100vh - 100px )"}
                        overflowY={"scroll"}
                      >
                        <HStack w={"100%"} justifyContent={"space-between"}>
                          <HStack alignItems={"center"} fontSize={"20px"}>
                            <svg
                              width="16"
                              height="17"
                              viewBox="0 0 16 17"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M7.62211 0C6.03894 0 4.52062 0.624587 3.40116 1.73636C2.2817 2.84813 1.65279 4.35602 1.65279 5.9283V8.91617C1.65291 9.04755 1.62226 9.17715 1.56325 9.29473L0.099059 12.2021C0.027535 12.3442 -0.00623805 12.502 0.000947662 12.6607C0.00813338 12.8193 0.0560392 12.9735 0.140115 13.1086C0.224191 13.2437 0.341646 13.3552 0.481323 13.4325C0.621 13.5099 0.778263 13.5504 0.938175 13.5504H14.306C14.466 13.5504 14.6232 13.5099 14.7629 13.4325C14.9026 13.3552 15.02 13.2437 15.1041 13.1086C15.1882 12.9735 15.2361 12.8193 15.2433 12.6607C15.2505 12.502 15.2167 12.3442 15.1452 12.2021L13.6818 9.29473C13.6225 9.17722 13.5916 9.04762 13.5914 8.91617V5.9283C13.5914 4.35602 12.9625 2.84813 11.8431 1.73636C10.7236 0.624587 9.20527 0 7.62211 0ZM7.62211 16.0911C7.09284 16.0914 6.57651 15.9286 6.14429 15.6253C5.71206 15.3219 5.38522 14.8929 5.2088 14.3973H10.0354C9.85899 14.8929 9.53215 15.3219 9.09992 15.6253C8.6677 15.9286 8.15137 16.0914 7.62211 16.0911Z"
                                fill="black"
                              />
                            </svg>
                            <Text fontWeight={"900"}> اعلان ها</Text>
                          </HStack>
                          {/* <Text
                            color={"#3646B3"}
                            fontSize={"8px"}
                            cursor={"pointer"}
                          >
                            مشاهده کامل
                          </Text> */}
                        </HStack>
                        <Box
                          as={VStack}
                          gap={"15px"}
                          w={"100%"}
                          transition="height 0.3s ease"
                          height={type ? "100%" : "100%"}
                          mt={"25px"}
                        >
                          {/* {dataFollowers?.data?.map((item) => (
                            <Friends item={item} />
                          ))} */}
                        </Box>
                      </GridItem>
                      <GridItem
                        colSpan={1}
                        bgColor={"#F7F7F7"}
                        padding={"16px"}
                        borderRadius={"15px"}
                        h={"calc( 100vh - 100px )"}
                        overflowY={"scroll"}
                      >
                        <HStack w={"100%"} justifyContent={"space-between"}>
                          <HStack alignItems={"center"} fontSize={"20px"}>
                            <FaBookmark />
                            <Text fontWeight={"900"}>ذخیره شده‌ ها</Text>
                          </HStack>
                          <HStack gap={0}>
                            <Text
                              color={"#3646B3"}
                              fontSize={"10px"}
                              fontWeight={"600"}
                              cursor={"pointer"}
                            >
                              دسته بندی ها
                            </Text>
                            <IoIosArrowBack color="#3646B3" />
                          </HStack>
                        </HStack>
                        <Box
                          as={VStack}
                          w={"100%"}
                          transition="height 0.3s ease"
                          height={type ? "100%" : "100%"}
                          mt={"25px"}
                        >
                          {dataBookmars?.data?.map((item) => (
                            <Bookmarks item={item} />
                          ))}
                        </Box>
                      </GridItem>
                    </Grid>
                  </VStack>
                </GridItem>
                {/* <GridItem
                  colSpan={1}
                  bgColor={"#F7F7F7"}
                  padding={"16px"}
                  borderRadius={"15px"}
                >
                  <HStack alignItems={"center"} fontSize={"20px"}>
                    <Text fontWeight={"bold"}>سوالات من</Text>
                  </HStack>
                  <Box
                    as={VStack}
                    w={"100%"}
                    transition="height 0.3s ease"
                    height={"calc( 100% - 70px )"}
                    overflowY={"scroll"}
                    mt={"25px"}
                  >
                    {dataQuestions?.data?.result?.map((item) => (
                      <MyQuestion item={item} />
                    ))}
                  </Box>
                </GridItem> */}
              </Grid>
            </GridItem>
          </Grid>
        </Box>
      )}
    </MainLayout>
  );
};

export default Index;
