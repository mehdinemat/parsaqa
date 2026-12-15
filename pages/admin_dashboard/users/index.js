import Header from "@/components/admin_dashboard/header";
import MobileAdminHeader from "@/components/admin_dashboard/dashboardMobileHeader";
import UserCard from "@/components/admin_dashboard/users/userCard";
import UserInfoCard from "@/components/admin_dashboard/users/userInfoCard";
import UserLikedAnswers from "@/components/admin_dashboard/users/userLikedAnswers";
import {
  Avatar,
  Box,
  Button,
  Center,
  Divider,
  Flex,
  Grid,
  GridItem,
  HStack,
  Icon,
  IconButton,
  Input,
  InputGroup,
  InputRightElement,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalOverlay,
  Select,
  Spinner,
  Stack,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  useBreakpointValue,
  useDisclosure,
  VStack,
} from "@chakra-ui/react";
import { useTranslation } from "react-i18next";
import { IoAppsSharp, IoMenu, IoTabletLandscape } from "react-icons/io5";
import RightSidebar from "../rightSidebar";
import { IoIosList } from "react-icons/io";
import DoughnutChart from "@/components/charts/DoughnutChart";
import axios from "axios";
import { baseUrlUser, adminUrl } from "@/components/lib/api";
import useSWR from "swr";
import { useEffect, useState } from "react";
import moment from "moment-jalaali";
import { CiSearch } from "react-icons/ci";
import { motion } from "framer-motion";

const MotionBox = motion(Box);

const persianRoleLabels = new Map([
  ["admin", "مدیر"],
  ["user", "کاربر"],
  ["client", "کاربر سامانه"],
]);

const adminListFetcher = (url) => {
  return axios.get(new URL(url, adminUrl).href);
};

