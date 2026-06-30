import AdminListCard from "@/components/admin_dashboard/dashboard/adminListCard";
import AnswerCard from "@/components/admin_dashboard/dashboard/answerCard";
import QuestionCard from "@/components/admin_dashboard/dashboard/questionCard";
import UncheckedQuestionsCard from "@/components/admin_dashboard/dashboard/uncheckedQuestionsCard";
import Header from "@/components/admin_dashboard/header";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  Flex,
  Grid,
  GridItem,
  HStack,
  IconButton,
  Select,
  Stack,
  Table,
  TableContainer,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useBreakpointValue,
  VStack
} from "@chakra-ui/react";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { IoAdd, IoEllipsisVerticalSharp, IoResize, IoSettingsSharp } from "react-icons/io5";
import useSWR from "swr";
import RightSidebar from "../rightSidebar";
import DoughnutChart from "@/components/charts/DoughnutChart";
import StackedBarChart from "@/components/charts/StackedBarChart";
import React from "react";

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

    const width = useWindowWidth();
  const isUnder1700 = width < 1850;


   const getDateRange = () => {
    const now = new Date();
    const fourteenDaysAgo = new Date(now);
    fourteenDaysAgo.setDate(now.getDate() - 14);
    
    // Format dates as YYYY-MM-DD
    const formatDate = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    
    return {
      start_at: formatDate(fourteenDaysAgo),
      end_at: formatDate(now)
    };
  };

    const { start_at, end_at } = getDateRange();

  const { t } = useTranslation();

  const { data: dataGlobal, isLoading: isLoadingGlobal } = useSWR(`admin/log/global`)
  const { data: dataInteraction, isLoading: isLoadingInteraction } = useSWR(`admin/log/user-interaction`)
  const { data: dataChat, isLoading: isLoadingChat } = useSWR(`admin/log/chat-survey`)
  const { data: dataAdminList, isLoading: isLoadingAdminList } = useSWR(`/auth-pkg/v1/admin/client`)
    const { data: dataClient, isLoading: isLoadingClient } = useSWR(`admin/log/client?start_at=${start_at}&end_at=${end_at}`)

  const [type, setType] = useState(false)

  const handleResizeQuestions = () => {
    setType(!type)
  }


   const interactionChartData  = React.useMemo(() => {
    if (!dataInteraction?.data) return [];

    const { 
      session_count, 
      answers_count, 
      questions_count, 
      comments_count,
      questions_count_with_none_answer 
    } = dataInteraction.data;

    // Filter out zero values and create chart data
    const items = [
      { name: "گفتگو با چت‌بات", value: session_count },
      { name: "پاسخ‌ها", value: answers_count },
      { name: "پرسش‌های بی‌پاسخ", value: questions_count_with_none_answer },
      { name: "دیدگاه ها", value: comments_count }
    ];

    // Return only items with value > 0
    return items.filter(item => item.value > 0);
  }, [dataInteraction]);

    const chatChartData = React.useMemo(() => {
    if (!dataChat?.data) return [];

    const { 
      none_chats_comment_count,
      liked_chats_count,
      dis_liked_chats_count
    } = dataChat.data;

    const items = [
      { name: "بدون نظر", value: none_chats_comment_count },
      { name: "پسندیده شده", value: liked_chats_count },
      { name: "نپسندیده شده", value: dis_liked_chats_count }
    ];

    return items.filter(item => item.value > 0);
  }, [dataChat]);

   const clientBarData = React.useMemo(() => {
    if (!dataClient?.data) return null;

    const clientData = dataClient.data;
    const dates = Object.keys(clientData).sort();
    
    // Define series names and their mapping
    const seriesMapping = {
      "درخواست‌های کاربر": "client_request_count_result",
      "کاربران جدید": "user_created_count_result",
      "عملیات کاربر": "client_action_count_result"
    };

    // Initialize series data
    const series = Object.keys(seriesMapping).map(name => ({
      name,
      data: []
    }));

    // Fill data for each date
    dates.forEach(date => {
      const dayData = clientData[date];
      Object.keys(seriesMapping).forEach((seriesName, index) => {
        const key = seriesMapping[seriesName];
        const value = dayData[key]?.count || 0;
        series[index].data.push(value);
      });
    });

    return {
      series,
      dates
    };
  }, [dataClient]);

  useEffect(()=>{
    console.log(isUnder1700)
  },[isUnder1700])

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
        gap={'5px'}
        w={"100%"}
        h="100%"
      >
        <GridItem colSpan={1} display={{ base: "none", md: "flex" }} position="sticky" top="20px" alignSelf="start">
          <RightSidebar />
        </GridItem>
        
        <GridItem as={Grid} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(5, 1fr)" }} pt={'20px'} colSpan={5} pl={"50px"} mr={"8px"} gap={'15px'} pb={'20px'} w={'100%'} overflowY="auto" maxH="calc( 100vh - 20px )" alignSelf="start">
          <GridItem as={Grid} alignItems={'start'} justifyContent={'start'} colSpan={5} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(5, 1fr)" }} maxH="calc( 100vh - 30px )">
            <Grid as={GridItem} colSpan={2} color={'#3646B3'} alignItems={'start'} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(4, 1fr)" }}>
             <VStack as={GridItem} colSpan={1}alignItems={'start'}>
               <Text>12:20 ب.ظ</Text>
            <Text>1404/05/05</Text>
             </VStack>
             <GridItem as={HStack} colSpan={3} bgColor={'#F3F3F3'} height={'58px'} borderRadius={'14px'} w={'100%'} justifyContent={'space-between'} p={'10px'}>
                <Box cursor={'pointer'}   boxShadow="3.68px 3.68px 3.68px 0px #1619241A, -3.68px -1.84px 3.68px 0px #FFFFFF"
                 w={'97px'} as={Stack} alignItems={'center'} bgColor={'#D2D7FF'} h={'100%'} justifyContent={'center'} borderRadius={'10px'}><Text fontSize={'15px'} fontFamily={'iransans'} color={'#3646B3'}  fontWeight={'800'}>سالانه</Text></Box>
                <Box cursor={'pointer'}  w={'97px'} as={Stack} alignItems={'center'} h={'100%'} justifyContent={'center'} borderRadius={'10px'}><Text fontSize={'15px'} fontFamily={'iransans'} color={'#161A25'} opacity={'.6'}>ماهانه</Text></Box>
                <Box cursor={'pointer'}  w={'97px'} as={Stack} alignItems={'center'} h={'100%'} justifyContent={'center'} borderRadius={'10px'}><Text fontSize={'15px'} fontFamily={'iransans'} color={'#161A25'} opacity={'.6'}>هفتگی</Text></Box>
                <Box  cursor={'pointer'} w={'97px'} as={Stack} alignItems={'center'} h={'100%'} justifyContent={'center'} borderRadius={'10px'}><Text fontSize={'15px'} fontFamily={'iransans'} color={'#161A25'} opacity={'.6'}>روزانه</Text></Box>
             </GridItem>
            </Grid>
            <HStack as={GridItem} colSpan={3} color={'#3646B3'} justifyContent={'end'} w={'100%'} fontFamily={'iransans'}>
              <HStack px={'20px'}>
                <Text fontSize={'22px'}fontWeight={'700'}>{dataGlobal?.data?.questions_count}</Text>
            <Text fontSize={'14px'} fontWeight={'700'}>پرسش</Text>
              </HStack>
              <Divider orientation="vertical" h={'50px'} />
               <HStack px={'20px'}>
                <Text fontSize={'22px'}fontWeight={'700'}>{dataGlobal?.data?.answers_count}</Text>
            <Text fontSize={'14px'} fontWeight={'700'}>پاسخ</Text>
              </HStack>
              <Divider orientation="vertical" h={'50px'} />
               <HStack px={'20px'}>
                <Text fontSize={'22px'}fontWeight={'700'}>{dataGlobal?.data?.comments_count}</Text>
            <Text fontSize={'14px'} fontWeight={'700'}>دیدگاه</Text>
              </HStack>
              <Divider orientation="vertical" h={'50px'} />
               <HStack px={'20px'}>
                {/* <Box as={HStack} p={'5px'} bgColor={'#29CCCC2B'} color={'#16A6A6'} borderRadius={'6px'}fontFamily={'iransans'} gap={'2px'}>
                  <Text fontSize={'13px'} fontWeight={'700'}>254</Text>
                  <Text fontSize={'8px'}fontWeight={'700'}>آنلاین</Text>
                </Box> */}
                <Text fontSize={'22px'}fontWeight={'700'}>{dataGlobal?.data?.users_count}</Text>
            <Text fontSize={'14px'} fontWeight={'700'}>کاربر</Text>
              </HStack>
            </HStack>
          <Box>

