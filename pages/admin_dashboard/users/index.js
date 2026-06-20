import Header from "@/components/admin_dashboard/header";
import UserCard from "@/components/admin_dashboard/users/userCard";
import UserInfoCard from "@/components/admin_dashboard/users/userInfoCard";
import {
  Avatar,
  Box,
  Button,
  Divider,
  Grid,
  GridItem,
  HStack,
  Icon,
  IconButton,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalOverlay,
  Select,
  Stack,
  Text,
  useDisclosure,
  VStack
} from "@chakra-ui/react";
import { useTranslation } from "react-i18next";
import { IoAppsSharp, IoMenu, IoTabletLandscape } from "react-icons/io5";
import RightSidebar from "../rightSidebar";
import { IoIosList } from "react-icons/io";
import DoughnutChart from "@/components/charts/DoughnutChart";

const Index = () => {
  const { t } = useTranslation();
  const { isOpen, onOpen, onClose } = useDisclosure();

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} size="md">
        <ModalOverlay />
        <ModalContent borderRadius={'20px'}>
          <ModalCloseButton />
          <ModalBody p={'0px'}>
            <UserInfoCard />
          </ModalBody>
        </ModalContent>
      </Modal>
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
                  <GridItem as={Grid} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(4, 1fr)" }}  gap={'15px'} colSpan={5} pl={"50px"} mr={"8px"} pt={'20px'} overflowY="auto" maxH="calc( 100vh - 30px )" alignSelf="start">
                      <GridItem as={Grid} alignItems={'start'} justifyContent={'start'} colSpan={5} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(5, 1fr)" }} maxH="calc( 100vh - 30px )">
                                <Grid as={GridItem} colSpan={5} color={'#3646B3'} alignItems={'start'} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(7, 1fr)" }}>
                                 <VStack as={GridItem} colSpan={2}alignItems={'start'}>
                                   <Text>12:20 ب.ظ</Text>
                                <Text>1404/05/05</Text>
                                 </VStack>
                                 <GridItem colSpan={3}></GridItem>
                                 <GridItem as={HStack} colSpan={1} bgColor={'#F3F3F3'} height={'58px'} borderRadius={'14px'} w={'100%'} justifyContent={'space-between'} p={'10px'}>
                                    <Box cursor={'pointer'}   boxShadow="3.68px 3.68px 3.68px 0px #1619241A, -3.68px -1.84px 3.68px 0px #FFFFFF"
                                     w={'97px'} as={Stack} alignItems={'center'} bgColor={'#D2D7FF'} h={'100%'} justifyContent={'center'} borderRadius={'10px'}><Text fontSize={'15px'} fontFamily={'iransans'} color={'#3646B3'}  fontWeight={'800'}>سالانه</Text></Box>
                                    <Box cursor={'pointer'}  w={'97px'} as={Stack} alignItems={'center'} h={'100%'} justifyContent={'center'} borderRadius={'10px'}><Text fontSize={'15px'} fontFamily={'iransans'} color={'#161A25'} opacity={'.6'}>ماهانه</Text></Box>
                                    <Box cursor={'pointer'}  w={'97px'} as={Stack} alignItems={'center'} h={'100%'} justifyContent={'center'} borderRadius={'10px'}><Text fontSize={'15px'} fontFamily={'iransans'} color={'#161A25'} opacity={'.6'}>هفتگی</Text></Box>
                                    <Box  cursor={'pointer'} w={'97px'} as={Stack} alignItems={'center'} h={'100%'} justifyContent={'center'} borderRadius={'10px'}><Text fontSize={'15px'} fontFamily={'iransans'} color={'#161A25'} opacity={'.6'}>روزانه</Text></Box>
                                 </GridItem>
                                  <GridItem colSpan={1} as={HStack} alignItems={'center'} justifyContent={'end'} h={'100%'}>
                                   <Box as={HStack} fontFamily={'iransans'} bgColor={'#29CCCC2B'} w={'48px'} height={'20px'} borderRadius={'5px'} alignItems={'center'} justifyContent={'center'} gap={'2px'}>
                                    <Text fontSize={'10px'} fontWeight={'700'} color={'#16A6A6'}>254</Text>
                                       <Text fontSize={'5px'} fontWeight={'700'} color={'#16A6A6'}>آنلاین</Text>
                                   </Box>
                                   <HStack fontFamily={'iransans'} gap={'2px'}>
                                    <Text color={'#3646B3'} fontWeight={'700'} fontSize={'15px'}>3,159</Text>
                                    <Text color={'#3646B3'} fontWeight={'700'} fontSize={'9px'}>کاربر</Text>
                                   </HStack>
                                  </GridItem>
                                </Grid>
                            </GridItem>
                    <GridItem colSpan={1}>

                        <Box as={Stack} borderRadius={'10px'} p={'15px'} alignItems={'start'} bgColor={'#F3F3F3'} h={'100vh'} w={'100%'} boxShadow={'0px 0.69px 0.69px 0px #0000000D, 0px 2.07px 2.07px 0px #0000000A, 0px 4.14px 2.07px 0px #00000008'} position="relative">
                          <Text
                            top="13.99px"
                            left="121.16px"
                            fontFamily="iransans"
                            fontWeight={900}
                            fontSize="14.99px"
                            lineHeight="19.43px"
                            letterSpacing="0px"
                            textAlign="right"
                            color="#1E1B39"
                            w="118px"
                            h="20px"
                          >
                            نمودار سطح کاربران
                          </Text>
                          <VStack spacing={0}>
                           <DoughnutChart col={false} heightBox={'fit-content'}/>
                          <DoughnutChart col={false} />
                          </VStack>
                        </Box>

                    </GridItem>

                       <VStack w={'100%'} as={GridItem} colSpan={3} alignItems={'start'}>
                         <HStack>
                            <Icon bgColor={'#3646B326'} borderRadius={'5px'} p={'4px'}  fontSize={'30px'} color={'#3646B3'} as={IoAppsSharp}/>
                            <Icon fontSize={'25px'} color={'#0000005E'} as={IoIosList}/>
                        </HStack>
                    <GridItem as={Grid} w={'100%'} templateColumns="repeat(4, 1fr)" gap="15px" colSpan={3}>
                       <Box as={HStack} w="100%" h="99.06px" px={'15px'} borderRadius="16.83px" bgColor="#F3F3F3" boxShadow={'0px 0.69px 0.69px 0px #0000000D, 0px 2.07px 2.07px 0px #0000000A, 0px 4.14px 2.07px 0px #00000008'} cursor="pointer" onClick={onOpen} >
                        <Avatar src='/avatar.png' h={'78px'} w={'78px'}/>
                        <VStack fontFamily="iransans" w={'100%'} alignItems={'start'}>
                           <Text  fontWeight={800} fontSize="15.94px" lineHeight="100%" letterSpacing="0px" textAlign="right" color="#000000">محمد محمدی</Text>
                           <Text fontWeight={400} fontSize={'11px'} >طلبه سطح شش</Text>
                           <HStack w={'100%'}>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >234 سوال</Text></Button>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >24 پاسخ</Text></Button>
                           </HStack>
                        </VStack>
                        </Box>
  <Box as={HStack} w="100%" h="99.06px" px={'15px'} borderRadius="16.83px" bgColor="#F3F3F3" boxShadow={'0px 0.69px 0.69px 0px #0000000D, 0px 2.07px 2.07px 0px #0000000A, 0px 4.14px 2.07px 0px #00000008'} cursor="pointer" onClick={onOpen} >
                        <Avatar src='/avatar.png' h={'78px'} w={'78px'}/>
                        <VStack fontFamily="iransans" w={'100%'} alignItems={'start'}>
                           <Text  fontWeight={800} fontSize="15.94px" lineHeight="100%" letterSpacing="0px" textAlign="right" color="#000000">محمد محمدی</Text>
                           <Text fontWeight={400} fontSize={'11px'} >طلبه سطح شش</Text>
                           <HStack w={'100%'}>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >234 سوال</Text></Button>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >24 پاسخ</Text></Button>
                           </HStack>
                        </VStack>
                        </Box>  <Box as={HStack} w="100%" h="99.06px" px={'15px'} borderRadius="16.83px" bgColor="#F3F3F3" boxShadow={'0px 0.69px 0.69px 0px #0000000D, 0px 2.07px 2.07px 0px #0000000A, 0px 4.14px 2.07px 0px #00000008'} cursor="pointer" onClick={onOpen} >
                        <Avatar src='/avatar.png' h={'78px'} w={'78px'}/>
                        <VStack fontFamily="iransans" w={'100%'} alignItems={'start'}>
                           <Text  fontWeight={800} fontSize="15.94px" lineHeight="100%" letterSpacing="0px" textAlign="right" color="#000000">محمد محمدی</Text>
                           <Text fontWeight={400} fontSize={'11px'} >طلبه سطح شش</Text>
                           <HStack w={'100%'}>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >234 سوال</Text></Button>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >24 پاسخ</Text></Button>
                           </HStack>
                        </VStack>
                        </Box>  <Box as={HStack} w="100%" h="99.06px" px={'15px'} borderRadius="16.83px" bgColor="#F3F3F3" boxShadow={'0px 0.69px 0.69px 0px #0000000D, 0px 2.07px 2.07px 0px #0000000A, 0px 4.14px 2.07px 0px #00000008'} cursor="pointer" onClick={onOpen} >
                        <Avatar src='/avatar.png' h={'78px'} w={'78px'}/>
                        <VStack fontFamily="iransans" w={'100%'} alignItems={'start'}>
                           <Text  fontWeight={800} fontSize="15.94px" lineHeight="100%" letterSpacing="0px" textAlign="right" color="#000000">محمد محمدی</Text>
                           <Text fontWeight={400} fontSize={'11px'} >طلبه سطح شش</Text>
                           <HStack w={'100%'}>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >234 سوال</Text></Button>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >24 پاسخ</Text></Button>
                           </HStack>
                        </VStack>
                        </Box>  <Box as={HStack} w="100%" h="99.06px" px={'15px'} borderRadius="16.83px" bgColor="#F3F3F3" boxShadow={'0px 0.69px 0.69px 0px #0000000D, 0px 2.07px 2.07px 0px #0000000A, 0px 4.14px 2.07px 0px #00000008'} cursor="pointer" onClick={onOpen} >
                        <Avatar src='/avatar.png' h={'78px'} w={'78px'}/>
                        <VStack fontFamily="iransans" w={'100%'} alignItems={'start'}>
                           <Text  fontWeight={800} fontSize="15.94px" lineHeight="100%" letterSpacing="0px" textAlign="right" color="#000000">محمد محمدی</Text>
                           <Text fontWeight={400} fontSize={'11px'} >طلبه سطح شش</Text>
                           <HStack w={'100%'}>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >234 سوال</Text></Button>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >24 پاسخ</Text></Button>
                           </HStack>
                        </VStack>
                        </Box>  <Box as={HStack} w="100%" h="99.06px" px={'15px'} borderRadius="16.83px" bgColor="#F3F3F3" boxShadow={'0px 0.69px 0.69px 0px #0000000D, 0px 2.07px 2.07px 0px #0000000A, 0px 4.14px 2.07px 0px #00000008'} cursor="pointer" onClick={onOpen} >
                        <Avatar src='/avatar.png' h={'78px'} w={'78px'}/>
                        <VStack fontFamily="iransans" w={'100%'} alignItems={'start'}>
                           <Text  fontWeight={800} fontSize="15.94px" lineHeight="100%" letterSpacing="0px" textAlign="right" color="#000000">محمد محمدی</Text>
                           <Text fontWeight={400} fontSize={'11px'} >طلبه سطح شش</Text>
                           <HStack w={'100%'}>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >234 سوال</Text></Button>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >24 پاسخ</Text></Button>
                           </HStack>
                        </VStack>
                        </Box>  <Box as={HStack} w="100%" h="99.06px" px={'15px'} borderRadius="16.83px" bgColor="#F3F3F3" boxShadow={'0px 0.69px 0.69px 0px #0000000D, 0px 2.07px 2.07px 0px #0000000A, 0px 4.14px 2.07px 0px #00000008'} cursor="pointer" onClick={onOpen} >
                        <Avatar src='/avatar.png' h={'78px'} w={'78px'}/>
                        <VStack fontFamily="iransans" w={'100%'} alignItems={'start'}>
                           <Text  fontWeight={800} fontSize="15.94px" lineHeight="100%" letterSpacing="0px" textAlign="right" color="#000000">محمد محمدی</Text>
                           <Text fontWeight={400} fontSize={'11px'} >طلبه سطح شش</Text>
                           <HStack w={'100%'}>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >234 سوال</Text></Button>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >24 پاسخ</Text></Button>
                           </HStack>
                        </VStack>
                        </Box>  <Box as={HStack} w="100%" h="99.06px" px={'15px'} borderRadius="16.83px" bgColor="#F3F3F3" boxShadow={'0px 0.69px 0.69px 0px #0000000D, 0px 2.07px 2.07px 0px #0000000A, 0px 4.14px 2.07px 0px #00000008'} cursor="pointer" onClick={onOpen} >
                        <Avatar src='/avatar.png' h={'78px'} w={'78px'}/>
                        <VStack fontFamily="iransans" w={'100%'} alignItems={'start'}>
                           <Text  fontWeight={800} fontSize="15.94px" lineHeight="100%" letterSpacing="0px" textAlign="right" color="#000000">محمد محمدی</Text>
                           <Text fontWeight={400} fontSize={'11px'} >طلبه سطح شش</Text>
                           <HStack w={'100%'}>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >234 سوال</Text></Button>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >24 پاسخ</Text></Button>
                           </HStack>
                        </VStack>
                        </Box>  <Box as={HStack} w="100%" h="99.06px" px={'15px'} borderRadius="16.83px" bgColor="#F3F3F3" boxShadow={'0px 0.69px 0.69px 0px #0000000D, 0px 2.07px 2.07px 0px #0000000A, 0px 4.14px 2.07px 0px #00000008'} cursor="pointer" onClick={onOpen} >
                        <Avatar src='/avatar.png' h={'78px'} w={'78px'}/>
                        <VStack fontFamily="iransans" w={'100%'} alignItems={'start'}>
                           <Text  fontWeight={800} fontSize="15.94px" lineHeight="100%" letterSpacing="0px" textAlign="right" color="#000000">محمد محمدی</Text>
                           <Text fontWeight={400} fontSize={'11px'} >طلبه سطح شش</Text>
                           <HStack w={'100%'}>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >234 سوال</Text></Button>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >24 پاسخ</Text></Button>
                           </HStack>
                        </VStack>
                        </Box>  <Box as={HStack} w="100%" h="99.06px" px={'15px'} borderRadius="16.83px" bgColor="#F3F3F3" boxShadow={'0px 0.69px 0.69px 0px #0000000D, 0px 2.07px 2.07px 0px #0000000A, 0px 4.14px 2.07px 0px #00000008'} cursor="pointer" onClick={onOpen} >
                        <Avatar src='/avatar.png' h={'78px'} w={'78px'}/>
                        <VStack fontFamily="iransans" w={'100%'} alignItems={'start'}>
                           <Text  fontWeight={800} fontSize="15.94px" lineHeight="100%" letterSpacing="0px" textAlign="right" color="#000000">محمد محمدی</Text>
                           <Text fontWeight={400} fontSize={'11px'} >طلبه سطح شش</Text>
                           <HStack w={'100%'}>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >234 سوال</Text></Button>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >24 پاسخ</Text></Button>
                           </HStack>
                        </VStack>
                        </Box>
                    </GridItem>
                       </VStack>

                  </GridItem>
      </Grid>
    </Box >
    </>
  );
};

export default Index;
