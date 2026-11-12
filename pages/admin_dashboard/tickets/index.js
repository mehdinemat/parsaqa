import Header from "@/components/admin_dashboard/header";
import MobileAdminHeader from "@/components/admin_dashboard/dashboardMobileHeader";
import QuestionCard from "@/components/admin_dashboard/questions/QuestionCard";
import {
  Avatar,
  Box,
  Button,
  Divider,
  Grid,
  GridItem,
  HStack,
  IconButton,
  Select,
  Stack,
  Text,
  Textarea,
  VStack,
} from "@chakra-ui/react";
import { useTranslation } from "react-i18next";
import { GoPencil } from "react-icons/go";
import {
  IoAdd,
  IoArrowBack,
  IoCheckmarkOutline,
  IoClose,
  IoCloseSharp,
  IoPencil,
  IoTrash,
} from "react-icons/io5";
import useSWR from "swr";
import RightSidebar from "../rightSidebar";
import DoughnutChart from "@/components/charts/DoughnutChart";
import StackedBarChart from "@/components/charts/StackedBarChart";
import { FaCheck } from "react-icons/fa";
import axios from "axios";
import { adminUrl } from "@/components/lib/api";
import moment from "moment-jalaali";

const urlFetcher = (url) => {
  return axios.get(adminUrl + url);
};

