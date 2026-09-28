import {
  Avatar,
  Box,
  Center,
  Collapse,
  HStack,
  Text,
  Tooltip,
  VStack,
} from "@chakra-ui/react";
import { memo, useEffect, useRef, useState, useLayoutEffect } from "react";
import { FiChevronDown } from "react-icons/fi";
import { GoPencil } from "react-icons/go";
import { IoListOutline } from "react-icons/io5";
import { PiBookmarkSimpleFill } from "react-icons/pi";
import { RxExit } from "react-icons/rx";
import useSWR from "swr";
import { baseUrlUser } from "@/components/lib/api";
import axios from "axios";

const fetchUser = (url) => {
  return axios.get(baseUrlUser + url);
};

const DividerLine = () => (
  <svg
    width="22"
    height="2"
    viewBox="0 0 22 2"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M1 1H21"
      stroke="#3646B3"
      strokeOpacity="0.2"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const DEFAULT_BIO =
  "لورم ایپسوم متن ساختگی با تولید سادگی از صنعت چاپ، و با استفاده از طراحان گرافیــک اســت،";

// هوک تشخیص truncate شدن متن
const useIsTruncated = (deps = []) => {
  const ref = useRef(null);
  const [isTruncated, setIsTruncated] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const checkTruncation = () => {
      // تلورانس ۱ پیکسلی برای رفع اختلاف زیرپیکسلی مرورگر
      setIsTruncated(el.scrollWidth > el.clientWidth + 1);
    };

    // چک اولیه بعد از اطمینان از لود شدن فونت
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(checkTruncation);
    } else {
      checkTruncation();
    }

    // گوش‌دادن به تغییر اندازه‌ی خودِ المان (نه فقط پنجره)
    const resizeObserver = new ResizeObserver(checkTruncation);
    resizeObserver.observe(el);

    return () => resizeObserver.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return [ref, isTruncated];
};
const UserInfoCard = ({
  onEditProfile,
  onLogout,
  onActivities,
  onBookmarks,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  // ✅ اضافه شد: خود کامپوننت dataMe را fetch می‌کند
  const { data: dataMe } = useSWR(`user/client/my-profile`, fetchUser);

  const user = dataMe?.data?.data || dataMe?.data?.[0];

  const profileImage = user?.profile_image_url
    ? `https://minio.aiparsa.ir/parsaqa/${user.profile_image_url}`
    : "/avatar-2.jpg";

  const menuItems = [
    {
      title: "فعالیت‌ها",
      icon: <IoListOutline />,
      color: "#3646B3",
      onClick: () => onActivities && onActivities(),
    },
    {
      title: "ذخیره‌ها",
      color: "#3646B3",
      icon: <PiBookmarkSimpleFill />,
      onClick: () => onBookmarks && onBookmarks(),
    },
    {
      title: "ویرایش پروفایل",
      icon: <GoPencil />,
      color: "#3646B3",
      onClick: onEditProfile,
    },
    {
      title: "خروج از حساب",
      icon: <RxExit />,
      color: "#B33638",
      onClick: onLogout,
    },
  ];

  const handleItemClick = (item) => {
    setIsOpen(false);
    item.onClick();
  };

  const [nameRef, isNameTruncated] = useIsTruncated([
    user?.first_name,
    user?.last_name,
  ]);
  const [usernameRef, isUsernameTruncated] = useIsTruncated([user?.username]);

  return (
    <Box
      w={{ base: "100%", md: "224px" }}
      maxW="100%"
      bgColor="#3646B31A"
      borderRadius="20px"
      overflow="hidden"
    >
      <VStack
        cursor="pointer"
        onClick={() => setIsOpen((prev) => !prev)}
        spacing={0}
        alignItems="stretch"
        w="100%"
        px="14px"
        pt="14px"
        pb={{ base: "5px", md: "14px" }}
      >
        <HStack spacing="10px" alignItems="center" w="100%">
          <Avatar
            src={profileImage}
            boxSize={{ base: "74px", md: "57px" }}
            borderWidth="2px"
            borderColor="#F9C96D"
            flexShrink={0}
          />
          <VStack
            alignItems="start"
            spacing="2px"
            flex="1"
            minW={0}
            textAlign="start"
          >
            <Tooltip
              label={`${user?.first_name || "نام و نام خانوداگی"} ${user?.last_name || ""}`}
              placement="top"
              hasArrow
              openDelay={300}
              isDisabled={!isNameTruncated}
            >
              <Text
                ref={nameRef}
                fontSize={{ base: "19px", md: "15px" }}
                fontWeight="900"
                fontFamily="iransans"
                color="#000000"
                lineHeight="1.4"
                isTruncated
                maxW="100%"
              >
                {user?.first_name || "نام و نام خانوادگی"}{" "}
                {user?.last_name || ""}
              </Text>
            </Tooltip>

            <Tooltip
              label={`${user?.username || "نام کاربری"}`}
              placement="top"
              hasArrow
              openDelay={300}
              isDisabled={!isUsernameTruncated}
            >
              <Text
                ref={usernameRef}
                fontSize={{ base: "11px", md: "10px" }}
                fontWeight="400"
                fontFamily="iransans"
                color="#3646B3"
                lineHeight="1.4"
                isTruncated
                maxW="100%"
                dir={"ltr"}
              >
                @{user?.username || "username"}
              </Text>
            </Tooltip>
          </VStack>
          {/* <Box
            color="#3646B3"
            fontSize="18px"
            display="flex"
            flexShrink={0}
            transform={isOpen ? "rotate(180deg)" : "rotate(0deg)"}
            transition="transform 0.3s ease"
          >
            <FiChevronDown />
          </Box> */}
        </HStack>
      </VStack>

      <Collapse
        in={isOpen}
        animateOpacity
        transition={{
          enter: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
          exit: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
        }}
      >
        <VStack
          alignItems="stretch"
          w="100%"
          px="14px"
          pt="4px"
          pb="14px"
          spacing="10px"
        >
          <Text
            fontSize="10px"
            fontWeight="500"
            fontFamily="iransans"
            color="#000000"
            lineHeight="178%"
            textAlign="start"
          >
            {user?.bio || DEFAULT_BIO}
          </Text>

          {menuItems.map((item, index) => (
            <HStack
              key={index}
              cursor="pointer"
              alignItems="center"
              spacing="8px"
              w="100%"
              height="40px"
              borderRadius="10px"
              px="8px"
              _hover={{ bgColor: "#3646B314" }}
              transition="background 0.2s ease"
              onClick={() => handleItemClick(item)}
            >
              <Box color={item.color} fontSize="18px" display="flex">
                {item.icon}
              </Box>
              <Text
                fontSize="12px"
                fontWeight="600"
                fontFamily="iransans"
                color={item.color}
              >
                {item.title}
              </Text>
            </HStack>
          ))}
        </VStack>
      </Collapse>

      {/* خط جداکننده: در حالت بسته پایین باکس، در حالت باز زیر همه آیتم‌ها */}
      <Center
        pb="12px"
        cursor="pointer"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <DividerLine />
      </Center>
    </Box>
  );
};

export default memo(UserInfoCard);
