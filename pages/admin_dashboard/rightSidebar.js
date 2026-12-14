import Scores from "@/components/dashboard/scores";
import { baseUrl, baseUrlUser } from "@/components/lib/api";
import {
  Avatar,
  Box,
  Button,
  Card,
  Grid,
  HStack,
  Icon,
  IconButton,
  Image,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Stack,
  Switch,
  Text,
  useDisclosure,
  useToast,
  VStack,
} from "@chakra-ui/react";
import axios from "axios";
import _ from "lodash";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { BsReply } from "react-icons/bs";
import {
  FaCheck,
  FaQuestion,
  FaRegComments,
  FaRegQuestionCircle,
} from "react-icons/fa";
import { GoPencil, GoUpload } from "react-icons/go";
import { HiOutlineUsers } from "react-icons/hi";
import {
  IoCloseOutline,
  IoPencil,
  IoPersonOutline,
  IoPersonSharp,
} from "react-icons/io5";
import { RiChatHistoryLine, RiDashboard3Line } from "react-icons/ri";
import { RxExit } from "react-icons/rx";
import { useTranslation } from "react-i18next";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";

const avatarList = [
  "/p1.png",
  "/p2.png",
  "/p3.png",
  "/p4.png",
  "/p5.png",
  "/p6.png",
  "/p7.png",
];

const patchRequest = (url, { arg }) => {
  return axios.patch(baseUrl + url, arg);
};

const fetchUser = (url) => {
  return axios.get(baseUrlUser + url);
};

