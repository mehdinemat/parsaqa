import Header from "@/components/admin_dashboard/header";
import QuestionCard from "@/components/admin_dashboard/questions/QuestionCard";
import {
  Box,
  Button,
  Divider,
  Flex,
  Grid,
  GridItem,
  HStack,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  Select,
  Stack,
  Text,
  Textarea,
  VStack
} from "@chakra-ui/react";
import { useTranslation } from "react-i18next";
import { GoPencil } from "react-icons/go";
import { IoArrowBack, IoClose, IoPencil, IoTrash } from "react-icons/io5";
import { CiSearch } from "react-icons/ci";
import useSWR from "swr";
import RightSidebar from "../rightSidebar";
import DoughnutChart from "@/components/charts/DoughnutChart";
import SunburstChart from "@/components/charts/SunburstChart";
import StackedBarChart from "@/components/charts/StackedBarChart";
import HorizontalStackedBarChart from "@/components/charts/HorizontalStackedBarChart";
import React, { useEffect, useState } from "react";
import HorizontalStackedBarList from "@/components/charts/HorizontalStackedBarChart";
import { StringParam, useQueryParams, withDefault } from "use-query-params";
import moment from "moment-jalaali";


function useWindowWidth() {
  const [width, setWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 0);

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    
    window.addEventListener('resize', handleResize);
    // Initial check
    setWidth(window.innerWidth);
    
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return width;
}



