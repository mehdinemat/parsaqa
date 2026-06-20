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
  Text,
  useBreakpointValue,
  VStack,
} from "@chakra-ui/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import RightSidebar from "../rightSidebar";
import useSWR from "swr";
import Head from "next/head";
import { IoBookmark, IoBookmarksOutline } from "react-icons/io5";
import { PiBookmarkSimpleLight } from "react-icons/pi";

const Index = () => {
  const { t } = useTranslation();

  const [isUserLogin, setIsUserLogin] = useState("");

  const isMobile = useBreakpointValue({ base: true, md: false });

  const { data: dataLike, isLoading: isLoadingComment } = useSWR(
    `user/client/my-actions?table_type=answer&action_type=like`,
  );

  return (
    <MainLayout
      menuDefault={true}
      isUserLogin={isUserLogin}
      setIsUserLogin={setIsUserLogin}
    >
      <Head>
        <title>{t("parsa")} | پسند ها</title>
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
              bgColor={'#F9F9F9'}
              borderRadius={'20px'}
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
                      <Icon fontSize={'22px'}>
                        <PiBookmarkSimpleLight/>
                      </Icon>
                      <Text fontSize={'21px'} fontWeight={'900'} fontFamily={'iransans'}>ذخیره ها</Text>
                    </HStack>
                  </HStack>
                  <Box
                    as={VStack}
                    w={"100%"}
                    height={"calc( 100vh - 160px )"}
                    padding={"10px"}
                    gap={"30px"}
                    overflowY={"auto"}
                  >
                    {Array(10).fill()?.map((item) => (
                      <LikeCard item={item} />
                    ))}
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
