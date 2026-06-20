import Header from "@/components/admin_dashboard/header";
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
  VStack
} from "@chakra-ui/react";
import { useTranslation } from "react-i18next";
import { GoPencil } from "react-icons/go";
import { IoAdd, IoArrowBack, IoCheckmarkOutline, IoClose, IoCloseSharp, IoPencil, IoTrash } from "react-icons/io5";
import useSWR from "swr";
import RightSidebar from "../rightSidebar";
import DoughnutChart from "@/components/charts/DoughnutChart";
import StackedBarChart from "@/components/charts/StackedBarChart";
import { FaCheck } from "react-icons/fa";

const Index = () => {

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
        <GridItem colSpan={1} display={{ base: "none", md: "flex" }} position="sticky" top="20px" alignSelf="start">
          <RightSidebar />
        </GridItem>
       
        <GridItem as={VStack}  gap={'10px'} colSpan={5} pl={"50px"} mr={"8px"} height={'100vh'} overflowY={'auto'}>
              <GridItem as={HStack} w={'100%'} justifyContent={'space-between'} colSpan={5} color={'#3646B3'} alignItems={'start'} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(4, 1fr)" }}>
             <VStack as={GridItem} colSpan={1}alignItems={'start'}>
               <Text>12:20 ب.ظ</Text>
            <Text>1404/05/05</Text>
             </VStack>
             <HStack  colSpan={3} bgColor={'#F3F3F3'} height={'58px'} borderRadius={'14px'} w={'412px'} justifyContent={'space-between'} p={'10px'}>
                <Box cursor={'pointer'}   boxShadow="3.68px 3.68px 3.68px 0px #1619241A, -3.68px -1.84px 3.68px 0px #FFFFFF"
                 w={'97px'} as={Stack} alignItems={'center'} bgColor={'#D2D7FF'} h={'100%'} justifyContent={'center'} borderRadius={'10px'}><Text fontSize={'15px'} fontFamily={'iransans'} color={'#3646B3'}  fontWeight={'800'}>همه</Text></Box>
                <Box cursor={'pointer'}  w={'97px'} as={Stack} alignItems={'center'} h={'100%'} justifyContent={'center'} borderRadius={'10px'}><Text whiteSpace={'nowrap'} fontSize={'15px'} fontFamily={'iransans'} color={'#161A25'} opacity={'.6'} fontWeight={'700'}>گزارشات فنی</Text></Box>
                <Box cursor={'pointer'}  w={'97px'} as={Stack} alignItems={'center'} h={'100%'} justifyContent={'center'} borderRadius={'10px'}><Text whiteSpace={'nowrap'} fontSize={'15px'} fontFamily={'iransans'} color={'#161A25'} opacity={'.6'} fontWeight={'700'}>گزارشات محتوایی</Text></Box>
             </HStack>
            </GridItem>
            <Box as={VStack} gap={'30px'} height={'calc( 100vh - 90px )'} overflowY={'auto'}>
              <Box bgColor={'#F3F3F3'} height={'276px'} w={'100%'} borderRadius={'20px'}   boxShadow="
    0px 2.92px 5.85px 0px #0000000D,
    0px 10.72px 10.72px 0px #0000000A,
    0px 24.37px 14.62px 0px #00000008,
    0px 42.89px 17.55px 0px #00000003,
    0px 67.26px 18.52px 0px #00000000
  " as={VStack} alignItems={'start'} p={'22px'} justifyContent={'space-between'}>    
            <HStack w={'100%'} justifyContent={'space-between'}>
               <HStack>
                 <HStack bgColor={'#CEFFFF'} borderRadius={'26px'} p={'5px'}>
                    <Avatar w={'30px'} h={'30px'} src="/avatar.png"/>
                <Box><Text fontWeight={'700'} fontFamily={'iransans'} fontSize={'16px'}>محمد محمدی</Text></Box>
                </HStack>
                <Text color={'#3646B3'} fontSize={'20px'} fontWeight={'800'}>گزارش محتوایی</Text>
               </HStack>
                <Text color={'#243D84'} fontWeight={'400'} fontSize={'14px'} opacity={'.5'}>13:25 - 1405/02/05</Text>
            </HStack>
            <Text color={'#333333'} fontSize={'14px'} fontWeight={'400'} fontFamily={'iransans'} lineHeight={'197%'}>اشاره به این که احدى از مسلمانان آنجا به دفاع این زن مسلمان و زن غیر مسلمانى که در پناه اسلام بوده برنخاسته است! گویى خاک مرگ بر سر همه آنها پاشیده بوده اند که چنین ننگ آشکارى را براى خود پذیرفته اند، هم اموالشان به یغما رفته و هم نوامیسشان مورد تعرّض قرار گرفته و هم پناهندگانشان مورد ظلم و ستم واقع شده اند.
حضرت سپس مى افزاید: (آنها بعد از این همه جنایات، با غنائم فراوانى به شهر و دیار خود بازگشته اند بى آن که حتّى یک نفر از آنان آسیب ببیند یا قطره خونى از آنها ریخته شود) ؛«ثُمَّ انْصَرَفُوا وَافِرینَ مَانَالَ رَجُلا مِنْهُمْ کَلْمٌ(8) وَلاَ أُرِیقَ لَهُمْ دَم»ٌ.
و در نتیجه گیرى نهایى این جمله کوبنده را بیان مى فرماید که (اگر به خاطر این حادثه [بسیار دردناک] مسلمانى از شدت تأسف و اندوه بمیرد ملامتى بر او نیست، بلکه به نظر من سزاوار است) ؛«فَلَوْ أَنَّ امْرَأً مُسْلِماً مَاتَ مِن بَعْدِ هَذا أَسَفاً مَا کَانَ بِهِ مَلُوماً، بَلْ کَانَ بِهِ عِنْدِی جَدِیراً».</Text>
                    <HStack >
                        <Button  leftIcon={<FaCheck/>} bgColor={'#3646B3'} color={'white'} fontSize={'14px'} width={'129px'} height={'39px'} borderRadius={'10px'}>بررسی شد</Button>
                        <Button leftIcon={<IoCloseSharp/>} bgColor={'#3646B31A'} color={'#3646B3'} fontSize={'14px'} width={'129px'} height={'39px'} borderRadius={'10px'}>حذف</Button>
                    </HStack>
            </Box>
             <Box bgColor={'#F3F3F3'} height={'276px'} w={'100%'} borderRadius={'20px'}   boxShadow="
    0px 2.92px 5.85px 0px #0000000D,
    0px 10.72px 10.72px 0px #0000000A,
    0px 24.37px 14.62px 0px #00000008,
    0px 42.89px 17.55px 0px #00000003,
    0px 67.26px 18.52px 0px #00000000
  " as={VStack} alignItems={'start'} p={'22px'} justifyContent={'space-between'}>    
            <HStack w={'100%'} justifyContent={'space-between'}>
               <HStack>
                 <HStack bgColor={'#CEFFFF'} borderRadius={'26px'} p={'5px'}>
                    <Avatar w={'30px'} h={'30px'} src="/avatar.png"/>
                <Box><Text fontWeight={'700'} fontFamily={'iransans'} fontSize={'16px'}>محمد محمدی</Text></Box>
                </HStack>
                <Text color={'#3646B3'} fontSize={'20px'} fontWeight={'800'}>گزارش محتوایی</Text>
               </HStack>
                <Text color={'#243D84'} fontWeight={'400'} fontSize={'14px'} opacity={'.5'}>13:25 - 1405/02/05</Text>
            </HStack>
            <Text color={'#333333'} fontSize={'14px'} fontWeight={'400'} fontFamily={'iransans'} lineHeight={'197%'}>اشاره به این که احدى از مسلمانان آنجا به دفاع این زن مسلمان و زن غیر مسلمانى که در پناه اسلام بوده برنخاسته است! گویى خاک مرگ بر سر همه آنها پاشیده بوده اند که چنین ننگ آشکارى را براى خود پذیرفته اند، هم اموالشان به یغما رفته و هم نوامیسشان مورد تعرّض قرار گرفته و هم پناهندگانشان مورد ظلم و ستم واقع شده اند.
حضرت سپس مى افزاید: (آنها بعد از این همه جنایات، با غنائم فراوانى به شهر و دیار خود بازگشته اند بى آن که حتّى یک نفر از آنان آسیب ببیند یا قطره خونى از آنها ریخته شود) ؛«ثُمَّ انْصَرَفُوا وَافِرینَ مَانَالَ رَجُلا مِنْهُمْ کَلْمٌ(8) وَلاَ أُرِیقَ لَهُمْ دَم»ٌ.
و در نتیجه گیرى نهایى این جمله کوبنده را بیان مى فرماید که (اگر به خاطر این حادثه [بسیار دردناک] مسلمانى از شدت تأسف و اندوه بمیرد ملامتى بر او نیست، بلکه به نظر من سزاوار است) ؛«فَلَوْ أَنَّ امْرَأً مُسْلِماً مَاتَ مِن بَعْدِ هَذا أَسَفاً مَا کَانَ بِهِ مَلُوماً، بَلْ کَانَ بِهِ عِنْدِی جَدِیراً».</Text>
                    <HStack >
                        <Button leftIcon={<FaCheck/>} bgColor={'#3646B3'} color={'white'} fontSize={'10px'} width={'86px'} height={'26px'}>بررسی شد</Button>
                        <Button leftIcon={<IoCloseSharp/>} bgColor={'#3646B31A'} color={'#3646B3'} fontSize={'10px'} width={'86px'} height={'26px'}>حذف</Button>
                    </HStack>
            </Box>
             <Box bgColor={'#F3F3F3'} height={'276px'} w={'100%'} borderRadius={'20px'}   boxShadow="
    0px 2.92px 5.85px 0px #0000000D,
    0px 10.72px 10.72px 0px #0000000A,
    0px 24.37px 14.62px 0px #00000008,
    0px 42.89px 17.55px 0px #00000003,
    0px 67.26px 18.52px 0px #00000000
  " as={VStack} alignItems={'start'} p={'22px'} justifyContent={'space-between'}>    
            <HStack w={'100%'} justifyContent={'space-between'}>
               <HStack>
                 <HStack bgColor={'#CEFFFF'} borderRadius={'26px'} p={'5px'}>
                    <Avatar w={'30px'} h={'30px'}/>
                <Box><Text fontWeight={'700'} fontFamily={'iransans'} fontSize={'16px'}>محمد محمدی</Text></Box>
                </HStack>
                <Text color={'#3646B3'} fontSize={'20px'} fontWeight={'800'}>گزارش محتوایی</Text>
               </HStack>
                <Text color={'#243D84'} fontWeight={'400'} fontSize={'14px'} opacity={'.5'}>13:25 - 1405/02/05</Text>
            </HStack>
            <Text color={'#333333'} fontSize={'14px'} fontWeight={'400'} fontFamily={'iransans'} lineHeight={'197%'}>اشاره به این که احدى از مسلمانان آنجا به دفاع این زن مسلمان و زن غیر مسلمانى که در پناه اسلام بوده برنخاسته است! گویى خاک مرگ بر سر همه آنها پاشیده بوده اند که چنین ننگ آشکارى را براى خود پذیرفته اند، هم اموالشان به یغما رفته و هم نوامیسشان مورد تعرّض قرار گرفته و هم پناهندگانشان مورد ظلم و ستم واقع شده اند.
حضرت سپس مى افزاید: (آنها بعد از این همه جنایات، با غنائم فراوانى به شهر و دیار خود بازگشته اند بى آن که حتّى یک نفر از آنان آسیب ببیند یا قطره خونى از آنها ریخته شود) ؛«ثُمَّ انْصَرَفُوا وَافِرینَ مَانَالَ رَجُلا مِنْهُمْ کَلْمٌ(8) وَلاَ أُرِیقَ لَهُمْ دَم»ٌ.
و در نتیجه گیرى نهایى این جمله کوبنده را بیان مى فرماید که (اگر به خاطر این حادثه [بسیار دردناک] مسلمانى از شدت تأسف و اندوه بمیرد ملامتى بر او نیست، بلکه به نظر من سزاوار است) ؛«فَلَوْ أَنَّ امْرَأً مُسْلِماً مَاتَ مِن بَعْدِ هَذا أَسَفاً مَا کَانَ بِهِ مَلُوماً، بَلْ کَانَ بِهِ عِنْدِی جَدِیراً».</Text>
                    <HStack >
                        <Button leftIcon={<FaCheck/>} bgColor={'#3646B3'} color={'white'} fontSize={'10px'} width={'86px'} height={'26px'}>بررسی شد</Button>
                        <Button leftIcon={<IoCloseSharp/>} bgColor={'#3646B31A'} color={'#3646B3'} fontSize={'10px'} width={'86px'} height={'26px'}>حذف</Button>
                    </HStack>
            </Box>
            
            </Box>
        </GridItem>
      </Grid>
    </Box >
    // </MainLayout>
  );
};

export default Index;