const Index = () => {

    const [query , setQuery ] = useQueryParams({
      date: withDefault(StringParam, "365"),
      tag_search: withDefault(StringParam , '')
    })
  

  const width = useWindowWidth();
  const isUnder1700 = width < 1850;

  const { data: dataQuestionAnswer, isLoading: isLoadingDataQuestionAnswer } = useSWR(`admin/log/question-answer`)
   const { data: dataCategory, isLoading: isLoadingCategory } = useSWR(`admin/log/category`)
  const { data: dataGlobal, isLoading: isLoadingGlobal } = useSWR(`admin/log/global`)
  const { data: dataTag, isLoading: isLoadingTag } = useSWR(`admin/log/tag?name__icontains=${query?.tag_search}`)
  const { data: dataSource, isLoading: isLoadingSource } = useSWR(`admin/log/source`)
  const { t } = useTranslation();

   const questionAnswerChartData = React.useMemo(() => {
    if (!dataQuestionAnswer?.data) return [];

    const { 
      question_null_answer_count,
      question_one_answer_count,
      question_more_one_answer_count
    } = dataQuestionAnswer.data;

    // Get total count for reference
    const totalCount = dataQuestionAnswer.data.total_count?.count || 0;

    const items = [
      { 
        name: t("unanswered"), 
        value: question_null_answer_count?.count || 0,
        percentage: question_null_answer_count?.percentage || 0
      },
      { 
        name: t("one_answer"), 
        value: question_one_answer_count?.count || 0,
        percentage: question_one_answer_count?.percentage || 0
      },
      { 
        name: t("multiple_answers"), 
        value: question_more_one_answer_count?.count || 0,
        percentage: question_more_one_answer_count?.percentage || 0
      }
    ];

    return items.filter(item => item.value > 0);
  }, [dataQuestionAnswer]);

    const tagChartData = React.useMemo(() => {
    if (!dataTag?.data?.tags) return [];
    return dataTag.data.tags;
  }, [dataTag]);

    const sourceChartData = React.useMemo(() => {
    if (!dataSource?.data?.sources) return [];
    return dataSource.data.sources;
  }, [dataSource]);


  return (
    // <MainLayout>
    <Box
      w="100%"
      alignItems={"center"}
      justifyContent={"center"}
      // maxW="container.xl"
      mx="24px"
      // p={{ base: "20px", md: "60px" }}
      h="100vh"
      overflow="hidden"
    // mt={{ base: "40px", md: "60px" }}
    >
      <Grid
       templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(6, 1fr)" }}
        w={"100%"}
         gap={'5px'}
         h="100%"
      >
        <GridItem colSpan={1} display={{ base: "none", md: "flex" }} position="sticky" top="20px" alignSelf="start">
          <RightSidebar />
        </GridItem>
        <GridItem as={Grid} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(6, 1fr)" }}  gap={'15px'} colSpan={5} pl={"50px"} mr={"8px"} pt={'20px'} overflowY="auto" maxH="calc( 100vh - 0px )" alignSelf="start">
           <GridItem as={Grid} alignItems={'start'} justifyContent={'start'} colSpan={6} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(6, 1fr)" }}  >
                      <Grid as={GridItem} colSpan={3} color={'#3646B3'} alignItems={'start'} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(4, 1fr)" }} >
                        <VStack as={GridItem} colSpan={1} alignItems={'start'}>
                          <Text>{moment().format("HH:mm")} {moment().format("A") === "AM" ? t("am_abbr") : t("pm_abbr")}</Text>
                          <Text>{moment().format("jYYYY/jMM/jDD")}</Text>
                        </VStack>
                      
                        <GridItem as={HStack} colSpan={3} bgColor={'#F3F3F3'} height={'58px'} borderRadius={'14px'} w={'100%'} justifyContent={'space-between'} p={'10px'}>
                                       <Box onClick={e=>setQuery({date:'365'})} cursor={'pointer'}   boxShadow={query.date == "365"  &&"3.68px 3.68px 3.68px 0px #1619241A, -3.68px -1.84px 3.68px 0px #FFFFFF"}
                                        w={'97px'} as={Stack} alignItems={'center'} bgColor={query.date == "365"  &&'#D2D7FF'} h={'100%'} justifyContent={'center'} borderRadius={'10px'}><Text fontSize={'15px'} fontFamily={'iransans'} color={'#3646B3'}  fontWeight={'800'}>{t("yearly")}</Text></Box>
                                       <Box onClick={e=>setQuery({date:'30'})} bgColor={query.date == "30"  &&'#D2D7FF'} boxShadow={query.date == "30"  &&"3.68px 3.68px 3.68px 0px #1619241A, -3.68px -1.84px 3.68px 0px #FFFFFF"} cursor={'pointer'}  w={'97px'} as={Stack} alignItems={'center'} h={'100%'} justifyContent={'center'} borderRadius={'10px'}><Text fontSize={'15px'} fontFamily={'iransans'} color={'#161A25'} opacity={'.6'}>{t("monthly")}</Text></Box>
                                       <Box onClick={e=>setQuery({date:'7'})} bgColor={query.date == "7"  &&'#D2D7FF'} boxShadow={query.date == "7"  &&"3.68px 3.68px 3.68px 0px #1619241A, -3.68px -1.84px 3.68px 0px #FFFFFF"} cursor={'pointer'}  w={'97px'} as={Stack} alignItems={'center'} h={'100%'} justifyContent={'center'} borderRadius={'10px'}><Text fontSize={'15px'} fontFamily={'iransans'} color={'#161A25'} opacity={'.6'}>{t("weekly")}</Text></Box>
                                       <Box onClick={e=>setQuery({date:'1'})} bgColor={query.date == "1"  &&'#D2D7FF'} boxShadow={query.date == "1"  &&"3.68px 3.68px 3.68px 0px #1619241A, -3.68px -1.84px 3.68px 0px #FFFFFF"}  cursor={'pointer'} w={'97px'} as={Stack} alignItems={'center'} h={'100%'} justifyContent={'center'} borderRadius={'10px'}><Text fontSize={'15px'} fontFamily={'iransans'} color={'#161A25'} opacity={'.6'}>{t("daily")}</Text></Box>
                                    </GridItem>
                      </Grid>
                     <HStack as={GridItem} colSpan={3} color={'#3646B3'} justifyContent={'end'} w={'100%'} fontFamily={'iransans'}>
              <HStack px={'20px'}>
                <Text fontSize={'22px'}fontWeight={'700'}>{dataGlobal?.data?.questions_count}</Text>
            <Text fontSize={'14px'} fontWeight={'700'}>{t("count_questions")}</Text>
              </HStack>
              <Divider orientation="vertical" h={'50px'} />
               <HStack px={'20px'}>
                <Text fontSize={'22px'}fontWeight={'700'}>{dataGlobal?.data?.answers_count}</Text>
            <Text fontSize={'14px'} fontWeight={'700'}>{t("count_answers")}</Text>
              </HStack>
              <Divider orientation="vertical" h={'50px'} />
               <HStack px={'20px'}>
                <Text fontSize={'22px'}fontWeight={'700'}>{dataGlobal?.data?.comments_count}</Text>
            <Text fontSize={'14px'} fontWeight={'700'}>{t("count_comments")}</Text>
              </HStack>
              <Divider orientation="vertical" h={'50px'} />
               <HStack px={'20px'}>
                {/* <Box as={HStack} p={'5px'} bgColor={'#29CCCC2B'} color={'#16A6A6'} borderRadius={'6px'}fontFamily={'iransans'} gap={'2px'}>
                  <Text fontSize={'13px'} fontWeight={'700'}>254</Text>
                  <Text fontSize={'8px'}fontWeight={'700'}>آنلاین</Text>
                </Box> */}
                <Text fontSize={'22px'}fontWeight={'700'}>{dataGlobal?.data?.users_count}</Text>
            <Text fontSize={'14px'} fontWeight={'700'}>{t("user")}</Text>
              </HStack>
            </HStack>
                    <Box>
          
          </Box>
                  </GridItem>
          <GridItem colSpan={3}>
            <Box  bgColor={"#F3F3F3"}
            borderRadius={"15px"}
            padding={'25px'}
              boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      " h={'100%'}>
              <Text  fontWeight={'900'} fontSize={'22px'}  fontFamily={'iransans'}>{t("chart_categories")}</Text>
                <Box  w={'100%'}>
                  <SunburstChart 
          height="400px"
          apiEndpoint="admin/log/category"
        />
                </Box>
            </Box>
          </GridItem>
          <GridItem colSpan={3}>
            <Box  bgColor={"#F3F3F3"}
            borderRadius={"15px"}
            padding={'25px'}
              boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      " h={'100%'}>
              <Flex justifyContent="space-between" alignItems="center" mb={'15px'}>
                <Text fontWeight={'900'} fontSize={'22px'} fontFamily={'iransans'}>{t("chart_keywords")}</Text>
                <InputGroup w={'164.31px'} h={'19.08px'}>
                  <InputRightElement pointerEvents="none" h={'100%'} w={'20px'} fontSize={'12px'}>
                    <CiSearch />
                  </InputRightElement>
                  <Input
                    placeholder={t("search_keyword")}
                    h={'19.08px'}
                    borderRadius={'4.71px'}
                    bg={'#FFFFFF'}
                    fontFamily={'iransans'}
                    fontSize={'10px'}
                    p={'4.04px 6.06px'}
                    pl={'22px'}
                    border={'none'}
                    onChange={e=>setQuery({tag_search:e.target.value})}
                  />
                </InputGroup>
              </Flex>
               <Box  w={'100%'}
              >
               <HorizontalStackedBarList 
              chartData={tagChartData}
              color="#29CCCC4D"
              barWidth={38}
              yAxisColor="#0000004D"
            />
            </Box>
            </Box>
          </GridItem>
          <GridItem colSpan={3} pb={'10px'}>
            <Box  bgColor={"#F3F3F3"}
            borderRadius={"15px"}
            // padding={'15px'}
              boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      " h={'100%'}>
              {/* <Text  fontWeight={'900'} fontSize={'22px'}  fontFamily={'iransans'}>نمودار  پرسش و پاسخ ها</Text> */}
               <Box  w={'100%'}  as={Stack} justifyContent={'start'}
              // height={'200px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'}
              >
                 <DoughnutChart 
              title={t("chart_questions_answers")}
              chartData={questionAnswerChartData}
              col={isUnder1700 ? false:true}
               height="415px" width="470px" widthCenter="170px" heightCenter="170px"
            />
            </Box>
            </Box>
          </GridItem>
          <GridItem colSpan={3} pb={'10px'}>
            <Box  bgColor={"#F3F3F3"}
            borderRadius={"15px"}
            padding={'25px'}
              boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      " h={'100%'}>
              <Text  fontWeight={'900'} fontSize={'22px'}  fontFamily={'iransans'}>{t("chart_sources")}</Text>
               <Box  w={'100%'} mt={'20px'}
              // height={'200px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'}
              >
              <HorizontalStackedBarList
                chartData={sourceChartData}
                color="#2D5BFF" // Different color for sources
                barWidth={8}
                nameKey="fa_source_name" // Persian name for display
                valueKey="question_count"
              />
            </Box>
            </Box>
          </GridItem>
        </GridItem>
      </Grid>
    </Box >
    // </MainLayout>
  );
};

export default Index;
