import Scores from "@/components/dashboard/scores";
import { baseUrl } from "@/components/lib/api";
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
import { FaCheck, FaQuestion } from "react-icons/fa";
import { GoPencil, GoUpload } from "react-icons/go";
import {
  IoCloseOutline,
  IoPencil,
  IoPersonOutline,
  IoPersonSharp,
} from "react-icons/io5";
import { RxExit } from "react-icons/rx";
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

const menuList = [
  { title: "سوالات", icon: <IoPersonOutline />, link: "questions" },
  { title: "پاسخ ها", icon: <FaQuestion />, link: "answers" },
  {
    title: "دیدگاه ها",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M11.5 20C13.1811 20 14.8245 19.5308 16.2223 18.6518C17.6202 17.7727 18.7096 16.5233 19.353 15.0615C19.9963 13.5997 20.1646 11.9911 19.8367 10.4393C19.5087 8.88743 18.6991 7.46197 17.5104 6.34315C16.3217 5.22433 14.8071 4.4624 13.1583 4.15372C11.5094 3.84504 9.80036 4.00347 8.24719 4.60897C6.69402 5.21447 5.3665 6.23985 4.43251 7.55544C3.49852 8.87103 3 10.4178 3 12C3 13.3227 3.34 14.5689 3.94444 15.6684L3 20L7.60228 19.1111C8.76961 19.6791 10.0956 20 11.5 20Z"
          stroke="white"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    ),
    link: "comments",
  },
  {
    title: "پسند ها",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M19.3518 12.9526C18.7112 16.1557 16.296 19.1718 12.9071 19.8458C11.2543 20.1749 9.53973 19.9742 8.00759 19.2723C6.47545 18.5703 5.20383 17.4028 4.3738 15.9361C3.54377 14.4694 3.19764 12.7782 3.38469 11.1033C3.57174 9.42845 4.28245 7.85527 5.4156 6.60781C7.7398 4.04786 11.6643 3.34316 14.8674 4.62442"
          stroke="white"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M8.46106 11.6714L11.6642 14.8745L19.3518 6.54633"
          stroke="white"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    ),
    link: "likes",
  },
  // { title: "حسنات", icon: <BsReply />, link: "users" },
];

const patchRequest = (url, { arg }) => {
  return axios.patch(baseUrl + url, arg);
};

