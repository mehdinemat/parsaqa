import {
  Box,
  Button,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerOverlay,
  HStack,
  Icon,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  Text,
  VStack,
} from "@chakra-ui/react";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import { FaUserCog } from "react-icons/fa";
import { IoNewspaper } from "react-icons/io5";
import { PiBooksFill } from "react-icons/pi";
import { TbMessageReportFilled } from "react-icons/tb";
import { useChat } from "@/context/ChatContext";
import UserInfoCard from "./UserInfoCard";
import ChatSidebarList from "./ChatSidebarList";

const IoSearch = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 17 17"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M0.84587 16.0765L3.80732 13.115M4.23038 6.76909C4.23038 7.54689 4.38358 8.31708 4.68123 9.03568C4.97889 9.75428 5.41517 10.4072 5.96516 10.9572C6.51515 11.5072 7.16808 11.9435 7.88668 12.2411C8.60528 12.5388 9.37547 12.692 10.1533 12.692C10.9311 12.692 11.7013 12.5388 12.4199 12.2411C13.1385 11.9435 13.7914 11.5072 14.3414 10.9572C14.8914 10.4072 15.3277 9.75428 15.6253 9.03568C15.923 8.31708 16.0762 7.54689 16.0762 6.76909C16.0762 5.19824 15.4522 3.69173 14.3414 2.58097C13.2306 1.47021 11.7241 0.846191 10.1533 0.846191C8.58243 0.846191 7.07592 1.47021 5.96516 2.58097C4.8544 3.69173 4.23038 5.19824 4.23038 6.76909Z"
      stroke="black"
      stroke-width="1.69226"
      stroke-linecap="round"
    />
  </svg>
);

const IoAddCircleOutline = () => (
  <svg
    width="23"
    height="23"
    viewBox="0 0 23 23"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M11.3145 0.156979C17.4767 0.156976 22.4717 5.15232 22.4717 11.3142C22.4717 17.4764 17.4767 22.4714 11.3145 22.4714C5.15258 22.4714 0.157233 17.4764 0.15723 11.3142C0.15723 5.15233 5.15257 0.156982 11.3145 0.156979ZM11.3145 1.84643C6.09409 1.84644 1.84668 6.09384 1.84668 11.3142C1.84671 16.5351 6.09456 20.8035 11.3145 20.8035C16.5344 20.8035 20.7822 16.535 20.7822 11.3142C20.7822 6.09385 16.5348 1.84643 11.3145 1.84643Z"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="0.314286"
    />
    <path
      d="M11.3145 5.65698C11.7807 5.65698 12.1592 6.03542 12.1592 6.50171L12.1592 10.4695L16.127 10.4695C16.5932 10.4695 16.9717 10.8479 16.9717 11.3142C16.9717 11.7805 16.5932 12.1589 16.127 12.1589L12.1592 12.1589L12.1592 16.1267C12.1592 16.593 11.7807 16.9714 11.3145 16.9714C10.8482 16.9714 10.4697 16.593 10.4697 16.1267L10.4697 12.1589L6.50196 12.1589C6.03567 12.1589 5.65723 11.7805 5.65723 11.3142C5.65723 10.8479 6.03567 10.4695 6.50195 10.4695L10.4697 10.4695L10.4697 6.50171C10.4697 6.03542 10.8482 5.65698 11.3145 5.65698Z"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="0.314286"
    />
  </svg>
);

const GoHistory = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 22 22"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M2.3715 15.1479C3.28786 17.0011 4.77441 18.5116 6.61275 19.4574C8.43763 20.3949 10.5186 20.7114 12.5397 20.3587C14.5669 20.002 16.4242 18.9986 17.8339 17.4987C19.2563 15.9843 20.162 14.058 20.4209 11.9965C20.6834 9.9303 20.2876 7.83395 19.2899 6.00566C18.3014 4.19128 16.7561 2.74247 14.8818 1.87274C13.0203 1.01059 10.9284 0.779332 8.9235 1.21408C6.91933 1.64849 5.277 2.63649 3.9185 4.19866C3.75492 4.37199 3.12225 5.07183 2.59683 6.12808M5.875 6.41624L1.96525 7.19625L1 3.16624M10.75 7.49958V11.8329L14 13.9996"
      stroke="#3646B3"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

const Userbadge = () => (
  <svg viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M12.7273 6.3606L11.3157 4.67011L11.5124 2.43235L9.42397 1.93372L8.33058 0L6.36364 0.887808L4.39669 0L3.30331 1.93372L1.21488 2.42627L1.41157 4.66403L0 6.3606L1.41157 8.05108L1.21488 10.2949L3.30331 10.7936L4.39669 12.7273L6.36364 11.8334L8.33058 12.7212L9.42397 10.7875L11.5124 10.2888L11.3157 8.05108L12.7273 6.3606Z"
      fill="currentColor"
    />
  </svg>
);

