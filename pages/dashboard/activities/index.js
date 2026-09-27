import LikeCard from "@/components/dashboard/likes/likeCard";
import MainLayout from "@/components/mainLayout";
import MobileUserPage from "@/components/profile/MobileUserPage";
import {
  Box,
  Grid,
  GridItem,
  HStack,
  Icon,
  Select,
  Stack,
  Text,
  useBreakpointValue,
  VStack,
} from "@chakra-ui/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import RightSidebar from "../rightSidebar";
import useSWR from "swr";
import Head from "next/head";
import { IoBookmark, IoBookmarksOutline, IoListOutline } from "react-icons/io5";
import { PiBookmarkSimpleBold, PiBookmarkSimpleLight } from "react-icons/pi";
import { StringParam, useQueryParams, withDefault } from "use-query-params";
import filters from "@/data/activityFilters.json";
import CommentCard from "@/components/dashboard/comments/commentCard";
import QuestionCard from "@/components/dashboard/questions/questionCard";

const Index = () => {
  const { t } = useTranslation();

  const [isUserLogin, setIsUserLogin] = useState("");

  const [query, setQuery] = useQueryParams({
    type: withDefault(StringParam, "questions"),
  });

  const isMobile = useBreakpointValue({ base: true, md: false });

  const { data: dataLike, isLoading: isLoadingLike } = useSWR(
    `user/action/me?table=answer&type=like`,
  );
  const { data: dataAnswer, isLoading: isLoadingAnswer } = useSWR(
    `user/action/me?table=answer&type=comment`,
  );

  const { data: dataQuestion, isLoading: isLoadingQuestion } = useSWR(
    `user/action/me?table=question&type=like`,
  );

  return (
    <MainLayout
      menuDefault={true}
      isUserLogin={isUserLogin}
      setIsUserLogin={setIsUserLogin}
    >
      <Head>
        <title>
          {t("parsa")} | {t("activities")}
        </title>
        <link rel="icon" href="/javbnet.png" />
      </Head>
      {isMobile ? (
        <MobileUserPage />
      ) : (
        <Box
          w="100%"
          px="0px"
          scrollSnapAlign="start"
          my={"34px"}
          mt={{ base: "40px", md: "10px" }}
          maxW="container.xl"
          mx="auto"
        >
          <Grid
            mt={"80px"}
            templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(6, 1fr)" }}
            w={"100%"}
          >
            <GridItem colSpan={1} display={{ base: "none", md: "flex" }}>
              <RightSidebar />
            </GridItem>
            <GridItem
              as={VStack}
              gap={"8px"}
              colSpan={5}
              mr={"8px"}
              height={"100vh"}
              bgColor={"#F9F9F9"}
              borderRadius={"20px"}
            >
              <Grid
                templateColumns="repeat(4, 1fr)"
                gap={6}
                w={"100%"}
                p={"10px"}
                bgColor={"#F3F3F3"}
                borderRadius={"15px"}
                height={"calc( 100vh - 110px )"}
              >
                <GridItem
                  w={"100%"}
                  height={"100%"}
                  colSpan={4}
                  borderRadius={"15px"}
                >
                  <HStack
                    w={"100%"}
                    justifyContent={"space-between"}
                    paddingX={"16px"}
                  >
                    <HStack color="#000000" alignItems={"center"}>
                      <Icon fontSize={"24px"}>
                        <IoListOutline />
                      </Icon>
                      <Text
                        fontSize={"21px"}
                        fontWeight={"900"}
                        fontFamily={"iransans"}
                      >
                        فعالیت‌ها
                      </Text>
                    </HStack>
                    <Box
                      bgColor={"white"}
                      as={HStack}
                      gap={"3px"}
                      height={"37px"}
                      width={"fit-content"}
                      px={"9px"}
                      borderRadius={"15px"}
                    >
                      {filters.map((f) => {
                        const isActive = query.type === f.type;
                        return (
                          <Box
                            key={f.type}
                            onClick={() => setQuery({ type: f.type })}
                            as={Stack}
                            alignItems={"center"}
                            justifyContent={"center"}
                            bgColor={isActive ? "#D2D7FF" : "white"}
                            w={"88px"}
                            borderRadius={"15px"}
                            height={"100%"}
                            cursor={"pointer"}
                            boxShadow={
                              isActive
                                ? "3.32px 3.32px 3.32px 0px #1619240D, -3.32px -1.66px 3.32px 0px #FFFFFF"
                                : undefined
                            }
                          >
                            <Text
                              fontFamily={"iransans"}
                              fontWeight={isActive ? "800" : "700"}
                              fontSize={isActive ? "13px" : "14px"}
                              color={isActive ? "#3646B3" : undefined}
                              opacity={isActive ? undefined : ".6"}
                            >
                              {f.label}
                            </Text>
                          </Box>
                        );
                      })}
                    </Box>
                  </HStack>
                  <Box
                    as={VStack}
                    w={"100%"}
                    height={"calc( 100vh - 160px )"}
                    padding={"10px"}
                    gap={"15px"}
                    mt={"20px"}
                    pt={"10px"}
                    overflowY={"auto"}
                  >
                    {(query?.type == "likes"
                      ? dataLike?.data?.actions
                      : query.type == "comments"
                        ? dataAnswer?.data?.actions
                        : dataQuestion?.data?.actions
                    )?.map((item) =>
                      query.type == "likes" ? (
                        <LikeCard item={item} />
                      ) : query.type == "comments" ? (
                        <CommentCard data={item} />
                      ) : (
                        <QuestionCard data={item} />
                      ),
                    )}
                  </Box>
                </GridItem>
              </Grid>
            </GridItem>
          </Grid>
        </Box>
      )}
    </MainLayout>
  );
};

export default Index;