const RightSidebar = () => {
  const toast = useToast();
  const { t } = useTranslation();

  const menuList = [
    { title: t("menu_profile"), icon: <RiDashboard3Line />, link: "dashboard" },
    { title: t("menu_qa"), icon: <FaQuestion />, link: "questions" },
    {
      title: t("menu_qa_2"),
      icon: <FaQuestion />,
      link: "questions-management",
    },
    {
      title: t("admin_menu_tickets"),
      icon: <Icon as={BsReply} transform="scaleX(-1)" />,
      link: "tickets",
    },
    { title: t("users"), icon: <HiOutlineUsers />, link: "users" },
    {
      title: t("admin_menu_chats"),
      icon: <FaRegComments />,
      link: "chats",
    },

    // { title: "حسنات", icon: <BsReply />, link: "users" },
  ];

  const {
    data: dataMe,
    isLoading: isLoadingMe,
    mutate: mutateMe,
  } = useSWR(`user/client/my-profile`, fetchUser);

  const { trigger: triggerUpdateProfile, isLoading: isLoadingUpdateProfile } =
    useSWRMutation(`/user/client/update`, patchRequest);

  const { isOpen, onOpen, onClose } = useDisclosure();

  const [type, setType] = useState(false);

  const [activePage, setActivePage] = useState("");
  const [isEdit, setIsEdit] = useState(false);
  const [profileSelected, setProfileSelected] = useState("");
  const [fileSelected, setFileSelected] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [profileUrlImage, setProfileUrlImage] = useState("");
  const [profileSelectedActive, setProfileSelectedActive] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setActivePage(router.asPath);
  }, [router]);

  const getLastPathSegment = (path) => {
    const segments = path.split("/").filter(Boolean);
    return _.last(segments);
  };

  const isItemActive = (link) => getLastPathSegment(activePage) === link;

  const handleClickLink = (link) => {
    router.push(`/admin_dashboard/${link}`);
  };

  const handleClickProfile = () => {
    router.replace("/admin_dashboard/profile");
  };

  const handleClickFollowing = () => {
    router.push(`/admin_dashboard/followings`);
  };
  const handleClickFollower = () => {
    router.push(`/admin_dashboard/followers`);
  };

  const getImageFile = async (url) => {
    const response = await fetch(url); // fetch local image file
    const blob = await response.blob(); // convert to Blob
    const file = new File([blob], "avatar.png", { type: blob.type });
    return file;
  };

  const handleUpload = async () => {
    const formData = new FormData();

    if (fileSelected) {
      // User uploaded file manually
      formData.append("file", fileSelected);
    } else if (profileSelected) {
      // User selected a local avatar
      const file = await getImageFile(profileSelected);
      formData.append("file", file);
    }
    setIsLoading(true);

    const res = await fetch(
      baseUrl +
        "user/general/upload-file?bucket_name=parsaqa&action_type=image",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: formData,
      },
    );
    setIsLoading(false);
    toast({
      position: "top",
      duration: 6000,
      isClosable: true,
      render: () => (
        <Box
          bg="#2EB8B8"
          color="white"
          p={4}
          borderRadius="50px"
          width={"263px"}
        >
          <HStack alignItems={"center"} justifyContent={"center"}>
            <svg
              width="27"
              height="26"
              viewBox="0 0 27 26"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M21.1614 18V11.3333C21.1614 7.24 18.9748 3.81333 15.1614 2.90667V2C15.1614 0.893333 14.2548 0 13.1481 0C12.0414 0 11.1614 0.893333 11.1614 2V2.90667C7.33476 3.81333 5.16143 7.22667 5.16143 11.3333V18L3.42809 19.72C2.58809 20.56 3.17476 22 4.36143 22H21.9214C23.1081 22 23.7081 20.56 22.8681 19.72L21.1614 18ZM13.1481 26C14.6148 26 15.8148 24.8 15.8148 23.3333H10.4814C10.4814 24.0406 10.7624 24.7189 11.2625 25.219C11.7626 25.719 12.4409 26 13.1481 26ZM6.18809 2.97333C6.74809 2.46667 6.76143 1.6 6.2281 1.06667C5.98295 0.822738 5.65261 0.683601 5.30682 0.678626C4.96102 0.67365 4.62682 0.803225 4.37476 1.04C2.04777 3.16142 0.510454 6.0104 0.0147613 9.12C-0.105239 9.93333 0.521428 10.6667 1.34809 10.6667C1.98809 10.6667 2.54809 10.2 2.65476 9.56C3.04769 7.026 4.29427 4.7022 6.18809 2.97333ZM21.9614 1.04C21.4281 0.546667 20.6014 0.56 20.0948 1.06667C19.5614 1.6 19.5881 2.45333 20.1348 2.96C21.9748 4.65333 23.2681 6.96 23.6681 9.54667C23.7614 10.1867 24.3214 10.6533 24.9748 10.6533C25.7881 10.6533 26.4281 9.92 26.2948 9.10667C25.7881 5.94667 24.2281 3.13333 21.9614 1.04Z"
                fill="white"
              />
            </svg>
            <Text
              textShadow="
                0px 1px 3px #00000026,
                0px 5px 5px #00000021,
                0px 11px 7px #00000014,
                0px 20px 8px #00000005,
                0px 31px 9px #00000000
              "
              fontSize={"17px"}
              fontWeight={"800"}
            >
              {t("info_submitted")}
            </Text>
          </HStack>
        </Box>
      ),
    });
    const data = await res.json();
    triggerUpdateProfile({
      username: dataMe?.data?.[0]?.username,
      profile_image_url: data?.data?.file_name,
    });
    onClose();
    setIsEdit(false);
    setPreviewUrl("");
    setProfileSelected("");
    mutateMe();
  };

  const handleExit = () => {
    localStorage.removeItem("token");
    // بعد از خروج از حساب، کاربر به صفحه اصلی هدایت می‌شود
    router.replace("/");
  };

  const handleHome = () => {
    router.replace("/");
  };

  return (
    <VStack
      w={"100%"}
      alignItems={"center"}
      border={"1px"}
      borderRadius={"15px"}
      borderColor={"gray.200"}
      padding={"10px"}
      pt={"10px"}
      bgColor={"#3646B3"}
      height={"calc( 100vh - 30px )"}
    >
      <HStack w={"100%"} justifyContent={"space-between"} mt={"10px"}>
        <Image
          src="/bg_admin_dashboard.png"
          w={"105px"}
          h={"43px"}
          onClick={(e) => handleHome()}
          cursor={"pointer"}
        />
      </HStack>
      {!isEdit && (
        <VStack
          w={"100%"}
          alignItems={"start"}
          padding={"0px"}
          mt={"14px"}
          height={"100%"}
          justifyContent={"space-between"}
        >
          <VStack w={"100%"} gap={"10px"}>
            {menuList?.map((item, index) => (
              <HStack
                position={"relative"}
                cursor={"pointer"}
                onClick={(e) => handleClickLink(item?.link)}
                bgColor={isItemActive(item?.link) ? "white" : "#F7F7F71A"}
                w={"100%"}
                borderRadius={"10px"}
                height={"44px"}
              >
                <IconButton
                  icon={item?.icon}
                  color={isItemActive(item?.link) ? "#3646B3" : "white"}
                  fontSize={"20px"}
                />
                <Text
                  fontWeight={"800"}
                  color={isItemActive(item?.link) ? "#3646B3" : "white"}
                  fontSize={"18px"}
                >
                  {item?.title}
                </Text>
              </HStack>
            ))}
          </VStack>
          <VStack w={"100%"}>
            <HStack
              position={"relative"}
              cursor={"pointer"}
              w={"100%"}
              borderRadius={"10px"}
              bgColor={"#F7F7F71A"}
              justifyContent={"space-between"}
              gap={"5px"}
              height={"53px"}
              alignItems={"center"}
              px={"12px"}
              py={"7px"}
            >
              <Text
                color={"white"}
                textAlign={"center"}
                fontWeight={"500"}
                fontSize={"14px"}
                minW={0}
                noOfLines={1}
              >
                {dataMe?.data?.data?.first_name} {dataMe?.data?.data?.last_name}
              </Text>
              <Box
                as={HStack}
                alignItems={"center"}
                justifyContent={"center"}
                w={"81px"}
                h={"28px"}
                flexShrink={0}
                border={"1px"}
                bgColor={"#F96D6F1A"}
                borderColor={"#F96D6F"}
                borderRadius={"8px"}
              >
                <Icon>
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
                </Icon>
                <Text
                  color={"#F96D6F"}
                  fontSize={"12px"}
                  fontFamily={"iransans"}
                  fontWeight={"600"}
                >
                  {t("senior_moderator")}
                </Text>
              </Box>
            </HStack>
            <HStack
              position={"relative"}
              cursor={"pointer"}
              onClick={(e) => handleExit()}
              w={"100%"}
              borderRadius={"10px"}
              bgColor={"#F7F7F71A"}
              justifyContent={"center"}
              gap={0}
              height={"34px"}
            >
              <IconButton icon={<RxExit />} fontSize={"20px"} />
              <Text
                color={"white"}
                textAlign={"center"}
                fontWeight={"800"}
                fontSize={"10px"}
              >
                {t("sign_out")}
              </Text>
            </HStack>
          </VStack>
        </VStack>
      )}

      <Modal isCentered isOpen={isOpen} onClose={onClose} size={"5xl"}>
        <ModalOverlay
          bg="#3646B380"
          backdropFilter="auto"
          backdropInvert="80%"
          sx={{
            backdropFilter: "blur(30.5px)",
          }}
        />
        <ModalContent borderRadius={"15px"}>
          <ModalBody>
            <HStack h={"100%"} alignItems={"start"}>
              <VStack
                padding={"20px"}
                h={"100%"}
                justifyContent={"space-between"}
                gap={"40px"}
              >
                <Avatar w={"344px"} h={"344px"} src={previewUrl} />
                <Button
                  w={"344px"}
                  bgColor={"#EBEDF8"}
                  color={"#3646B3"}
                  borderRadius={"10px"}
                  h={"48px"}
                  leftIcon={<FaCheck />}
                  onClick={(e) => {
                    setProfileUrlImage(previewUrl);
                    onClose();
                  }}
                >
                  {t("save_to_profile")}
                </Button>
              </VStack>
              <VStack w={"100%"} h={"100%"} justifyContent={"start"}>
                <HStack w={"100%"} padding={"20px"}>
                  <input
                    type="file"
                    id="hiddenFileInput"
                    style={{ display: "none" }}
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];

                      setFileSelected(file);
                      const url = URL.createObjectURL(file);
                      setPreviewUrl(url);
                    }}
                  />
                  <Button
                    bgColor={"#3646B3"}
                    w={"100%"}
                    h={"48px"}
                    leftIcon={<GoUpload />}
                    borderRadius={"10px"}
                    onClick={() =>
                      document.getElementById("hiddenFileInput").click()
                    }
                  >
                    {t("upload_photo")}
                  </Button>
                  <Button
                    bgColor={"#EBEDF8"}
                    w={"100%"}
                    h={"48px"}
                    color={"#3646B3"}
                    leftIcon={<IoPersonSharp />}
                    borderRadius={"10px"}
                    onClick={(e) => {
                      setPreviewUrl(profileSelected);
                    }}
                  >
                    {t("choose_avatar")}
                  </Button>
                </HStack>
                <Grid
                  w="100%"
                  templateColumns="repeat(3, 1fr)"
                  gap={6}
                  h="400px" // set a fixed height or maxHeight
                  overflowY="auto" // allow vertical scroll
                >
                  {avatarList?.map((item) => (
                    <Box
                      w="100%"
                      h="fit-content"
                      borderRadius="full"
                      overflow="visible"
                      boxShadow="
        0px 6px 12px 0px #6969690D,
        0px 22px 22px 0px #6969690A,
        0px 50px 30px 0px #69696908,
        0px 89px 36px 0px #69696903,
        0px 139px 39px 0px #69696900
      "
                      border={profileSelected == item && "4px"}
                      borderColor={profileSelected == item && "#3646B3"}
                      onClick={(e) => setProfileSelected(item)}
                      cursor={"pointer"}
                    >
                      <Avatar
                        w="100%"
                        h="auto"
                        borderRadius="full"
                        src={item}
                      />
                    </Box>
                  ))}
                </Grid>
              </VStack>
            </HStack>
          </ModalBody>
        </ModalContent>
      </Modal>
    </VStack>
  );
};

export default RightSidebar;