const MobileChatDrawer = ({
  isUserLogin,
  dataHistory,
  chatSelected,
  setChatSelected,
  setChatSession,
  setFilters,
  setChatHistory,
  setActiveTab,
  historySearch,
  setHistorySearch,
  isNewChatDisabled,
  onEditProfile,
  onLogout,
}) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { mobileDrawerOpen, setMobileDrawerOpen } = useChat();

  const menuItems = [
    {
      key: "sources",
      icon: <PiBooksFill size="20px" color="#3348ae" />,
      label: t("sources_and_references"),
      onClick: () => router.push("/questions_filter"),
    },
    // {
    //   key: "news",
    //   icon: <IoNewspaper size="20px" color="#3348ae" />,
    //   label: t("news"),
    //   onClick: () => router.push("/news"),
    // },
    {
      key: "support",
      icon: <TbMessageReportFilled size="20px" color="#3348ae" />,
      label: t("support_and_communication"),
      onClick: () => router.push(""),
      disabled: true,
    },
    {
      key: "admin",
      icon: <FaUserCog size="20px" color="#3348ae" />,
      label: t("menu_admin_panel"),
      onClick: () => router.push("/admin_dashboard/dashboard"),
      disabled: true,
    },
  ];

  const { locale } = useRouter();

  return (
    <Drawer
      isOpen={mobileDrawerOpen}
      placement="left"
      onClose={() => setMobileDrawerOpen(false)}
    >
      <DrawerOverlay bg="blackAlpha.600" />
      <DrawerContent
        bg="#e8e9ec"
        maxW="85%"
        w="338px"
        dir={locale === "en" ? "ltr" : "rtl"}
        borderRadius="0 30px 30px 0"
      >
        <DrawerBody
          px="14px"
          py="14px"
          display="flex"
          flexDirection="column"
          gap="10px"
          overflow="hidden"
        >
          {/* ردیف بالا: نشان «عادی» + آیکن بستن */}
          <HStack
            w="100%"
            justifyContent="space-between"
            alignItems="center"
            pr="5px"
            pl="10px"
          >
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              h="30px"
              border="0.78px solid #F9C96D"
              borderRadius="12px"
              bgColor="#F9C96D1A"
              gap="3px"
              px="15px"
            >
              <Icon
                fontSize="25px"
                ml="5px"
                color="#F9C96D"
                width="13px"
                height="13px"
              >
                <Userbadge />
              </Icon>
              <Text color="#CC8600" fontSize="12px" fontWeight="600">
                {t("role_normal")}
              </Text>
            </Box>
            {/* <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              h="30px"
              border="0.78px solid #6DF9F9"
              borderRadius="12px"
              bgColor="#6DF9F91A"
              gap="3px"
              px="15px"
            >
              <Icon
                fontSize="25px"
                ml="5px"
                color="#6DF9F9"
                width="13px"
                height="13px"
              >
                <Userbadge />
              </Icon>
              <Text color="#008484" fontSize="12px" fontWeight="600">
                کارشناس
              </Text>
            </Box>
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              h="30px"
              border="0.78px solid #826DF9"
              borderRadius="12px"
              bgColor="#826DF91A"
              gap="3px"
              px="15px"
            >
              <Icon
                fontSize="25px"
                ml="5px"
                color="#826DF9"
                width="13px"
                height="13px"
              >
                <Userbadge />
              </Icon>
              <Text color="#604FBC" fontSize="12px" fontWeight="600">
                ناظر
              </Text>
            </Box>
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              h="30px"
              border="0.78px solid #F96D6F"
              borderRadius="12px"
              bgColor="#F96D6F1A"
              gap="3px"
              px="15px"
            >
              <Icon
                fontSize="25px"
                ml="5px"
                color="#F96D6F"
                width="13px"
                height="13px"
              >
                <Userbadge />
              </Icon>
              <Text color="#A8494A" fontSize="12px" fontWeight="600">
                ناظر ارشد
              </Text>
            </Box> */}
            <Box
              cursor="pointer"
              display="flex"
              alignItems="center"
              justifyContent="center"
              onClick={() => setMobileDrawerOpen(false)}
            >
              <svg
                width="21"
                height="21"
                viewBox="0 0 21 21"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2.71094 17.7891L17.7865 2.71355"
                  stroke="#3646B3"
                  stroke-width="1.36667"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <path
                  d="M2.73438 2.73389L18.1094 17.4256"
                  stroke="#3646B3"
                  stroke-width="1.36667"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </Box>
          </HStack>

          {/* اطلاعات کاربر */}
          <UserInfoCard
            onEditProfile={onEditProfile}
            onLogout={onLogout}
            onActivities={() => setActiveTab("activities")}
            onBookmarks={() => setActiveTab("bookmarks")}
          />

          {/* گفتگوی جدید */}
          <Box w="100%" display="flex" justifyContent="center">
            <Button
              pr="10px"
              pl="10px"
              justifyContent="start"
              alignItems="center"
              isDisabled={isNewChatDisabled}
              bgColor={isNewChatDisabled ? "transparent" : "#3646B3"}
              color={isNewChatDisabled ? "#3646B3" : "#FFFFFF"}
              w="100%"
              minW="auto"
              h="40px"
              borderRadius="20px"
              onClick={(e) => {
                setFilters({
                  search: undefined,
                  search_type: undefined,
                  type: undefined,
                });
                setChatHistory([]);
                setChatSelected("");
                setChatSession("");
                setActiveTab(null);
                setMobileDrawerOpen(false);
              }}
            >
              <Icon as={IoAddCircleOutline} fontSize="25px" flexShrink={0} />
              <Box as="span" ms="10px" fontSize="14px" whiteSpace="nowrap">
                {t("new_chat")}
              </Box>
            </Button>
          </Box>

          {/* آیتم‌های لیست منو */}
          <VStack
            w="100%"
            spacing="5px"
            align="stretch"
            my={"10px"}
            bg={"#3646B30D"}
            borderRadius={"25px"}
          >
            {menuItems.map((item) => (
              <HStack
                key={item.key}
                borderRadius="15px"
                h="35px"
                px="15px"
                gap="10px"
                cursor={item.disabled ? "not-allowed" : "pointer"}
                opacity={item.disabled ? 0.45 : 1}
                _hover={item.disabled ? {} : { bgColor: "#3647b318" }}
                onClick={() => {
                  if (item.disabled) return;

                  setMobileDrawerOpen(false);
                  item.onClick?.();
                }}
              >
                {item.icon}

                <Text
                  fontSize="14px"
                  fontWeight="600"
                  fontFamily="iransans"
                  color="#000000"
                >
                  {item.label}
                </Text>
              </HStack>
            ))}
          </VStack>

          {/* تیتر تاریخچه گفتگو */}
          <HStack
            justifyContent="start"
            w="100%"
            pr="12px"
            mt="10px"
            spacing="10px"
            pl={locale === "en" ? "10px" : "0px"}
          >
            <Icon fontSize="22px" color="#3646B3" flexShrink={0}>
              <GoHistory />
            </Icon>
            <Text
              color="#3646B3"
              fontWeight="600"
              fontSize="12px"
              fontFamily="iransans"
              lineHeight="178%"
              whiteSpace="nowrap"
            >
              {t("chat_history")}
            </Text>
          </HStack>

          {/* جستجو */}
          <InputGroup>
            {locale === "en" ? (
              <InputRightElement>
                <IconButton
                  opacity={".5"}
                  fontSize={"25px"}
                  color={"#000000"}
                  icon={<IoSearch />}
                />
              </InputRightElement>
            ) : (
              <InputLeftElement>
                <IconButton
                  opacity={".5"}
                  fontSize={"25px"}
                  color={"#000000"}
                  icon={<IoSearch />}
                />
              </InputLeftElement>
            )}
            <Input
              bgColor="#5F636826"
              placeholder={t("just_search")}
              borderRadius="20px"
              opacity=".5"
              minH="40px"
              dir={locale === "en" ? "ltr" : "rtl"}
              textAlign={locale === "en" ? "left" : "right"}
              pl={locale === "en" ? "35px" : "0"}
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
            />
          </InputGroup>

          {/* لیست چت‌ها */}
          <VStack
            flex="1"
            minH="0"
            w="100%"
            gap="10px"
            overflowY="auto"
            overflowX="hidden"
            sx={{
              "&::-webkit-scrollbar": {
                display: "none",
              },
              msOverflowStyle: "none",
              scrollbarWidth: "none",
            }}
          >
            <ChatSidebarList
              dataHistory={dataHistory}
              chatSelected={chatSelected}
              setChatSelected={(id) => {
                setActiveTab(null);
                setChatSelected(id);
                setMobileDrawerOpen(false);
              }}
              setChatSession={setChatSession}
              isUserLogin={isUserLogin}
              openSlide={true}
            />
          </VStack>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
};

export default MobileChatDrawer;
