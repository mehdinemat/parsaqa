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
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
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
  Textarea,
  useDisclosure,
  useToast,
  VStack,
} from "@chakra-ui/react";
import axios from "axios";
import _ from "lodash";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { CiCamera } from "react-icons/ci";
import { FaCheck, FaQuestion } from "react-icons/fa";
import { GoPencil, GoUpload } from "react-icons/go";
import {
  IoCheckmark,
  IoCloseOutline,
  IoListOutline,
  IoPencil,
  IoPersonOutline,
  IoPersonSharp,
  IoSendSharp,
} from "react-icons/io5";
import { RxExit } from "react-icons/rx";
import { TbCameraFilled } from "react-icons/tb";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import { LuUserPen } from "react-icons/lu";
import { BsPostcardFill } from "react-icons/bs";
import { MdOutlineEmail } from "react-icons/md";
import { RiLockPasswordFill } from "react-icons/ri";
import { SiComma } from "react-icons/si";
import { IoMdClose } from "react-icons/io";
import { PiBookmarkSimpleBold, PiBookmarkSimpleFill } from "react-icons/pi";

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
  { title: "فعالیت ها", icon: <IoListOutline />, link: "activities" },
  { title: "ذخیره ها", icon: <PiBookmarkSimpleFill />, link: "bookmarks" },
 
  // { title: "حسنات", icon: <BsReply />, link: "users" },
];

const patchRequest = (url, { arg }) => {
  return axios.patch(baseUrlUser + url, arg);
};

const fetchUser= (url )=>{
  return axios.get(baseUrlUser + url)
}

