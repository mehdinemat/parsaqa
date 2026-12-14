import { baseUrlUser } from "@/components/lib/api";
import {
  Box,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerOverlay,
  HStack,
  Icon,
  Image,
  Link,
  Text,
  VStack,
} from "@chakra-ui/react";
import axios from "axios";
import _ from "lodash";
import NextLink from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { BsReply } from "react-icons/bs";
import { FaQuestion, FaRegComments } from "react-icons/fa";
import { HiOutlineUsers } from "react-icons/hi";
import { RxExit } from "react-icons/rx";
import { RiDashboard3Line } from "react-icons/ri";
import { useTranslation } from "react-i18next";
import useSWR from "swr";

const fetchUser = (url) => {
  return axios.get(baseUrlUser + url);
};

const StarIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 15 15"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M14.8438 7.41833L13.1974 5.44673L13.4268 2.83684L10.9911 2.25529L9.71591 0L7.42188 1.03545L5.12784 0L3.85263 2.25529L1.4169 2.82975L1.64631 5.43964L0 7.41833L1.64631 9.38993L1.4169 12.0069L3.85263 12.5885L5.12784 14.8438L7.42188 13.8012L9.71591 14.8367L10.9911 12.5814L13.4268 11.9998L13.1974 9.38993L14.8438 7.41833Z"
      fill="#F96D6F"
    />
  </svg>
);

