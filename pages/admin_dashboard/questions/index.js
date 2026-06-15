import Header from "@/components/admin_dashboard/header";
import QuestionCard from "@/components/admin_dashboard/questions/QuestionCard";
import {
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
  VStack
} from "@chakra-ui/react";
import { useTranslation } from "react-i18next";
import { GoPencil } from "react-icons/go";
import { IoArrowBack, IoClose, IoPencil, IoTrash } from "react-icons/io5";
import useSWR from "swr";
import RightSidebar from "../rightSidebar";
import DoughnutChart from "@/components/charts/DoughnutChart";
import StackedBarChart from "@/components/charts/StackedBarChart";

const Index = () => {

  const { data: dataQuestions, isLoading: isLoadingQuestions } = useSWR(`admin/question?lang=fa`)

  const { t } = useTranslation();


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
        w={"100%"}
         gap={'5px'}
      >
        <GridItem colSpan={1} display={{ base: "none", md: "flex" }}>
          <RightSidebar />
        </GridItem>
        <GridItem as={Grid} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(6, 1fr)" }}  gap={'15px'} colSpan={5} pl={"50px"} mr={"8px"}>
           <GridItem as={Grid} alignItems={'start'} justifyContent={'start'} colSpan={6} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(6, 1fr)" }} >
                      <Grid as={GridItem} colSpan={3} color={'#3646B3'} alignItems={'start'} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(4, 1fr)" }}>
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
          <GridItem colSpan={3}>
            <Box  bgColor={"#F3F3F3"}
            borderRadius={"15px"}
            padding={'15px'}
              boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      " h={'100%'}>
              <Text  fontWeight={'900'} fontSize={'22px'}  fontFamily={'iransans'}>نمودار دسته‌بندی ها</Text>
               <Box  w={'100%'}
                            // height={'200px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'}
                            >
                            <DoughnutChart/>
                          </Box>
            </Box>
          </GridItem>
          <GridItem colSpan={3}>
            <Box  bgColor={"#F3F3F3"}
            borderRadius={"15px"}
            padding={'15px'}
              boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      " h={'100%'}>
              <Text  fontWeight={'900'} fontSize={'22px'}  fontFamily={'iransans'}>نمودار کلید واژه ها</Text>
               <Box  w={'100%'}
              // height={'200px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'}
              >
              <StackedBarChart/>
            </Box>
            </Box>
          </GridItem>
          <GridItem colSpan={3}>
            <Box  bgColor={"#F3F3F3"}
            borderRadius={"15px"}
            padding={'15px'}
              boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      " h={'100%'}>
              <Text  fontWeight={'900'} fontSize={'22px'}  fontFamily={'iransans'}>نمودار  پرسش و پاسخ ها</Text>
               <Box  w={'100%'}
              // height={'200px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'}
              >
              <DoughnutChart/>
            </Box>
            </Box>
          </GridItem>
          <GridItem colSpan={3}>
            <Box  bgColor={"#F3F3F3"}
            borderRadius={"15px"}
            padding={'15px'}
              boxShadow="
        0px 1.02px 1.02px 0px #0000000D,
        0px 3.07px 3.07px 0px #0000000A,
        0px 6.14px 3.07px 0px #00000008,
        0px 10.24px 4.1px 0px #00000003,
        0px 16.38px 5.12px 0px #00000000
      " h={'100%'}>
              <Text  fontWeight={'900'} fontSize={'22px'}  fontFamily={'iransans'}>نمودار منابع</Text>
               <Box  w={'100%'}
              // height={'200px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'}
              >
             <StackedBarChart/>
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