</Box>
        </GridItem>
          <GridItem w={'100%'} as={Grid} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(1, 1fr)" }}  gap={'15px'} colSpan={2} maxH={'calc( 100vh - 135px )'}>
          <Box
            w={"100%"}
            height={"calc( 100% - 0px )"}
            bgColor={"#F3F3F3"}
            borderRadius={"15px"}
            // padding={'25px'}
              boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      "
      as={GridItem}

      alignItems={'start'}
      
          >
            <VStack as={Box} w={'100%'} alignItems={'start'}>  
              {/* <Text fontWeight={'900'} fontSize={'22px'}  fontFamily={'iransans'}>نمودار تعامل و نظر کاربران</Text> */}
              <Box  w={'100%'}  as={Stack} justifyContent={'start'}
              // height={'200px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'}
              >
            <DoughnutChart 
        title={'نمودار تعامل و نظر کاربران'}
        chartData={interactionChartData}
        col={isUnder1700 ? false : true}
        height='270px'
        width='290px'
        heightBox="200px"
      />
            </Box>
            </VStack>
            <Box w={'100%'}>
              
            </Box>
          </Box>
          <Box
            w={"100%"}
            height={"calc( 100% - 0px )"}
            bgColor={"#F3F3F3"}
            borderRadius={"15px"}
            // padding={'15px'}
              boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      "
        as={GridItem}
      alignItems={'start'}
      
          >
            <VStack w={'100%'} alignItems={'start'}>  
            {/* <Text fontWeight={'900'} fontSize={'22px'}  fontFamily={'iransans'}></Text> */}
            <Box  w={'100%'}  as={Stack} justifyContent={'start'}
              // height={'200px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'}
              >
             <DoughnutChart 
              title={'نمودار نظرسنجی چت'}
              chartData={chatChartData}
             col={isUnder1700 ? false : true}
              height='270px'
              width='290px'
                 heightBox="200px"
            />
            </Box>
            </VStack>
              <Box w={'100%'}>
              
            </Box>
          </Box>
          <Box
            w={"100%"}
            height={"calc( 100% - 0px )"}
            bgColor={"#F3F3F3"}
            borderRadius={"15px"}
            // padding={'15px'}
              boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      "
         as={GridItem}
      alignItems={'start'}
      
          >
            <VStack w={'100%'} alignItems={'start'}>  
            {/* <Text fontWeight={'900'} fontSize={'22px'}  fontFamily={'iransans'}></Text> */}
             <Box  w={'100%'}  as={Stack} justifyContent={'start'}
              // height={'200px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'}
              >
              <DoughnutChart title={'نمودار نتایج جستجو'} col={isUnder1700 ? false : true}    heightBox="200px"/>
            </Box>
            </VStack>
              <Box w={'100%'}>
              
            </Box>
          </Box>
          </GridItem>
          <GridItem colSpan={3}>
          <Box          
      as={Grid} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(1, 1fr)" }} templateRows={{ base: "repeat(1, 1fr)", md: "repeat(15, 1fr)" }} h={'calc( 100vh - 120px )'} 
          gap={'15px'}>
               <GridItem colSpan={1} rowSpan={10} as={Box} bgColor={'#F3F3F3'}  w={'100%'} borderRadius={'12px'}  boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      " p={'15px'} pr={'25px'}>
                {clientBarData?.dates &&  <StackedBarChart 
            title={'نمودار کاربران'}
            chartData={clientBarData.series}
            dates={clientBarData.dates.map(date => {
              // Format date to Persian month/day or keep as is
              const d = new Date(date);
              return `${d.getMonth() + 1}/${d.getDate()}`;
            })}
            showLegend={true}
            showPercentage={false}
          />}
              </GridItem>
              <GridItem colSpan={1} rowSpan={5} as={Grid} maxH={'100%'}  w={'100%'}   templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(11, 1fr)" }} gap={'15px'}>
              <GridItem colSpan={4} bgColor={'#F3F3F3'}  w={'100%'}  borderRadius={'12px'} boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      " p={'22px'}fontSize={'16px'} fontWeight={'900'} height={'100%'} >
          <Flex justifyContent="space-between" alignItems="center" w="100%">
            <Text fontFamily={'iransans'} fontWeight={'900'} fontSize={'15px'} color={'#1E1B39'}>بیشترین کلمات جستجو شده</Text>
            <Select
              w={'102px'}
              h={'28px'}
              borderRadius={'50px'}
              bg={'#FFFFFF'}
              pr={'10px'}
              py={'5px'}
              fontSize={'13px'}
              fontWeight={'700'}
              border={'none'}
              color={'#3646B3'}
            >
              <option value="all">همه</option>
              <option value="today">امروز</option>
              <option value="week">این هفته</option>
            </Select>
          </Flex>
          {/* <Box width={'100%'} bgColor={'white'} p={'10px'} mt={'20px'} borderRadius={'10px'}>
   <HStack w={'100%'} justifyContent={'space-between'}  fontSize={'13px'} fontWeight={'700'}>
     <Text>توحید</Text>
     <Text>چت‌بات</Text>
     <Text>1,156 جستجو</Text>
   </HStack>
    <Divider my={'10px'}/>
    <HStack w={'100%'} justifyContent={'space-between'}  fontSize={'13px'} fontWeight={'700'}>
     <Text>توحید</Text>
     <Text>چت‌بات</Text>
     <Text>1,156 جستجو</Text>
   </HStack>
    <Divider my={'10px'}/>
   <HStack w={'100%'} justifyContent={'space-between'}  fontSize={'13px'} fontWeight={'700'}>
     <Text>توحید</Text>
     <Text>چت‌بات</Text>
     <Text>1,156 جستجو</Text>
   </HStack>
    <Divider/>
          </Box> */}
              </GridItem>
              <GridItem colSpan={7} bgColor={'#F3F3F3'}  w={'100%'}  borderRadius={'12px'} boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
       " p={'22px'} fontSize={'16px'} fontWeight={'900'}  height={'100%'} >
 <Text fontFamily={'iransans'} fontWeight={'900'} fontSize={'15px'} color={'#1E1B39'}>ادمین‌ها</Text>
 <Box as={Stack} gap={'10px'} mt={'20px'} overflowY="auto"  height="calc(100% - 30px)" css={{ "&::-webkit-scrollbar": { display: "none" }, scrollbarWidth: "none" }}>
   <Box as={HStack} bgColor={'white'} minH={'60px'} borderRadius={'10px'} px={'10px'} justifyContent={'space-between'} >
      <HStack gap={'12px'}>
        <Button variant={'outline'} leftIcon={<svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M14.8438 7.41833L13.1974 5.44673L13.4268 2.83684L10.9911 2.25529L9.71591 0L7.42188 1.03545L5.12784 0L3.85263 2.25529L1.4169 2.82975L1.64631 5.43964L0 7.41833L1.64631 9.38993L1.4169 12.0069L3.85263 12.5885L5.12784 14.8438L7.42188 13.8012L9.71591 14.8367L10.9911 12.5814L13.4268 11.9998L13.1974 9.38993L14.8438 7.41833Z" fill="#826DF9"/>
</svg>} bgColor={'#826DF91A'} borderColor={'#826DF9'} color={'#604FBC'} height={'32px'} width={'81px'} fontFamily={'iransans'} fontSize={'10px'} 
      fontWeight={'600'}>ناظر</Button>
      <Avatar src="/avatar.png"/>
      <Text fontFamily={'iransans'} fontSize={'16px'} fontWeight={'700'}>محمد قاسمی</Text>
      <Text fontFamily={'iransans'} fontSize={'13px'} color={'#00000066'}>@mhmd_qasemi</Text>
      </HStack>
      <IconButton icon={<IoEllipsisVerticalSharp/>} color={'#00000066'}/>
   </Box>
    <Box as={HStack} bgColor={'white'} minH={'60px'} borderRadius={'10px'} px={'10px'} justifyContent={'space-between'} >
      <HStack gap={'12px'}>
        <Button variant={'outline'} leftIcon={<svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M14.8438 7.41833L13.1974 5.44673L13.4268 2.83684L10.9911 2.25529L9.71591 0L7.42188 1.03545L5.12784 0L3.85263 2.25529L1.4169 2.82975L1.64631 5.43964L0 7.41833L1.64631 9.38993L1.4169 12.0069L3.85263 12.5885L5.12784 14.8438L7.42188 13.8012L9.71591 14.8367L10.9911 12.5814L13.4268 11.9998L13.1974 9.38993L14.8438 7.41833Z" fill="#826DF9"/>
</svg>} bgColor={'#826DF91A'} borderColor={'#826DF9'} color={'#604FBC'} height={'32px'} width={'81px'} fontFamily={'iransans'} fontSize={'10px'} 
      fontWeight={'600'}>ناظر</Button>
      <Avatar src="/avatar.png"/>
      <Text fontFamily={'iransans'} fontSize={'16px'} fontWeight={'700'}>محمد قاسمی</Text>
      <Text fontFamily={'iransans'} fontSize={'13px'} color={'#00000066'}>@mhmd_qasemi</Text>
      </HStack>
      <IconButton icon={<IoEllipsisVerticalSharp/>} color={'#00000066'}/>
   </Box>
    <Box as={HStack} bgColor={'white'} minH={'60px'} borderRadius={'10px'} px={'10px'} justifyContent={'space-between'} >
      <HStack gap={'12px'}>
        <Button variant={'outline'} leftIcon={<svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M14.8438 7.41833L13.1974 5.44673L13.4268 2.83684L10.9911 2.25529L9.71591 0L7.42188 1.03545L5.12784 0L3.85263 2.25529L1.4169 2.82975L1.64631 5.43964L0 7.41833L1.64631 9.38993L1.4169 12.0069L3.85263 12.5885L5.12784 14.8438L7.42188 13.8012L9.71591 14.8367L10.9911 12.5814L13.4268 11.9998L13.1974 9.38993L14.8438 7.41833Z" fill="#826DF9"/>
</svg>} bgColor={'#826DF91A'} borderColor={'#826DF9'} color={'#604FBC'} height={'32px'} width={'81px'} fontFamily={'iransans'} fontSize={'10px'} 
      fontWeight={'600'}>ناظر</Button>
      <Avatar src="/avatar.png"/>
      <Text fontFamily={'iransans'} fontSize={'16px'} fontWeight={'700'}>محمد قاسمی</Text>
      <Text fontFamily={'iransans'} fontSize={'13px'} color={'#00000066'}>@mhmd_qasemi</Text>
      </HStack>
      <IconButton icon={<IoEllipsisVerticalSharp/>} color={'#00000066'}/>
   </Box>
    <Box as={HStack} bgColor={'white'} minH={'60px'} borderRadius={'10px'} px={'10px'} justifyContent={'space-between'} >
      <HStack gap={'12px'}>
        <Button variant={'outline'} leftIcon={<svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M14.8438 7.41833L13.1974 5.44673L13.4268 2.83684L10.9911 2.25529L9.71591 0L7.42188 1.03545L5.12784 0L3.85263 2.25529L1.4169 2.82975L1.64631 5.43964L0 7.41833L1.64631 9.38993L1.4169 12.0069L3.85263 12.5885L5.12784 14.8438L7.42188 13.8012L9.71591 14.8367L10.9911 12.5814L13.4268 11.9998L13.1974 9.38993L14.8438 7.41833Z" fill="#826DF9"/>
</svg>} bgColor={'#826DF91A'} borderColor={'#826DF9'} color={'#604FBC'} height={'32px'} width={'81px'} fontFamily={'iransans'} fontSize={'10px'} 
      fontWeight={'600'}>ناظر</Button>
      <Avatar src="/avatar.png"/>
      <Text fontFamily={'iransans'} fontSize={'16px'} fontWeight={'700'}>محمد قاسمی</Text>
      <Text fontFamily={'iransans'} fontSize={'13px'} color={'#00000066'}>@mhmd_qasemi</Text>
      </HStack>
      <IconButton icon={<IoEllipsisVerticalSharp/>} color={'#00000066'}/>
   </Box>
   
 </Box>
              </GridItem>
              </GridItem>
              
          </Box>
          </GridItem>
        </GridItem>
      </Grid>
    </Box >
    // </MainLayout>
  );
};

export default Index;
