import AdminListCard from "@/components/admin_dashboard/dashboard/adminListCard";
import AnswerCard from "@/components/admin_dashboard/dashboard/answerCard";
import QuestionCard from "@/components/admin_dashboard/dashboard/questionCard";
import UncheckedQuestionsCard from "@/components/admin_dashboard/dashboard/uncheckedQuestionsCard";
import Header from "@/components/admin_dashboard/header";
import {
  Avatar,
  Box,
  Button,
  Grid,
  GridItem,
  HStack,
  IconButton,
  Select,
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
        <GridItem as={Grid} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(5, 1fr)" }} colSpan={5} pl={"50px"} mr={"8px"} gap={'15px'}>
          <GridItem as={Grid} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(1, 1fr)" }}  gap={'15px'} colSpan={2} maxH={'calc( 100vh - 55px )'}>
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
      as={HStack}
      alignItems={'start'}
      
          >
            <VStack w={'100%'} alignItems={'start'}>  
              <Text fontWeight={'900'} fontSize={'22px'}  fontFamily={'iransans'}>نمودار تعامل و نظر کاربران</Text>
              <Box height={'200px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'}>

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
        as={HStack}
      alignItems={'start'}
      
          >
            <VStack w={'100%'} alignItems={'start'}>  
            <Text fontWeight={'900'} fontSize={'22px'}  fontFamily={'iransans'}>نمودار نظرسنجی چت‌بات</Text>
           <Box height={'200px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'}>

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
        as={HStack}
      alignItems={'start'}
      
          >
            <VStack w={'100%'} alignItems={'start'}>  
            <Text fontWeight={'900'} fontSize={'22px'}  fontFamily={'iransans'}>نمودار نتایج جستجو</Text>
           <Box height={'200px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'}>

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
