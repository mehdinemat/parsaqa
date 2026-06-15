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
  VStack
} from "@chakra-ui/react";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { IoAdd, IoResize, IoSettingsSharp } from "react-icons/io5";
import useSWR from "swr";
import RightSidebar from "../rightSidebar";
import DoughnutChart from "@/components/charts/DoughnutChart";
import StackedBarChart from "@/components/charts/StackedBarChart";



const Index = () => {
  const { t } = useTranslation();

  // const { data: dataQuestion, isLoading: isLoadingQuestion } = useSWR(`admin/question?lang=fa`)
  // const { data: dataAnswer, isLoading: isLoadingAnswer } = useSWR(`admin/question/answer?lang=fa`)
  // const { data: dataClient, isLoading: isLoadingClient } = useSWR(`admin/client`)

  const [type, setType] = useState(false)

  const handleResizeQuestions = () => {
    setType(!type)
  }

  return (
    // <MainLayout>
    <Box
      w="100%"
      alignItems={"center"}
      justifyContent={"center"}
      // maxW="container.xl"
      mx="24px"
      // p={{ base: "20px", md: "60px" }}
      my={"24px"}
    // mt={{ base: "40px", md: "60px" }}
    >
      <Grid
        templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(6, 1fr)" }}
        gap={'5px'}
        w={"100%"}
      >
        <GridItem colSpan={1} display={{ base: "none", md: "flex" }}>
          <RightSidebar />
        </GridItem>
        
        <GridItem as={Grid} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(5, 1fr)" }} colSpan={5} pl={"50px"} mr={"8px"} gap={'15px'} w={'100%'}>
          <GridItem as={Grid} alignItems={'start'} justifyContent={'start'} colSpan={5} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(5, 1fr)" }} >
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
                <Text fontSize={'22px'}fontWeight={'700'}>15,128</Text>
            <Text fontSize={'14px'} fontWeight={'700'}>پرسش</Text>
              </HStack>
              <Divider orientation="vertical" h={'50px'} />
               <HStack px={'20px'}>
                <Text fontSize={'22px'}fontWeight={'700'}>15,128</Text>
            <Text fontSize={'14px'} fontWeight={'700'}>پاسخ</Text>
              </HStack>
              <Divider orientation="vertical" h={'50px'} />
               <HStack px={'20px'}>
                <Text fontSize={'22px'}fontWeight={'700'}>15,128</Text>
            <Text fontSize={'14px'} fontWeight={'700'}>دیدگاه</Text>
              </HStack>
              <Divider orientation="vertical" h={'50px'} />
               <HStack px={'20px'}>
                <Box as={HStack} p={'5px'} bgColor={'#29CCCC2B'} color={'#16A6A6'} borderRadius={'6px'}fontFamily={'iransans'} gap={'2px'}>
                  <Text fontSize={'13px'} fontWeight={'700'}>254</Text>
                  <Text fontSize={'8px'}fontWeight={'700'}>آنلاین</Text>
                </Box>
                <Text fontSize={'22px'}fontWeight={'700'}>15,128</Text>
            <Text fontSize={'14px'} fontWeight={'700'}>کاربر</Text>
              </HStack>
            </HStack>
          <Box>

</Box>
        </GridItem>
          <GridItem w={'100%'} as={Grid} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(1, 1fr)" }}  gap={'15px'} colSpan={2} maxH={'calc( 100vh - 55px )'}>
          <Box
            w={"100%"}
            height={"calc( 100% - 0px )"}
            bgColor={"#F3F3F3"}
            borderRadius={"15px"}
            padding={'15px'}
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
              <Text fontWeight={'900'} fontSize={'22px'}  fontFamily={'iransans'}>نمودار تعامل و نظر کاربران</Text>
              <Box  w={'100%'}
              // height={'200px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'}
              >
              <DoughnutChart/>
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
            padding={'15px'}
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
            <Text fontWeight={'900'} fontSize={'22px'}  fontFamily={'iransans'}>نمودار نظرسنجی چت‌بات</Text>
            <Box  w={'100%'}
              // height={'200px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'}
              >
              <DoughnutChart/>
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
            padding={'15px'}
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
            <Text fontWeight={'900'} fontSize={'22px'}  fontFamily={'iransans'}>نمودار نتایج جستجو</Text>
             <Box  w={'100%'}
              // height={'200px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'}
              >
              <DoughnutChart/>
            </Box>
            </VStack>
              <Box w={'100%'}>
              
            </Box>
          </Box>
          </GridItem>
          <GridItem colSpan={3}>
          <Box          
      as={Grid} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(1, 1fr)" }} templateRows={{ base: "repeat(1, 1fr)", md: "repeat(3, 1fr)" }} h={'calc( 100vh - 50px )'}
          gap={'15px'}>
              <GridItem colSpan={1} rowSpan={2} as={Box} bgColor={'#F3F3F3'} height={'100%'} w={'100%'} borderRadius={'12px'}  boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      " p={'22px'}>
                 <Text fontWeight={'900'} fontSize={'22px'}  fontFamily={'iransans'}>نمودار کاربران</Text>
                 <Box>
                  <StackedBarChart/>
                 </Box>
              </GridItem>
              <GridItem colSpan={1} rowSpan={1} as={Grid} height={'100%'} w={'100%'}   templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(11, 1fr)" }} gap={'15px'}>
              <GridItem colSpan={4} bgColor={'#F3F3F3'} height={'100%'} w={'100%'}  borderRadius={'12px'} boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      " p={'22px'}fontSize={'16px'} fontWeight={'900'}>
          <Text>بیشترین کلمات جستجو شده</Text>
          <Box width={'100%'} bgColor={'white'} p={'10px'} mt={'20px'} borderRadius={'10px'}>
    <Text fontSize={'13px'} fontWeight={'700'}>توحید</Text>
    <Divider my={'10px'}/>
    <Text fontSize={'13px'} fontWeight={'700'}>خداشناسی</Text>
    <Divider my={'10px'}/>
    <Text fontSize={'13px'} fontWeight={'700'}>فقه سیاسی</Text>
    <Divider/>
          </Box>
              </GridItem>
              <GridItem colSpan={7} bgColor={'#F3F3F3'} height={'100%'} w={'100%'}  borderRadius={'12px'} boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      " p={'22px'} fontSize={'16px'} fontWeight={'900'}>
 <Text>ادمین‌ها</Text>
 <Box as={HStack} bgColor={'white'} height={'60px'} borderRadius={'10px'} px={'10px'} justifyContent={'space-between'} mt={'20px'}>
    <HStack gap={'12px'}>
      <Button variant={'outline'} bgColor={'#826DF91A'} borderColor={'#826DF9'} color={'#604FBC'} height={'32px'} width={'81px'} fontFamily={'iransans'} fontSize={'10px'} 
    fontWeight={'600'}>ناظر</Button>
    <Avatar />
    <Text fontFamily={'iransans'} fontSize={'16px'} fontWeight={'700'}>محمد قاسمی</Text>
    <Text fontFamily={'iransans'} fontSize={'13px'} color={'#00000066'}>@mhmd_qasemi</Text>
    </HStack>
    <IconButton icon={<IoAdd/>} color={'black'}/>
 </Box>
  <Box as={HStack} bgColor={'white'} height={'60px'} borderRadius={'10px'} px={'10px'} justifyContent={'space-between'} mt={'20px'}>
    <HStack gap={'12px'}>
      <Button variant={'outline'} bgColor={'#826DF91A'} borderColor={'#826DF9'} color={'#604FBC'} height={'32px'} width={'81px'} fontFamily={'iransans'} fontSize={'10px'} 
    fontWeight={'600'}>ناظر</Button>
    <Avatar />
    <Text fontFamily={'iransans'} fontSize={'16px'} fontWeight={'700'}>محمد قاسمی</Text>
    <Text fontFamily={'iransans'} fontSize={'13px'} color={'#00000066'}>@mhmd_qasemi</Text>
    </HStack>
    <IconButton icon={<IoAdd/>} color={'black'}/>
 </Box>
  <Box as={HStack} bgColor={'white'} height={'60px'} borderRadius={'10px'} px={'10px'} justifyContent={'space-between'} mt={'20px'}>
    <HStack gap={'12px'}>
      <Button variant={'outline'} bgColor={'#826DF91A'} borderColor={'#826DF9'} color={'#604FBC'} height={'32px'} width={'81px'} fontFamily={'iransans'} fontSize={'10px'} 
    fontWeight={'600'}>ناظر</Button>
    <Avatar />
    <Text fontFamily={'iransans'} fontSize={'16px'} fontWeight={'700'}>محمد قاسمی</Text>
    <Text fontFamily={'iransans'} fontSize={'13px'} color={'#00000066'}>@mhmd_qasemi</Text>
    </HStack>
    <IconButton icon={<IoAdd/>} color={'black'}/>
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