const RightSidebar = () => {
  const toast = useToast();

  const {
    data: dataMe,
    isLoading: isLoadingMe,
    mutate: mutateMe,
  } = useSWR(`user/client/me`);

  const { trigger: triggerUpdateProfile, isLoading: isLoadingUpdateProfile } =
    useSWRMutation(`user/client/update`, patchRequest);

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

  const handleClickLink = (link) => {
    router.push(`/dashboard/${link}`);
  };

  const handleClickProfile = () => {
    router.replace("/dashboard/profile");
  };

  const handleClickFollowing = () => {
    router.push(`/dashboard/followings`);
  };
  const handleClickFollower = () => {
    router.push(`/dashboard/followers`);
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
      }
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
          height={"52px"}
          width={"250px"}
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
              اطلاعات ارسال شد.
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
      height={"calc( 100vh - 100px )"}
    >
      <Card
        bgColor={"#F7F7F71A"}
        height={"fit-content"}
        width={"100%"}
        borderRadius={"10px"}
        position={"relative"}
        as={VStack}
        cursor={"pointer"}
      >
        <HStack w={"100%"} justifyContent={"space-between"}>
          <Button
            position={"absolute"}
            top={"10px"}
            right={"10px"}
            bg={"#F9C96D1A"}
            color={"#F9C96D"}
            variant={"outline"}
            borderRadius={"5px"}
            w={"70px"}
            h={"22px"}
            fontSize={"8px"}
            leftIcon={<Image src="/orange_star.png" w={"10px"} h={"10px"} />}
          >
            سطح مبتدی
          </Button>
          <HStack
            position={"absolute"}
            top={"8px"}
            left={"10px"}
            zIndex={9}
            gap={"4px"}
          >
            {isEdit && (
              <Button
                height={"25px"}
                w={"65px"}
                fontSize={"7px"}
                bgColor={"#3646B3"}
                borderRadius={"5px"}
                leftIcon={<FaCheck />}
                onClick={handleUpload}
                isLoading={isLoading}
              >
                ذخیره تغییرات
              </Button>
            )}
            <IconButton
              icon={isEdit ? <IoCloseOutline /> : <GoPencil />}
              bgColor={"#3646B3"}
              height={"25px"}
              minW={"25px"}
              borderRadius={"5px"}
              onClick={(e) => {
                setProfileUrlImage("");
                setPreviewUrl("");
                setProfileSelected("");
                setIsEdit(!isEdit);
              }}
            />
          </HStack>
        </HStack>
        <Box
          border={"5px solid #F9C96D"}
          borderRadius={"100%"}
          mt={"40px"}
          boxShadow="0px 0px 133.2px 2px #F9C96D"
          position={"relative"}
        >
          <Avatar
            height={"109"}
            width={"109"}
            onClick={(e) => handleClickProfile()}
            src={
              profileUrlImage ||
              `https://minio.aiparsa.ir/parsaqa/${dataMe?.data?.[0]?.profile_image_url}`
            }
          />
          {isEdit && (
            <IconButton
              icon={<GoPencil />}
              position={"absolute"}
              left="50%"
              transform="translateX(-50%)"
              bottom={"5px"}
              bgColor={"white"}
              color={"#3646B3"}
              borderRadius={"50%"}
              onClick={onOpen}
            />
          )}
        </Box>
        {/* <Image src="/start.png" position={'absolute'} top={'120px'} onClick={e => handleClickProfile()} /> */}
        <VStack w={"100%"} p={"10px"}>
          <Text
            color={"white"}
            fontSize={"15px"}
            fontWeight={"900"}
            onClick={(e) => handleClickProfile()}
            bgColor={"#3646B3"}
            w={"100%"}
            p={"5px"}
            borderRadius={"5px"}
          >
            {dataMe?.data?.[0]?.first_name} {dataMe?.data?.[0]?.last_name}
          </Text>
          <Text
            fontWeight={"300"}
            fontSize={"10px"}
            color={"white"}
            onClick={(e) => handleClickProfile()}
            bgColor={"#3646B3"}
            w={"100%"}
            p={"5px"}
            borderRadius={"5px"}
          >
            {dataMe?.data?.[0]?.email}
          </Text>
          {isEdit && (
            <VStack w={"100%"}>
              <HStack w={"100%"} justifyContent={"start"}>
                <Switch size="sm" />
                <Text color={"white"} fontSize={"7px"}>
                  نمایش شماره تماس در پروفایل
                </Text>
              </HStack>
              <HStack w={"100%"} justifyContent={"start"}>
                <Switch size="sm" />
                <Text color={"white"} fontSize={"7px"}>
                  نمایش ایمیل در پروفایل
                </Text>
              </HStack>
            </VStack>
          )}
        </VStack>
        {!isEdit && (
          <Box px={"10px"} w={"100%"}>
            <Scores
              subBgColor="#3646B3"
              color="white"
              showDetails1={false}
              bgColor="#3646B3"
              shadow="none"
              padding={"0px"}
              h="fit-content"
            />
          </Box>
        )}
        {!isEdit && (
          <HStack w={"100%"} padding={"10px"}>
            <Button
              bgColor={"#3646B3"}
              fontSize={"10px"}
              w={"100%"}
              onClick={(e) => handleClickFollower()}
            >
              دنبال کننده‌ها
            </Button>
            <Button
              bgColor={"#3646B3"}
              fontSize={"10px"}
              w={"100%"}
              onClick={(e) => handleClickFollowing()}
            >
              دنبال شونده‌ها
            </Button>
          </HStack>
        )}
      </Card>
      {/* <Text fontWeight={'bold'} fontSize={'20px'}>حسن الماسی</Text>
      <Text fontSize={'sm'}>مدیر</Text> */}
      {/* <Text fontSize={'sm'}>آخرین فعالیت: ۳ روز پیش</Text> */}
      {/* <Divider my={'20px'} /> */}
      {!isEdit && (
        <VStack
          w={"100%"}
          alignItems={"start"}
          padding={"0px"}
          mt={"24px"}
          height={"100%"}
          justifyContent={"space-between"}
        >
          <VStack w={"100%"} gap={"10px"}>
            {menuList?.map((item, index) => (
              <HStack
                position={"relative"}
                cursor={"pointer"}
                onClick={(e) => handleClickLink(item?.link)}
                bgColor={
                  getLastPathSegment(activePage) == item?.link
                    ? "white"
                    : "#F7F7F71A"
                }
                w={"100%"}
                borderRadius={"10px"}
              >
                <IconButton
                  icon={item?.icon}
                  color={
                    getLastPathSegment(activePage) == item?.link
                      ? "#3646B3"
                      : "white"
                  }
                  fontSize={"20px"}
                />
                <Text
                  fontWeight={"extrabold"}
                  color={
                    getLastPathSegment(activePage) == item?.link
                      ? "#3646B3"
                      : "white"
                  }
                  fontSize={"10px"}
                >
                  {item?.title}
                </Text>
              </HStack>
            ))}
          </VStack>
          <HStack
            position={"relative"}
            cursor={"pointer"}
            // onClick={(e) => handleClickLink(item?.link)}
            w={"100%"}
            borderRadius={"10px"}
            bgColor={"#F7F7F71A"}
            justifyContent={"center"}
            gap={0}
          >
            <IconButton icon={<RxExit />} fontSize={"20px"} />
            <Text
              color={"white"}
              textAlign={"center"}
              fontWeight={"800"}
              fontSize={"10px"}
            >
              خروج از حساب
            </Text>
          </HStack>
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
                  ذخیره در پروفایل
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
                    آپلود عکس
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
                    انتخاب آواتار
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