const RightSidebar = () => {
  const toast = useToast();

  const {
    data: dataMe,
    isLoading: isLoadingMe,
    mutate: mutateMe,
  } = useSWR(`user/client/my-profile` , fetchUser);

  const { trigger: triggerUpdateProfile, isLoading: isLoadingUpdateProfile } =
    useSWRMutation(`user/client/update-my-profile`, patchRequest);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isOpen: isOpenUpgrade, onOpen: onOpenUpgrade, onClose: onCloseUpgrade } = useDisclosure();
  const { isOpen: isOpenProfile, onOpen: onOpenProfile, onClose: onCloseProfile } = useDisclosure();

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

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      first_name: "",
      last_name: "",
      username: "",
      email: "",
      phone: "",
    },
  });

  useEffect(() => {
    if (dataMe?.data?.[0]) {
      const user = dataMe.data[0];
      reset({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        username: user.username || "",
        email: user.email || "",
        phone: user.phone || "",
      });
    }
  }, [dataMe, reset]);

  const onSubmitProfile = async (formData) => {
    await triggerUpdateProfile({
      username: formData.username,
      first_name: formData.first_name,
      last_name: formData.last_name,
      email: formData.email,
      phone: formData.phone,
    });
    onCloseProfile();
    mutateMe();
  };

  useEffect(() => {
    setActivePage(router.asPath);
  }, [router]);

  const getLastPathSegment = (path) => {
    const segments = path.split("/").filter(Boolean);
    console.log()
    return _.last(segments)?.split("?")?.[0]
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

  const handleUpload = async (form) => {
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
    console.log(form)
     await triggerUpdateProfile({
      username: form.username,
      first_name: form.first_name,
      last_name: form.last_name,
      email: form.email,
      phone: form.phone,
      profile_image_url:data?.data?.file_name
    });
    onCloseProfile();
    mutateMe();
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
        p={'8px'}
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
           مبتدی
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
                onClick={onOpenProfile}
              // onClick={(e) => {
              //   setProfileUrlImage("");
              //   setPreviewUrl("");
              //   setProfileSelected("");
              //   setIsEdit(!isEdit);
              // }}
            />
          </HStack>
        </HStack>
        <HStack alignItems={'center'} justifyContent={'center'} height={'100%'} mt={'40px'}>
          <Box
          border={"5px solid #F9C96D"}
          borderRadius={"100%"}
          boxShadow="0px 0px 133.2px 2px #F9C96D"
          position={"relative"}
        >
          <Avatar
            height={"57px"}
            width={"57px"}
          
            src={
              profileUrlImage ||
              dataMe?.data?.data?.profile_image_url ?`https://minio.aiparsa.ir/parsaqa/${dataMe?.data?.data?.profile_image_url}` : '/avatar.png'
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
        {console.log(dataMe)}
       <VStack color={'white'} gap={'2px'} fontFamily={'iransans'} w={'100%'} height={'100%'} alignItems={'start'} justifyContent={'center'}>
         <Text fontSize={'13px'} fontWeight={'900'}>{dataMe?.data?.data?.first_name} {dataMe?.data?.data?.last_name}</Text>
        <Text fontSize={'9px'} fontWeight={'300'}>{dataMe?.data?.data?.email}</Text>
       </VStack>
        </HStack>
        <Text color={'white'} fontSize={'8px'} fontFamily={'iransans'} mt={'10px'}>لورم ایپسوم متن ساختگی با تولید سادگی از صنعت چاپ، و با استفاده از طراحان گرافیــک اســت،</Text>
        {/* <Image src="/start.png" position={'absolute'} top={'120px'} onClick={e => handleClickProfile()} /> */}
        <VStack w={"100%"} p={"10px"}>
         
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
          {/* <Box as={Stack} w={'100%'} minH={'32px'} bgColor={'#FFFFFF4D'} alignItems={'center'} justifyContent={'center'} borderRadius={'10px'} cursor={'pointer'} onClick={onOpenUpgrade}>
            <Text color={'white'} fontSize={'9px'} fontFamily={'iransans'} fontWeight={'800'}>درخواست ارتقای سطح کاربری</Text>
          </Box>
         */}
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
                    ? "#F8C86D"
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
            <IconButton icon={<RxExit />} fontSize={"15px"} />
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

      <Modal isCentered isOpen={isOpenUpgrade} onClose={onCloseUpgrade} size={"2xl"}>
        <ModalOverlay bg="#3646B380" backdropFilter="auto" backdropInvert="80%" sx={{ backdropFilter: "blur(30.5px)" }} />
        <ModalContent borderRadius={"15px"}>
          <ModalHeader fontFamily={"iransans"}>درخواست ارتقای سطح کاربری</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={"16px"} w={"100%"}>
              <HStack justifyContent={"space-between"} w={"100%"}>
                <Box w={"48%"} bgColor={"#F3F3F3"} borderRadius={"10px"} p={"12px"}>
                  <Text fontFamily={"iransans"} fontSize={"12px"} fontWeight={"700"}>عنوان اول</Text>
                </Box>
                <Box w={"48%"} bgColor={"#F3F3F3"} borderRadius={"10px"} p={"12px"}>
                  <Text fontFamily={"iransans"} fontSize={"12px"} fontWeight={"700"}>عنوان دوم</Text>
                </Box>
              </HStack>
              <VStack alignItems={"start"} w={"100%"} spacing={"4px"}>
                <Text fontFamily={"iransans"} fontSize={"12px"} fontWeight={"700"}>متن توضیحات</Text>
                <Textarea placeholder="متن خود را وارد کنید..." fontFamily={"iransans"} fontSize={"14px"} />
              </VStack>
              <HStack w={"100%"}>
                <Button bgColor={"#3646B3"} color={"white"} borderRadius={"10px"} fontFamily={"iransans"} mr={"auto"}>ارسال</Button>
              </HStack>
            </VStack>
          </ModalBody>
        </ModalContent>
      </Modal>

      <Modal isCentered isOpen={isOpenProfile} onClose={onCloseProfile} size={"md"}>
        <ModalOverlay
        
        />
        <ModalContent borderRadius={"15px"} bgColor={'#FFFFFFBF'}  boxShadow={"0px 33px 72px 0px #0000001A, 0px 132px 132px 0px #00000017, 0px 296px 178px 0px #0000000D, 0px 526px 210px 0px #00000003, 0px 822px 230px 0px #00000000"}
 backdropFilter={"blur(15px)"}>
          {/* <ModalHeader fontFamily={"iransans"}></ModalHeader> */}
          <ModalCloseButton />
          <Box as="form" onSubmit={handleSubmit(handleUpload)}>
            <ModalBody                  
             >
              <VStack spacing={"16px"} w={"100%"} position={'relative'}>
                <Box position={'relative'} w={'175px'} h={'175px'} borderRadius={'full'} overflow={'hidden'}>
                  <Box position={'absolute'} bottom={'0px'} left={'0px'} right={'0px'} h={'35px'}    filter={"blur(3px)"} zIndex={'999'} bgGradient={"linear(0deg, rgba(54, 71, 179, 0.8) 15.25%, rgba(120, 127, 173, 0.23) 100%)"} />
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
<Icon fontSize={'25px'} color={'white'} position={'absolute'} left={'50%'} transform={'translateX(-50%)'} bottom={'6px'} zIndex={9999} cursor={'pointer'}  onClick={() =>
                      document.getElementById("hiddenFileInput").click()
                    }>
  <TbCameraFilled/>
</Icon>
<Avatar
  height={'100%'}
  width={'100%'}
  borderWidth={'6px'}
  borderColor={'#F9C96D'}
  src={
    previewUrl ||
    (dataMe?.data?.data?.profile_image_url ? `https://minio.aiparsa.ir/parsaqa/${dataMe?.data?.data?.profile_image_url}` : '/avatar.png')
  }
/>
                </Box>
                <Stack w={'100%'} alignItems={'start'} justifyContent={'start'} fontFamily={'iransans'}>
                <Text color={'#3646B3'} fontSize={'10px'} fontWeight={'900'} fontFamily={'iransans'}>مشخصات فردی</Text>

                 <InputGroup>
                  <Box w={"100%"}>
                  
                    <Box
                      as={Input}
                      textIndent={'20px'}
                      {...register("first_name", {
                        required: "نام الزامی است",
                      })}
                      placeholder="نام و نام خانوادگی"
                      bgColor={"#F3F3F3"}
                      borderRadius={"10px"}
                      p={"12px"}
                      w={"100%"}
                      border={"none"}
                      fontFamily={"iransans"}
                      fontSize={"12px"}
                      _focus={{ outline: "none" }}
                      boxShadow={"0px 33px 72px 0px #0000001A, 0px 132px 132px 0px #00000017, 0px 296px 178px 0px #0000000D, 0px 526px 210px 0px #00000003, 0px 822px 230px 0px #00000000"}
                      backdropFilter={"blur(15px)"}
                    />
                    {errors.first_name && (
                      <Text color="red" fontSize={"10px"} mt={"2px"}>
                        {errors.first_name.message}
                      </Text>
                    )}
                  </Box>
                  <InputLeftElement>
                  <LuUserPen/></InputLeftElement>
                  </InputGroup>
                
               <InputGroup>
                <Box w={"100%"}>
                
                  <Box
                    as={Input}
                    textIndent={'20px'}
                    {...register("username", {
                      required: "نام کاربری الزامی است",
                    })}
                    placeholder="نام کاربری"
                    bgColor={"#F3F3F3D9"}
                    borderRadius={"10px"}
                    p={"12px"}
                    w={"100%"}
                    height={'39px'}
                    border={"none"}
                    fontFamily={"iransans"}
                    fontSize={"12px"}
                    _focus={{ outline: "none" }}
                    boxShadow={"0px 33px 72px 0px #0000001A, 0px 132px 132px 0px #00000017, 0px 296px 178px 0px #0000000D, 0px 526px 210px 0px #00000003, 0px 822px 230px 0px #00000000"}
                    backdropFilter={"blur(15px)"}
                  />
                  {errors.username && (
                    <Text color="red" fontSize={"10px"} mt={"2px"}>
                      {errors.username.message}
                    </Text>
                  )}
                </Box>
                 <InputLeftElement>
                  <BsPostcardFill/></InputLeftElement>
                </InputGroup>

                <InputGroup>
                <Box w={"100%"}>              
                  <Box
                    as="input"
                    textIndent={'20px'}
                    {...register("email", {
                      required: "ایمیل الزامی است",
                      pattern: {
                        value: /^\S+@\S+$/i,
                        message: "ایمیل نامعتبر است",
                      },
                    })}
                    placeholder="ایمیل"
                    bgColor={"#F3F3F3D9"}
                    borderRadius={"10px"}
                    p={"12px"}
                    height={'39px'}
                    w={"100%"}
                    border={"none"}
                    fontFamily={"iransans"}
                    fontSize={"12px"}
                    _focus={{ outline: "none" }}
                    boxShadow={"0px 33px 72px 0px #0000001A, 0px 132px 132px 0px #00000017, 0px 296px 178px 0px #0000000D, 0px 526px 210px 0px #00000003, 0px 822px 230px 0px #00000000"}
                    backdropFilter={"blur(15px)"}
                  />
                  {errors.email && (
                    <Text color="red" fontSize={"10px"} mt={"2px"}>
                      {errors.email.message}
                    </Text>
                  )}
                </Box>
               <InputLeftElement>
                  <MdOutlineEmail/></InputLeftElement>
                </InputGroup>
               

                <InputGroup>
                 <InputLeftElement>
                  <SiComma/></InputLeftElement>
                <Textarea bgColor={'white'} borderRadius={'10px'}  placeholder={'بیوگرافی'}   boxShadow={"0px 33px 72px 0px #0000001A, 0px 132px 132px 0px #00000017, 0px 296px 178px 0px #0000000D, 0px 526px 210px 0px #00000003, 0px 822px 230px 0px #00000000"}
                      backdropFilter={"blur(15px)"} textIndent={'20px'}/>
                      
                </InputGroup>

                </Stack>

                   {/* <Stack w={'100%'} alignItems={'start'} justifyContent={'start'} fontFamily={'iransans'}>
                     <Text color={'#3646B3'} fontSize={'10px'} fontWeight={'900'} fontFamily={'iransans'}>امنیت</Text>

                      <InputGroup>
                      <Box w={"100%"}>  
                  <Box
                    as="input"
                    {...register("bio", {
                      required: "نام کاربری الزامی است",
                    })}
                    textIndent={'20px'}
                    bgColor={"#F3F3F3D9"}
                    borderRadius={"10px"}
                    p={"12px"}
                    w={"100%"}
                    height={'39px'}
                    border={"none"}
                    fontFamily={"iransans"}
                    fontSize={"12px"}
                    _focus={{ outline: "none" }}
                    boxShadow={"0px 33px 72px 0px #0000001A, 0px 132px 132px 0px #00000017, 0px 296px 178px 0px #0000000D, 0px 526px 210px 0px #00000003, 0px 822px 230px 0px #00000000"}
                    backdropFilter={"blur(15px)"}
                  />
                  {errors.bio && (
                    <Text color="red" fontSize={"10px"} mt={"2px"}>
                      {errors.bio.message}
                    </Text>
                  )}
                </Box>
                 <InputLeftElement>
                  <RiLockPasswordFill/></InputLeftElement>
                </InputGroup>
                   </Stack> */}

                   <HStack w={'100%'} justifyContent={'space-between'} fontFamily={'iransans'}>
                    <Button leftIcon={<IoMdClose fontSize={'20px'}/>}  boxShadow="0px 6.06px 11.36px 0px #0000001C" w={'100%'} borderRadius={'15px'} h={'39px'} bgColor={'#3646B333'} color={'#3646B3'} fontSize={'12px'}fontWeight={'800'} onClick={onCloseProfile}>حذف تغییرات</Button>
                    <Button leftIcon={<IoCheckmark fontSize={'20px'}/>} boxShadow="0px 6.06px 11.36px 0px #0000001C" w={'100%'} borderRadius={'15px'} h={'39px'} bgColor={'#3646B3'} fontSize={'12px'}fontWeight={'800'} type="submit"   isLoading={isSubmitting || isLoadingUpdateProfile}>ذخیره</Button>
                   </HStack>

              </VStack>
            </ModalBody>
        
          </Box>
        </ModalContent>
      </Modal>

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
