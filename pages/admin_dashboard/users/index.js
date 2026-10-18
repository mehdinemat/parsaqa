import Header from "@/components/admin_dashboard/header";
import UserCard from "@/components/admin_dashboard/users/userCard";
import UserInfoCard from "@/components/admin_dashboard/users/userInfoCard";
import {
  Avatar,
  Box,
  Button,
  Center,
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
  Spinner,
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
import axios from "axios";
import { baseUrlUser } from "@/components/lib/api";
import useSWR from "swr";
import { useEffect, useMemo, useState } from "react";

  const authFetcher = (url)=>{
    return axios.get(baseUrlUser + url)
  }

  const PAGE_SIZE = 30;
  const userUrl = (p) => `admin/client?size=${PAGE_SIZE}&page=${p}`;

const Index = () => {
  const { t } = useTranslation();

  const [refresh, setRefresh] = useState(0);
  const [page, setPage] = useState(1);
  const [pagesData, setPagesData] = useState({});

    const { data: dataAdminList, isLoading: isLoadingAdminList, isValidating } = useSWR([refresh, page], ([, p]) => authFetcher(userUrl(p)))

  useEffect(() => {
    if (dataAdminList?.data?.data?.users) {
      setPagesData((prev) => ({ ...prev, [page]: dataAdminList.data.data.users }));
    }
  }, [dataAdminList, page]);

  const users = useMemo(
    () => Object.keys(pagesData).map(Number).sort((a, b) => a - b).flatMap((p) => pagesData[p] || []),
    [pagesData]
  );

  const totalCount = dataAdminList?.data?.data?.total_count ?? 0;
  const hasMore = users.length < totalCount;

  const resetList = () => {
    setPagesData({});
    setPage(1);
    setRefresh((r) => r + 1);
  };

  const handleListScroll = (e) => {
    const el = e.currentTarget;
    if (!hasMore || isLoadingAdminList || isValidating) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 150) {
      setPage((p) => p + 1);
    }
  };

  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedUser, setSelectedUser] = useState(null);
  const [isBlocking, setIsBlocking] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdateUser = async (updates) => {
    if (!selectedUser) return;
    setIsUpdating(true);
    try {
      const res = await axios.patch(baseUrlUser + `admin/client/${selectedUser.id}`, updates);
      setSelectedUser((u) => (u ? { ...u, ...(res?.data?.data ?? updates) } : u));
      resetList();
    } catch (error) {
    } finally {
      setIsUpdating(false);
    }
  };

  const handleChangePassword = async (password) => {
    if (!selectedUser) return;
    setIsUpdating(true);
    try {
      await axios.patch(baseUrlUser + `admin/client/${selectedUser.id}/change-password`, {
        password,
        re_password: password
      });
      resetList();
    } catch (error) {
    } finally {
      setIsUpdating(false);
    }
  };

  const handleBlockUser = async () => {
    if (!selectedUser) return;
    setIsBlocking(true);
    try {
      await axios.delete(baseUrlUser + `admin/client/${selectedUser.id}`);
      onClose();
      resetList();
    } catch (error) {
    } finally {
      setIsBlocking(false);
    }
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} size="md">
        <ModalOverlay />
        <ModalContent borderRadius={'20px'}>
          <ModalCloseButton />
          <ModalBody p={'0px'}>
            <UserInfoCard user={selectedUser} onBlock={handleBlockUser} isBlocking={isBlocking} onUpdateUser={handleUpdateUser} onChangePassword={handleChangePassword} isUpdating={isUpdating} />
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
                  <GridItem as={Grid} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(4, 1fr)" }}  gap={'15px'} colSpan={5} pl={"50px"} mr={"8px"} pt={'20px'} overflowY="auto" maxH="calc( 100vh - 30px )" alignSelf="start" onScroll={handleListScroll}>
                      <GridItem as={Grid} alignItems={'start'} justifyContent={'start'} colSpan={5} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(5, 1fr)" }} maxH="calc( 100vh - 30px )">
                                <Grid as={GridItem} colSpan={5} color={'#3646B3'} alignItems={'start'} templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(7, 1fr)" }}>
                                 <VStack as={GridItem} colSpan={2}alignItems={'start'}>
                                   <Text>12:20 ب.ظ</Text>
                                <Text>1404/05/05</Text>
                                 </VStack>
                                 <GridItem colSpan={3}></GridItem>
                                 <GridItem as={HStack} colSpan={1} bgColor={'#F3F3F3'} height={'58px'} borderRadius={'14px'} w={'100%'} justifyContent={'space-between'} p={'10px'}>
                                    <Box cursor={'pointer'}   boxShadow="3.68px 3.68px 3.68px 0px #1619241A, -3.68px -1.84px 3.68px 0px #FFFFFF"
                                     w={'97px'} as={Stack} alignItems={'center'} bgColor={'#D2D7FF'} h={'100%'} justifyContent={'center'} borderRadius={'10px'}><Text fontSize={'15px'} fontFamily={'iransans'} color={'#3646B3'}  fontWeight={'800'}>{t("yearly")}</Text></Box>
                                    <Box cursor={'pointer'}  w={'97px'} as={Stack} alignItems={'center'} h={'100%'} justifyContent={'center'} borderRadius={'10px'}><Text fontSize={'15px'} fontFamily={'iransans'} color={'#161A25'} opacity={'.6'}>{t("monthly")}</Text></Box>
                                    <Box cursor={'pointer'}  w={'97px'} as={Stack} alignItems={'center'} h={'100%'} justifyContent={'center'} borderRadius={'10px'}><Text fontSize={'15px'} fontFamily={'iransans'} color={'#161A25'} opacity={'.6'}>{t("weekly")}</Text></Box>
                                    <Box  cursor={'pointer'} w={'97px'} as={Stack} alignItems={'center'} h={'100%'} justifyContent={'center'} borderRadius={'10px'}><Text fontSize={'15px'} fontFamily={'iransans'} color={'#161A25'} opacity={'.6'}>{t("daily")}</Text></Box>
                                 </GridItem>
                                  <GridItem colSpan={1} as={HStack} alignItems={'center'} justifyContent={'end'} h={'100%'}>
                                
                                   <HStack fontFamily={'iransans'} gap={'2px'}>
                                    <Text color={'#3646B3'} fontWeight={'700'} fontSize={'15px'}>{totalCount}</Text>
                                    <Text color={'#3646B3'} fontWeight={'700'} fontSize={'9px'}>{t("user")}</Text>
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
                            {t("users_level_chart")}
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
                      {
                        users?.map((item)=>(
                       <Box as={HStack} w="100%" h="99.06px" px={'15px'} borderRadius="16.83px" bgColor="#F3F3F3" boxShadow={'0px 0.69px 0.69px 0px #0000000D, 0px 2.07px 2.07px 0px #0000000A, 0px 4.14px 2.07px 0px #00000008'} cursor="pointer" onClick={() => { setSelectedUser(item); onOpen(); }} >
                        <Avatar src='/avatar.png' h={'78px'} w={'78px'}/>
                        <VStack fontFamily="iransans" w={'100%'} alignItems={'start'}>
<Text  fontWeight={800} fontSize="15.94px" lineHeight="100%" letterSpacing="0px" textAlign="right" color="#000000">{item?.username || item?.first_name || item?.phone_number || "-"}</Text>
                            <Text fontWeight={400} fontSize={'11px'} >{item?.email || item?.phone_number || "-"}</Text>
                           <HStack w={'100%'}>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >234 سوال</Text></Button>
                            <Button bgColor={'#FFFFFFBF'} h={'18px'} w={'100%'}><Text color={'#000000'} fontSize={'6px'} w={'100%'} >24 پاسخ</Text></Button>
                           </HStack>
                        </VStack>
                        </Box>
                        ))
                      }
                      {isLoadingAdminList && users.length > 0 && (
                        <Center py="10px" colSpan={4}>
                          <Spinner color="#3646B3" />
                        </Center>
                      )}
                    </GridItem>
                       </VStack>

                  </GridItem>
      </Grid>
    </Box >
    </>
  );
};

export default Index;