const Index = () => {
  const { t } = useTranslation();

  const { data: dataTicket, isLoading: isLoadingTicket } = useSWR(
    "/ticket-pkg/v1/admin/ticket",
    urlFetcher,
  );

  return (
    // <MainLayout>
    <Box
      w="100%"
      mx={{ base: "0", md: "24px" }}
      maxW="100%"
      alignItems={"center"}
      justifyContent={"center"}
    >
      <MobileAdminHeader />
      <Grid
        templateColumns={{ base: "minmax(0, 1fr)", md: "repeat(6, 1fr)" }}
        w={"100%"}
        gap={"5px"}
      >
        <GridItem
          colSpan={1}
          display={{ base: "none", lg: "flex" }}
          position="sticky"
          top="20px"
          alignSelf="start"
        >
          <RightSidebar />
        </GridItem>

        <GridItem
          as={VStack}
          gap={"10px"}
          colSpan={{ base: 1, md: 5 }}
          w={"100%"}
          minW={{ base: 0, md: "auto" }}
          py={{ base: "0", md: "25px" }}
          pl={{ base: "8px", md: "50px" }}
          mr={"8px"}
          height={{ base: "auto", md: "100vh" }}
          overflowY={{ base: "visible", md: "auto" }}
        >
          {/* ───────────── هدر: ساعت + تاریخ + تب‌ها ───────────── */}
          <GridItem
            as={Stack}
            direction={{ base: "column", md: "row" }}
            w={"100%"}
            justifyContent={"space-between"}
            colSpan={5}
            color={"#3646B3"}
            alignItems={{ base: "stretch", md: "start" }}
            templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(4, 1fr)" }}
          >
            <VStack
              as={GridItem}
              colSpan={1}
              w="100%"
              minW={{ base: 0, lg: "auto" }}
              flexDirection={{ base: "row", md: "column" }}
              justifyContent="space-between"
              alignItems={{ base: "center", md: "start" }}
              px={{ base: "10px", md: "0" }}
              mb={{ base: "10px", md: "0" }}
            >
              <Text>
                {moment().format("HH:mm")}{" "}
                {moment().format("A") === "AM" ? t("am_abbr") : t("pm_abbr")}
              </Text>

              <Text>{moment().format("jYYYY/jMM/jDD")}</Text>
            </VStack>
            <HStack
              colSpan={3}
              bgColor={"#F3F3F3"}
              height={{ base: "auto", md: "58px" }}
              borderRadius={{ base: "10px", md: "14px" }}
              w={{ base: "100%", md: "412px" }}
              minW={{ base: 0, md: "auto" }}
              justifyContent={"space-between"}
              p={{ base: "8px", md: "10px" }}
            >
              <Box
                cursor={"pointer"}
                boxShadow="3.68px 3.68px 3.68px 0px #1619241A, -3.68px -1.84px 3.68px 0px #FFFFFF"
                w={{ base: "auto", md: "97px" }}
                minW={{ base: 0, md: "auto" }}
                flex={{ base: "1", md: "none" }}
                as={Stack}
                alignItems={"center"}
                bgColor={"#D2D7FF"}
                h={{ base: "auto", md: "100%" }}
                minH={{ base: "34px", md: "unset" }}
                justifyContent={"center"}
                borderRadius={"10px"}
              >
                <Text
                  fontSize={{ base: "13px", md: "15px" }}
                  fontFamily={"iransans"}
                  color={"#3646B3"}
                  fontWeight={"800"}
                >
                  {t("all")}
                </Text>
              </Box>
              <Box
                cursor={"pointer"}
                w={{ base: "auto", md: "97px" }}
                minW={{ base: 0, md: "auto" }}
                flex={{ base: "1", md: "none" }}
                as={Stack}
                alignItems={"center"}
                h={{ base: "auto", md: "100%" }}
                minH={{ base: "34px", md: "unset" }}
                justifyContent={"center"}
                borderRadius={"10px"}
              >
                <Text
                  whiteSpace={{ base: "normal", md: "nowrap" }}
                  textAlign={"center"}
                  fontSize={{ base: "12px", md: "15px" }}
                  fontFamily={"iransans"}
                  color={"#161A25"}
                  opacity={".6"}
                  fontWeight={"700"}
                >
                  {t("technical_reports")}
                </Text>
              </Box>
              <Box
                cursor={"pointer"}
                w={{ base: "auto", md: "97px" }}
                minW={{ base: 0, md: "auto" }}
                flex={{ base: "1", md: "none" }}
                as={Stack}
                alignItems={"center"}
                h={{ base: "auto", md: "100%" }}
                minH={{ base: "34px", md: "unset" }}
                justifyContent={"center"}
                borderRadius={"10px"}
              >
                <Text
                  whiteSpace={{ base: "normal", md: "nowrap" }}
                  textAlign={"center"}
                  fontSize={{ base: "12px", md: "15px" }}
                  fontFamily={"iransans"}
                  color={"#161A25"}
                  opacity={".6"}
                  fontWeight={"700"}
                >
                  {t("content_reports")}
                </Text>
              </Box>
            </HStack>
          </GridItem>

          {/* ───────────── لیست تیکت‌ها ───────────── */}
          <Box
            as={VStack}
            gap={{ base: "16px", md: "30px" }}
            w={{ base: "100%", md: "auto" }}
            minW={{ base: 0, md: "auto" }}
            height={{ base: "auto", md: "calc( 100vh - 90px )" }}
            overflowY={{ base: "visible", md: "auto" }}
          >
            {dataTicket?.data?.tickets?.map((item, index) => (
              <Box
                key={item?.id ?? index}
                bgColor={"#F3F3F3"}
                height={{ base: "auto", md: "276px" }}
                w={"100%"}
                minW={{ base: 0, md: "auto" }}
                borderRadius={{ base: "14px", md: "20px" }}
                boxShadow="
    0px 2.92px 5.85px 0px #0000000D,
    0px 10.72px 10.72px 0px #0000000A,
    0px 24.37px 14.62px 0px #00000008,
    0px 42.89px 17.55px 0px #00000003,
    0px 67.26px 18.52px 0px #00000000
  "
                as={VStack}
                alignItems={"start"}
                p={{ base: "14px", md: "22px" }}
                gap={{ base: "12px", md: "0.5rem" }}
                justifyContent={"space-between"}
              >
                <HStack
                  w={"100%"}
                  justifyContent={"space-between"}
                  flexWrap={{ base: "wrap", md: "nowrap" }}
                >
                  <HStack
                    flexWrap={{ base: "wrap", md: "nowrap" }}
                    minW={{ base: 0, md: "auto" }}
                  >
                    <HStack bgColor={"#CEFFFF"} borderRadius={"26px"} p={"5px"}>
                      <Avatar w={"30px"} h={"30px"} src="/avatar.png" />
                      <Box>
                        <Text
                          fontWeight={"700"}
                          fontFamily={"iransans"}
                          fontSize={{ base: "14px", md: "16px" }}
                        >
                          محمد محمدی
                        </Text>
                      </Box>
                    </HStack>
                    <Text
                      color={"#3646B3"}
                      fontSize={{ base: "16px", md: "20px" }}
                      fontWeight={"800"}
                    >
                      {t("content_report")}
                    </Text>
                  </HStack>
                  <Text
                    color={"#243D84"}
                    fontWeight={"400"}
                    fontSize={{ base: "12px", md: "14px" }}
                    opacity={".5"}
                  >
                    13:25 - 1405/02/05
                  </Text>
                </HStack>
                <Text
                  color={"#333333"}
                  fontSize={{ base: "13px", md: "14px" }}
                  fontWeight={"400"}
                  fontFamily={"iransans"}
                  lineHeight={"197%"}
                  overflowWrap={"anywhere"}
                >
                  اشاره به این که احدى از مسلمانان آنجا به دفاع این زن مسلمان و
                  زن غیر مسلمانى که در پناه اسلام بوده برنخاسته است! گویى خاک
                  مرگ بر سر همه آنها پاشیده بوده اند که چنین ننگ آشکارى را براى
                  خود پذیرفته اند، هم اموالشان به یغما رفته و هم نوامیسشان مورد
                  تعرّض قرار گرفته و هم پناهندگانشان مورد ظلم و ستم واقع شده
                  اند. حضرت سپس مى افزاید: (آنها بعد از این همه جنایات، با غنائم
                  فراوانى به شهر و دیار خود بازگشته اند بى آن که حتّى یک نفر از
                  آنان آسیب ببیند یا قطره خونى از آنها ریخته شود) ؛«ثُمَّ
                  انْصَرَفُوا وَافِرینَ مَانَالَ رَجُلا مِنْهُمْ کَلْمٌ(8) وَلاَ
                  أُرِیقَ لَهُمْ دَم»ٌ. و در نتیجه گیرى نهایى این جمله کوبنده را
                  بیان مى فرماید که (اگر به خاطر این حادثه [بسیار دردناک]
                  مسلمانى از شدت تأسف و اندوه بمیرد ملامتى بر او نیست، بلکه به
                  نظر من سزاوار است) ؛«فَلَوْ أَنَّ امْرَأً مُسْلِماً مَاتَ مِن
                  بَعْدِ هَذا أَسَفاً مَا کَانَ بِهِ مَلُوماً، بَلْ کَانَ بِهِ
                  عِنْدِی جَدِیراً».
                </Text>
                <HStack w={{ base: "100%", md: "auto" }}>
                  <Button
                    leftIcon={<FaCheck />}
                    bgColor={"#3646B3"}
                    color={"white"}
                    fontSize={"14px"}
                    width={{ base: "auto", md: "129px" }}
                    flex={{ base: "1", md: "none" }}
                    height={"39px"}
                    borderRadius={"10px"}
                  >
                    {t("reviewed")}
                  </Button>
                  <Button
                    leftIcon={<IoCloseSharp />}
                    bgColor={"#3646B31A"}
                    color={"#3646B3"}
                    fontSize={"14px"}
                    width={{ base: "auto", md: "129px" }}
                    flex={{ base: "1", md: "none" }}
                    height={"39px"}
                    borderRadius={"10px"}
                  >
                    {t("delete")}
                  </Button>
                </HStack>
              </Box>
            ))}
          </Box>
        </GridItem>
      </Grid>
    </Box>
    // </MainLayout>
  );
};

export default Index;