const Index = () => {
  const { t } = useTranslation();
  const [searchText, setSearchText] = useState("");
  const [usernameFilter, setUsernameFilter] = useState("");
  const searchTerm = searchText.trim();

  useEffect(() => {
    const timer = setTimeout(() => setUsernameFilter(searchTerm), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // اندازه‌های ریسپانسیو نمودارهای دونات (مقادیر md همان پیش‌فرض‌های DoughnutChart هستند)
  const doughnutHeight = useBreakpointValue({
    base: "200px",
    md: "clamp(130px, calc((100vh - 420px) / 2), 270px)",
  });
  const doughnutWidth = useBreakpointValue({ base: "200px", md: "290px" });
  const doughnutCenter = useBreakpointValue({
    base: "80px",
    md: "calc(clamp(130px, calc((100vh - 420px) / 2), 270px) * 0.41)",
  });

  const listPath = "/api/admin/log/client-list";
  const listKey = searchTerm && usernameFilter
    ? `${listPath}?${new URLSearchParams({ username__icontains: usernameFilter })}`
    : listPath;
  const {
    data: dataAdminList,
    error: adminListError,
    isLoading: isLoadingAdminList,
    mutate,
  } = useSWR(listKey, adminListFetcher);

  const {
    data: levelResponse,
    error: levelError,
    isLoading: isLoadingLevels,
    mutate: refreshUserLevels,
  } = useSWR("api/admin/log/client-grouping-by-level", adminListFetcher);

  const levels = levelResponse?.data;
  const hasValidLevels = levels?.status === true && Array.isArray(levels.data);
  const levelChartData = hasValidLevels
    ? levels.data
        .filter((level) =>
          typeof level?.roles__name === "string" && level.roles__name.trim() &&
          Number.isInteger(level.user_count) && level.user_count > 0,
        )
        .map(({ roles__name, user_count }) => {
          const role = roles__name.trim();
          return {
            name: persianRoleLabels.get(role.toLowerCase()) ?? role,
            value: user_count,
          };
        })
    : [];

  const {
    data: activityResponse,
    isLoading: isLoadingActivity,
    mutate: refreshUserActivity,
  } = useSWR("api/admin/log/client-active-status", adminListFetcher);

  const activity = activityResponse?.data;
  const activeCount = activity?.data?.users?.active_client_count;
  const blockedCount = activity?.data?.users?.baned_client_count;
  const hasValidActivity = activity?.status === true &&
    Number.isInteger(activeCount) && activeCount >= 0 &&
    Number.isInteger(blockedCount) && blockedCount >= 0;
  const activityChartData = hasValidActivity ? [
    {
      name: t("active_users", { lng: "fa", defaultValue: "کاربران فعال" }),
      value: activeCount,
    },
    {
      name: t("blocked_users", { lng: "fa", defaultValue: "کاربران مسدودشده" }),
      value: blockedCount,
    },
  ] : [];

  const users = dataAdminList?.data?.data?.users || [];
  const isSearching = Boolean(searchTerm && searchTerm !== usernameFilter);

  const totalCount = dataAdminList?.data?.data?.total_count ?? 0;

  const resetList = () => {
    mutate();
  };

  const { isOpen, onOpen, onClose } = useDisclosure();
  const [viewMode, setViewMode] = useState("grid");
  const [selectedUser, setSelectedUser] = useState(null);
  const [isBlocking, setIsBlocking] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdateUser = async (updates) => {
    if (!selectedUser) return;
    setIsUpdating(true);
    try {
      const res = await axios.patch(
        baseUrlUser + `admin/client/${selectedUser.id}`,
        updates,
      );
      setSelectedUser((u) =>
        u ? { ...u, ...(res?.data?.data ?? updates) } : u,
      );
      resetList();
      refreshUserLevels();
      refreshUserActivity();
    } catch (error) {
    } finally {
      setIsUpdating(false);
    }
  };

  const handleChangePassword = async (password) => {
    if (!selectedUser) return;
    setIsUpdating(true);
    try {
      await axios.patch(
        baseUrlUser + `/admin/client/${selectedUser.id}/change-password`,
        {
          password,
          re_password: password,
        },
      );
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
      await axios.delete(baseUrlUser + `/admin/client/${selectedUser.id}`);
      onClose();
      resetList();
      refreshUserLevels();
      refreshUserActivity();
    } catch (error) {
    } finally {
      setIsBlocking(false);
    }
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} size="md" scrollBehavior="inside">
        <ModalOverlay />
        <ModalContent borderRadius={"20px"}>
          <ModalCloseButton />
          <ModalBody p={"0px"}>
            <Tabs key={selectedUser?.id} isLazy lazyBehavior="keepMounted" dir="rtl">
              <TabList px="10" pt="2">
                <Tab>{t("profile", { lng: "fa" })}</Tab>
                <Tab>پاسخ‌های پسندیده‌شده</Tab>
              </TabList>
              <TabPanels>
                <TabPanel p={0}>
                  <UserInfoCard
                    user={selectedUser}
                    onBlock={handleBlockUser}
                    isBlocking={isBlocking}
                    onUpdateUser={handleUpdateUser}
                    onChangePassword={handleChangePassword}
                    isUpdating={isUpdating}
                  />
                </TabPanel>
                <TabPanel>
                  <UserLikedAnswers userId={selectedUser?.id} />
                </TabPanel>
              </TabPanels>
            </Tabs>
          </ModalBody>
        </ModalContent>
      </Modal>

      <Box
        w="100%"
        maxW="100%"
        alignItems="center"
        justifyContent="center"
        mx={{ base: "8px", md: "24px" }}
        minH={{ base: "100dvh", md: "100vh" }}
        h={{ base: "auto", md: "100vh" }}
        overflow={{ base: "visible", md: "hidden" }}
        display={{ base: "flex", md: "block" }}
        flexDirection="column"
        pl={{ base: "15px", md: "0px" }}
      >
        <MobileAdminHeader />
        <Grid
          templateColumns={{ base: "minmax(0, 1fr)", md: "repeat(6, 1fr)" }}
          templateRows={{ base: "minmax(0, 1fr)", md: "none" }}
          w={"100%"}
          gap={"5px"}
          h={{ base: "0", md: "100%" }}
          flex={{ base: "1", md: "unset" }}
          minH={{ base: "0", md: "unset" }}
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
            as={Grid}
            templateColumns={{
              base: "minmax(0, 1fr)",
              md: "repeat(4, 1fr)",
            }}
            templateRows={{
              base: "auto auto auto",
              md: "auto minmax(0, 1fr)",
            }}
            gap={"15px"}
            colSpan={{ base: 1, md: 5 }}
            minW={{ base: 0, md: "auto" }}
            w={"100%"}
            pl={{ base: "0px", md: "50px" }}
            mr={{ base: "0px", md: "8px" }}
            pt={"20px"}
            pb={{ base: "20px", md: "3px" }}
            h={{ base: "100%", md: "calc( 100vh - 10px )" }}
            overflowY="auto"
            overflowX="hidden"
            maxH={{ base: "100%", md: "calc( 100vh - 10px )" }}
            alignSelf="start"
            alignContent={{ base: "start", md: "normal" }}
          >
            {/* ───────────── هدر: ساعت + تب‌ها + تعداد کاربران ───────────── */}
            <GridItem
              as={Grid}
              alignItems={"start"}
              justifyContent={"start"}
              colSpan={{ base: 1, md: 5 }}
              minW={{ base: 0, md: "auto" }}
              templateColumns={{
                base: "minmax(0, 1fr)",
                md: "repeat(5, 1fr)",
              }}
              maxH={{ base: "unset", md: "calc( 100vh - 30px )" }}
            >
              <Grid
                as={GridItem}
                colSpan={{ base: 1, md: 5 }}
                minW={{ base: 0, md: "auto" }}
                color={"#3646B3"}
                alignItems={"start"}
                justifyContent={"space-between"}
                gap={{ base: "12px", md: "0px" }}
                templateColumns={{
                  base: "minmax(0, 1fr)",
                  md: "auto auto",
                }}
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
                    {moment().format("A") === "AM"
                      ? t("am_abbr")
                      : t("pm_abbr")}
                  </Text>

                  <Text>{moment().format("jYYYY/jMM/jDD")}</Text>
                </VStack>
                <Flex
                  flexDirection={{ base: "column", md: "row" }}
                  alignItems={{ base: "stretch", md: "center" }}
                  gap={{ base: "12px", md: "50px" }}
                  minW={{ base: 0, md: "auto" }}
                >
                  <GridItem colSpan={{ base: 1, md: 3 }}>
                    <Flex
                      justifyContent="space-between"
                      alignItems="center"
                      mb={"25px"}
                      flexWrap={{ base: "wrap", md: "nowrap" }}
                      gap={{ base: "8px", md: "0px" }}
                    >
                      <InputGroup
                        mb={3}
                        w={{ base: "100%", md: "305px" }}
                        h={"19.08px"}
                      >
                        <InputRightElement pointerEvents="none" p={"26px 10px"}>
                          <Icon boxSize={"25px"} as={CiSearch} />
                        </InputRightElement>
                        <Input
                          placeholder={t("search_user")}
                          aria-label={t("username")}
                          value={searchText}
                          _placeholder={{
                            fontSize: "13px",
                          }}
                          borderRadius={"15px"}
                          bg={"#FFFFFF"}
                          boxShadow={` 1px 5px 13.6px 0px #16192436,
-3px -2.72px 6.7px 0px #FFFFFF;
                          `}
                          fontFamily={"iransans"}
                          fontSize={"10px"}
                          p={"26px 10px"}
                          pl={"22px"}
                          onChange={(e) => {
                            const value = e.target.value;
                            setSearchText(value);
                            if (!value.trim()) setUsernameFilter("");
                          }}
                          border="none"
                          _focus={{
                            bg: "white",
                            border: "none",
                            borderColor: "none",
                          }}
                          transition={"all 0.2s ease"}
                        />
                      </InputGroup>
                    </Flex>
                  </GridItem>
                  <GridItem
                    as={HStack}
                    colSpan={1}
                    minW={{ base: 0, md: "auto" }}
                    bgColor={"#F3F3F3"}
                    height={{ base: "auto", md: "58px" }}
                    borderRadius={{ base: "10px", md: "14px" }}
                    w={{ base: "100%", md: "auto" }}
                    flexShrink={0}
                    justifyContent={"space-between"}
                    p={{ base: "8px", md: "10px" }}
                    gap={{ base: "6px", md: "0.5rem" }}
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
                      h={{ base: "34px", md: "100%" }}
                      justifyContent={"center"}
                      borderRadius={"10px"}
                    >
                      <Text
                        fontSize={{ base: "13px", md: "15px" }}
                        fontFamily={"iransans"}
                        color={"#3646B3"}
                        fontWeight={"800"}
                      >
                        {/* {t("yearly")} */}
                        همه
                      </Text>
                    </Box>
                    <Box
                      cursor={"pointer"}
                      w={{ base: "auto", md: "97px" }}
                      minW={{ base: 0, md: "auto" }}
                      flex={{ base: "1", md: "none" }}
                      as={Stack}
                      alignItems={"center"}
                      h={{ base: "34px", md: "100%" }}
                      justifyContent={"center"}
                      borderRadius={"10px"}
                    >
                      <Text
                        fontSize={{ base: "13px", md: "15px" }}
                        fontFamily={"iransans"}
                        color={"#161A25"}
                        opacity={".6"}
                      >
                        مبتدی
                      </Text>
                    </Box>
                    <Box
                      cursor={"pointer"}
                      w={{ base: "auto", md: "97px" }}
                      minW={{ base: 0, md: "auto" }}
                      flex={{ base: "1", md: "none" }}
                      as={Stack}
                      alignItems={"center"}
                      h={{ base: "34px", md: "100%" }}
                      justifyContent={"center"}
                      borderRadius={"10px"}
                    >
                      <Text
                        fontSize={{ base: "13px", md: "15px" }}
                        fontFamily={"iransans"}
                        color={"#161A25"}
                        opacity={".6"}
                      >
                        عادی
                      </Text>
                    </Box>
                    <Box
                      cursor={"pointer"}
                      w={{ base: "auto", md: "97px" }}
                      minW={{ base: 0, md: "auto" }}
                      flex={{ base: "1", md: "none" }}
                      as={Stack}
                      alignItems={"center"}
                      h={{ base: "34px", md: "100%" }}
                      justifyContent={"center"}
                      borderRadius={"10px"}
                    >
                      <Text
                        fontSize={{ base: "13px", md: "15px" }}
                        fontFamily={"iransans"}
                        color={"#161A25"}
                        opacity={".6"}
                      >
                        حرفه ای
                      </Text>
                    </Box>
                    <Box
                      cursor={"pointer"}
                      w={{ base: "auto", md: "97px" }}
                      minW={{ base: 0, md: "auto" }}
                      flex={{ base: "1", md: "none" }}
                      as={Stack}
                      alignItems={"center"}
                      h={{ base: "34px", md: "100%" }}
                      justifyContent={"center"}
                      borderRadius={"10px"}
                    >
                      <Text
                        fontSize={{ base: "13px", md: "15px" }}
                        fontFamily={"iransans"}
                        color={"#161A25"}
                        opacity={".6"}
                      >
                        استاد
                      </Text>
                    </Box>
                  </GridItem>
                  <Flex
                    display={{ base: "flex", md: "contents" }}
                    alignItems="center"
                    justifyContent={{ base: "space-between", md: "normal" }}
                    gap={{ base: "8px", md: "0px" }}
                    px={"5px"}
                  >
                    <GridItem
                      colSpan={1}
                      minW={{ base: 0, md: "auto" }}
                      as={HStack}
                      alignItems={"center"}
                      justifyContent={"end"}
                      h={"100%"}
                    >
                      <HStack
                        fontFamily={"iransans"}
                        gap={"2px"}
                        bg={"#29CCCC2B"}
                        p={"5px 12px"}
                        borderRadius={"6px"}
                      >
                        <Text
                          color={"#16A6A6"}
                          fontWeight={"700"}
                          fontSize={"15px"}
                        >
                          {/* {totalCount} */}
                          254
                        </Text>
                        <Text
                          color={"#16A6A6"}
                          fontWeight={"700"}
                          fontSize={"11px"}
                        >
                          آنلاین
                        </Text>
                      </HStack>
                    </GridItem>
                    <GridItem
                      colSpan={1}
                      minW={{ base: 0, md: "auto" }}
                      as={HStack}
                      alignItems={"center"}
                      justifyContent={"end"}
                      h={"100%"}
                    >
                      <HStack fontFamily={"iransans"} gap={"2px"}>
                        <Text
                          color={"#3646B3"}
                          fontWeight={"700"}
                          fontSize={"15px"}
                        >
                          {totalCount}
                        </Text>
                        <Text
                          color={"#3646B3"}
                          fontWeight={"700"}
                          fontSize={"11px"}
                        >
                          {t("user")}
                        </Text>
                      </HStack>
                    </GridItem>
                  </Flex>
                </Flex>
              </Grid>
            </GridItem>

            {/* ───────────── باکس نمودار سطح کاربران ───────────── */}
            <GridItem colSpan={1} minW={{ base: 0, md: "auto" }}>
              <Box
                as={Stack}
                borderRadius="10px"
                p={{ base: "12px", md: "15px" }}
                alignItems="start"
                bgColor="#F3F3F3"
                h={{ base: "auto", md: "100%" }}
                minH={0}
                overflowY="auto"
                overflowX="hidden"
                w="100%"
                minW={{ base: 0, md: "auto" }}
                boxShadow="0px 0.69px 0.69px 0px #0000000D, 0px 2.07px 2.07px 0px #0000000A, 0px 4.14px 2.07px 0px #00000008"
                position="relative"
              >
                <Text
                  fontFamily="iransans"
                  fontWeight={900}
                  fontSize="14.99px"
                  lineHeight="19.43px"
                  color="#1E1B39"
                  w={{ base: "auto", md: "118px" }}
                >
                  {t("users_level_chart")}
                </Text>

                <VStack spacing={0} w="100%" minH={0}>
                  {levelChartData.length > 0 ? (
                    <DoughnutChart
                      col={false}
                      chartData={levelChartData}
                      heightBox="fit-content"
                      height={doughnutHeight}
                      width={doughnutWidth}
                      widthCenter={doughnutCenter}
                      heightCenter={doughnutCenter}
                    />
                  ) : (
                    <Center w="100%" minH={doughnutHeight} role="status">
                      {isLoadingLevels ? (
                        <Spinner label={t("loading")} />
                      ) : (
                        <Text fontSize="sm" color="gray.600">
                          {t(levelError || !hasValidLevels ? "error_fetching_data" : "no_data")}
                        </Text>
                      )}
                    </Center>
                  )}

                  {hasValidActivity ? (
                    <DoughnutChart
                      col={false}
                      chartData={activityChartData}
                      heightBox="fit-content"
                      height={doughnutHeight}
                      width={doughnutWidth}
                      widthCenter={doughnutCenter}
                      heightCenter={doughnutCenter}
                    />
                  ) : (
                    <Center w="100%" minH={doughnutHeight} role="status">
                      {isLoadingActivity ? (
                        <Spinner label={t("loading")} />
                      ) : (
                        <Text fontSize="sm" color="gray.600">
                          {t("error_fetching_data")}
                        </Text>
                      )}
                    </Center>
                  )}
                </VStack>
              </Box>
            </GridItem>

            {/* ───────────── لیست کاربران ───────────── */}
            <VStack
              w={"100%"}
              minW={{ base: 0, md: "auto" }}
              minH="0"
              overflow="hidden"
              as={GridItem}
              colSpan={{ base: 1, md: 3 }}
              alignItems={"start"}
            >
              <HStack>
                <Icon
                  bgColor={viewMode === "grid" ? "#3646B326" : "transparent"}
                  borderRadius={"5px"}
                  p={"4px"}
                  fontSize={"30px"}
                  color={viewMode === "grid" ? "#3646B3" : "#0000005E"}
                  as={IoAppsSharp}
                  cursor="pointer"
                  onClick={() => setViewMode("grid")}
                />
                <Icon
                  fontSize={"25px"}
                  color={viewMode === "list" ? "#3646B3" : "#0000005E"}
                  as={IoIosList}
                  cursor="pointer"
                  onClick={() => setViewMode("list")}
                />
              </HStack>
              <GridItem
                as={Grid}
                w={"100%"}
                minW={{ base: 0, md: "auto" }}
                templateColumns={{
                  base: "minmax(0, 1fr)",
                  md: viewMode === "grid" ? "repeat(4, 1fr)" : "minmax(0, 1fr)",
                }}
                gap="15px"
                colSpan={3}
                minH="0"
                overflowY="auto"
                overflowX="hidden"
                css={{
                  "&::-webkit-scrollbar": { display: "none" },
                  scrollbarWidth: "none",
                  msOverflowStyle: "none",
                }}
              >
                {users.map((item, index) =>
                  viewMode === "list" ? (
                    <MotionBox
                      key={item?.id ?? index}
                      layout
                      initial={false}
                      transition={{
                        type: "spring",
                        stiffness: 320,
                        damping: 30,
                      }}
                      as={HStack}
                      w="100%"
                      minW={{ base: 0, md: "auto" }}
                      h={{ base: "auto", md: "104px" }}
                      px={{ base: "14px", md: "30px" }}
                      py={{ base: "10px", md: "11px" }}
                      gap={{ base: "8px", md: "15px" }}
                      borderRadius={{ base: "16px", md: "25px" }}
                      bgColor="#F3F3F3"
                      boxShadow={
                        "0px 0.69px 0.69px 0px #0000000D, 0px 2.07px 2.07px 0px #0000000A, 0px 4.14px 2.07px 0px #00000008"
                      }
                      cursor="pointer"
                      alignItems="center"
                      justifyContent="space-between"
                      onClick={() => {
                        setSelectedUser(item);
                        onOpen();
                      }}
                    >
                      <HStack
                        w="100%"
                        flex="1"
                        minW={0}
                        gap={{ base: "8px", md: "14px" }}
                      >
                        <Avatar
                          src={item?.profile_image_url || "/avatar.png"}
                          h={{ base: "50px", md: "72px" }}
                          w={{ base: "50px", md: "72px" }}
                          flexShrink={0}
                        />
                        <VStack
                          fontFamily="iransans"
                          alignItems="start"
                          spacing={0}
                          minW={0}
                        >
                          <Text
                            fontWeight={800}
                            fontSize={{ base: "13px", md: "15.94px" }}
                            color="#000000"
                            noOfLines={1}
                            maxW="100%"
                          >
                            {item?.first_name || item?.last_name
                              ? `${item?.first_name || ""} ${
                                  item?.last_name || ""
                                }`.trim()
                              : item?.username || item?.phone_number || "-"}
                          </Text>
                          <Text
                            fontWeight={400}
                            fontSize={{ base: "11px", md: "12px" }}
                            color="#00000080"
                            noOfLines={1}
                            maxW="100%"
                          >
                            {item?.bio ||
                              item?.email ||
                              item?.phone_number ||
                              "-"}
                          </Text>
                        </VStack>
                      </HStack>
                      <HStack
                        flexShrink={0}
                        gap="6px"
                        w={{ base: "auto", md: "200px" }}
                      >
                        <Button
                          bgColor={"#FFFFFFBF"}
                          h={{ base: "24px", md: "28px" }}
                          flex="1"
                          minW={0}
                        >
                          <Text
                            color={"#000000"}
                            fontSize={{ base: "9px", md: "11px" }}
                            w={"100%"}
                            whiteSpace="nowrap"
                          >
                            {item?.question_counts ?? 0} {t("question")}
                          </Text>
                        </Button>
                        <Button
                          bgColor={"#FFFFFFBF"}
                          h={{ base: "24px", md: "28px" }}
                          flex="1"
                          minW={0}
                        >
                          <Text
                            color={"#000000"}
                            fontSize={{ base: "9px", md: "11px" }}
                            w={"100%"}
                            whiteSpace="nowrap"
                          >
                            {item?.answer_counts ?? 0} {t("answer")}
                          </Text>
                        </Button>
                      </HStack>
                    </MotionBox>
                  ) : (
                    <MotionBox
                      key={item?.id ?? index}
                      layout
                      initial={false}
                      transition={{
                        type: "spring",
                        stiffness: 320,
                        damping: 30,
                      }}
                      as={HStack}
                      w="100%"
                      minW={{ base: 0, md: "auto" }}
                      h="99.06px"
                      px={"15px"}
                      gap={{ base: "10px", md: "0.5rem" }}
                      borderRadius="16.83px"
                      bgColor="#F3F3F3"
                      boxShadow={
                        "0px 0.69px 0.69px 0px #0000000D, 0px 2.07px 2.07px 0px #0000000A, 0px 4.14px 2.07px 0px #00000008"
                      }
                      cursor="pointer"
                      onClick={() => {
                        setSelectedUser(item);
                        onOpen();
                      }}
                    >
                      <Avatar
                        src={item?.profile_image_url || "/avatar.png"}
                        h={"78px"}
                        w={"78px"}
                        flexShrink={0}
                      />
                      <VStack
                        fontFamily="iransans"
                        w={"100%"}
                        minW={{ base: 0, md: "auto" }}
                        alignItems={"start"}
                      >
                        <Text
                          fontWeight={800}
                          fontSize="15.94px"
                          lineHeight="100%"
                          letterSpacing="0px"
                          textAlign="right"
                          color="#000000"
                          maxW="100%"
                          overflow={{ base: "hidden", md: "visible" }}
                          textOverflow={{ base: "ellipsis", md: "clip" }}
                          whiteSpace={{ base: "nowrap", md: "normal" }}
                        >
                          {item?.first_name || item?.last_name
                            ? `${item?.first_name || ""} ${
                                item?.last_name || ""
                              }`.trim()
                            : item?.username || item?.phone_number || "-"}
                        </Text>
                        <Text
                          fontWeight={400}
                          fontSize={"11px"}
                          maxW={"100%"}
                          overflow={{ base: "hidden", md: "visible" }}
                          textOverflow={{ base: "ellipsis", md: "clip" }}
                          whiteSpace={{ base: "nowrap", md: "normal" }}
                        >
                          {item?.bio ||
                            item?.email ||
                            item?.phone_number ||
                            "-"}
                        </Text>
                        <HStack w={"100%"}>
                          <Button
                            bgColor={"#FFFFFFBF"}
                            h={{ base: "24px", md: "18px" }}
                            w={"100%"}
                            minW={0}
                          >
                            <Text
                              color={"#000000"}
                              fontSize={{ base: "10px", md: "6px" }}
                              w={"100%"}
                            >
                              {item?.question_counts ?? 0} {t("question")}
                            </Text>
                          </Button>
                          <Button
                            bgColor={"#FFFFFFBF"}
                            h={{ base: "24px", md: "18px" }}
                            w={"100%"}
                            minW={0}
                          >
                            <Text
                              color={"#000000"}
                              fontSize={{ base: "10px", md: "6px" }}
                              w={"100%"}
                            >
                              {item?.answer_counts ?? 0} {t("answer")}
                            </Text>
                          </Button>
                        </HStack>
                      </VStack>
                    </MotionBox>
                  ),
                )}
                {users.length === 0 && (
                  <Center py="10px" gridColumn="1 / -1" role="status">
                    {isSearching || isLoadingAdminList ? (
                      <Spinner color="#3646B3" label={t("loading")} />
                    ) : (
                      <Text fontSize="sm" color="gray.600">
                        {t(adminListError ? "error_fetching_data" : "no_data")}
                      </Text>
                    )}
                  </Center>
                )}
              </GridItem>
            </VStack>
          </GridItem>
        </Grid>
      </Box>
    </>
  );
};

export default Index;