const HamburgerIcon = () => (
  <svg
    width="31"
    height="31"
    viewBox="0 0 31 31"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M22.877 15.0507H7.22429"
      stroke="#3646B3"
      strokeWidth="1.00338"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16.8059 9.63251H7.27366M22.8262 20.469H13.2941"
      stroke="#3646B3"
      strokeWidth="1.00338"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CloseIcon = () => (
  <svg
    width="21"
    height="21"
    viewBox="0 0 21 21"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M2.71094 17.7891L17.7865 2.71355"
      stroke="#FFFFFF"
      strokeWidth="1.36667"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2.73438 2.73389L18.1094 17.4256"
      stroke="#FFFFFF"
      strokeWidth="1.36667"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const SiteLogos = () => (
  <Box display="flex" flexDirection="row" alignItems="center" spacing="8px">
    <NextLink href="/" passHref>
      <Link>
        <Image
          src="/headerparsalogo2.png"
          width="16px"
          height="23px"
          cursor="pointer"
        />
      </Link>
    </NextLink>
    <NextLink href="/" passHref>
      <Link>
        <Image
          src="/headerlogo2.png"
          width="56px"
          height="23px"
          cursor="pointer"
        />
      </Link>
    </NextLink>
  </Box>
);

const MobileAdminHeader = () => {
  const { t } = useTranslation();
  const router = useRouter();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  // const [activePage, setActivePage] = useState("");

  const { data: dataMe } = useSWR(`user/client/my-profile`, fetchUser);

  const isItemActive = (link) => {
    const currentPath = router.asPath
      .split("?")[0]
      .split("#")[0]
      .replace(/\/+$/, "");

    return (
      currentPath === `/admin_dashboard/${link}` ||
      currentPath.startsWith(`/admin_dashboard/${link}/`)
    );
  };

  const menuList = [
    { title: t("menu_profile"), IconComp: RiDashboard3Line, link: "dashboard" },
    { title: t("menu_qa"), IconComp: FaQuestion, link: "questions" },
    {
      title: t("menu_qa_2"),
      IconComp: FaQuestion,
      link: "questions-management",
    },
    {
      title: t("admin_menu_tickets"),
      IconComp: BsReply,
      flip: true,
      link: "tickets",
    },
    { title: t("users"), IconComp: HiOutlineUsers, link: "users" },
    { title: t("admin_menu_chats"), IconComp: FaRegComments, link: "chats" },
  ];

  const handleClickLink = (link) => {
    setIsDrawerOpen(false);
    router.push(`/admin_dashboard/${link}`);
  };

  const handleExit = () => {
    localStorage.removeItem("token");
    router.replace("/");
  };

  return (
    <>
      <HStack
        display={{ base: "flex", lg: "none" }}
        flexShrink={0}
        px="16px"
        mt="10px"
        h="60px"
        w="100%"
        alignItems="center"
        justifyContent="space-between"
      >
        <SiteLogos />
        <Box
          cursor="pointer"
          display="flex"
          alignItems="center"
          justifyContent="center"
          onClick={() => setIsDrawerOpen(true)}
        >
          <HamburgerIcon />
        </Box>
      </HStack>

      <Drawer
        isOpen={isDrawerOpen}
        placement="left"
        onClose={() => setIsDrawerOpen(false)}
      >
        <DrawerOverlay bg="blackAlpha.600" />
        <DrawerContent
          bg="#3646B3"
          maxW="85%"
          w="338px"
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
            <HStack
              w="100%"
              justifyContent="space-between"
              alignItems="center"
              pr="5px"
              pl="10px"
            >
              <Box>
                <Image src="/bg_admin_dashboard.png" w={"80px"}></Image>
              </Box>
              <Box
                cursor="pointer"
                display="flex"
                alignItems="center"
                justifyContent="center"
                onClick={() => setIsDrawerOpen(false)}
              >
                <CloseIcon />
              </Box>
            </HStack>

            <VStack
              w="100%"
              spacing="5px"
              align="stretch"
              borderRadius="25px"
              p="5px"
              my="10px"
            >
              {menuList.map((item) => (
                <HStack
                  key={item.link}
                  borderRadius="15px"
                  h="44px"
                  px="15px"
                  gap="10px"
                  cursor="pointer"
                  bg={isItemActive(item.link) ? "white" : "#F7F7F71A"}
                  boxShadow={
                    isItemActive(item.link)
                      ? "0px 1.02px 1.02px 0px #0000000D, 0px 3.07px 3.07px 0px #0000000A, 0px 6.14px 3.07px 0px #00000008"
                      : "none"
                  }
                  _hover={{
                    bgColor: isItemActive(item.link) ? "white" : "#3647b318",
                  }}
                  onClick={() => handleClickLink(item.link)}
                >
                  <Icon
                    as={item.IconComp}
                    transform={item.flip ? "scaleX(-1)" : undefined}
                    color="#FFFFFF"
                    fontSize="20px"
                    flexShrink={0}
                  />
                  <Text
                    fontWeight="800"
                    fontFamily="iransans"
                    color={isItemActive(item.link) ? "#3646B3" : "#FFFFFF"}
                    fontSize="16px"
                  >
                    {item.title}
                  </Text>
                </HStack>
              ))}
            </VStack>

            <Box flex="1" minH="0" />

            <VStack w="100%" spacing="6px">
              <HStack
                w="100%"
                borderRadius="10px"
                bgColor="#F7F7F71A"
                justifyContent="space-between"
                alignItems="center"
                gap="5px"
                h="53px"
                px="12px"
                py="7px"
              >
                <Text
                  color="white"
                  textAlign="right"
                  fontWeight="500"
                  fontSize="14px"
                  fontFamily="iransans"
                  noOfLines={1}
                >
                  {dataMe?.data?.data?.first_name}{" "}
                  {dataMe?.data?.data?.last_name}
                </Text>
                <HStack
                  alignItems="center"
                  justifyContent="center"
                  h="28px"
                  border="1px"
                  borderColor="#F96D6F"
                  bgColor="#F96D6F1A"
                  borderRadius="8px"
                  gap="3px"
                  px="6px"
                  flexShrink={0}
                >
                  <StarIcon />
                  <Text
                    color="#F96D6F"
                    fontSize="12px"
                    fontFamily="iransans"
                    fontWeight="600"
                  >
                    {t("senior_moderator")}
                  </Text>
                </HStack>
              </HStack>
              <HStack
                w="100%"
                cursor="pointer"
                borderRadius="10px"
                bgColor="#F7F7F71A"
                justifyContent="center"
                alignItems="center"
                gap="4px"
                h="34px"
                onClick={() => handleExit()}
              >
                <RxExit fontSize="16px" color="#FFFFFF" />
                <Text
                  color="#FFFFFF"
                  textAlign="center"
                  fontWeight="800"
                  fontSize="12px"
                  fontFamily="iransans"
                >
                  {t("sign_out")}
                </Text>
              </HStack>
            </VStack>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default MobileAdminHeader;
