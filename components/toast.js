// toast.jsx
import { Box, HStack, Text, useToast } from "@chakra-ui/react";
import { FaBell } from "react-icons/fa";
import { motion } from "framer-motion";
import { useEffect, useRef } from "react";

// تبدیل Box چاکرا به motion component
const MotionHStack = motion(HStack);

const ErrorIcon = () => (
  <svg
    width="18"
    height="20"
    viewBox="0 0 18 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M4.84308 1.80211C6.8718 0.6007 7.8862 0 9 0C10.1138 0 11.1282 0.6007 13.1569 1.80211L13.8431 2.20846C15.8718 3.40987 16.8862 4.01057 17.4431 5C18 5.98943 18 7.19084 18 9.5937V10.4063C18 12.8092 18 14.0106 17.4431 15C16.8862 15.9894 15.8718 16.5901 13.8431 17.7915L13.1569 18.1979C11.1282 19.3993 10.1138 20 9 20C7.8862 20 6.8718 19.3993 4.84308 18.1979L4.15692 17.7915C2.1282 16.5901 1.11384 15.9894 0.55692 15C5.96046e-08 14.0106 0 12.8092 0 10.4063V9.5937C0 7.19084 5.96046e-08 5.98943 0.55692 5C1.11384 4.01057 2.1282 3.40987 4.15692 2.20846L4.84308 1.80211ZM10 14C10 14.5523 9.5523 15 9 15C8.4477 15 8 14.5523 8 14C8 13.4477 8.4477 13 9 13C9.5523 13 10 13.4477 10 14ZM9 4.25C9.4142 4.25 9.75 4.58579 9.75 5V11C9.75 11.4142 9.4142 11.75 9 11.75C8.5858 11.75 8.25 11.4142 8.25 11V5C8.25 4.58579 8.5858 4.25 9 4.25Z"
      fill="#D03E3E"
    />
  </svg>
);

const CloseIcon = ({ color }) => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
    <path
      d="M1 1L11 11M11 1L1 11"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const useCustomToast = () => {
  const toast = useToast();

  return ({ status, message, ...rest }) =>
    toast({
      status,
      title: message,
      ...rest,
    });
};

export const renderToast = (props) => (
  <ToastContent
    status={props.status}
    message={props.description || props.title}
    onClose={props.onClose}
    duration={props.duration}
  />
);

export const ToastContent = ({ status, message, onClose, duration = 5000 }) => {
  const isError = status === "error";
  const bg = isError ? "#FF000026" : "#38a16962";
  const color = isError ? "#D03E3E" : "#38A169";

  // ذخیره onClose در ref برای جلوگیری از dependency loop
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // تایمر خودکار برای بستن
  useEffect(() => {
    if (duration > 0 && onCloseRef.current) {
      const timer = setTimeout(() => {
        onCloseRef.current();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [duration]);

  const animationVariants = {
    // وضعیت اولیه: بالای viewport و نامرئی
    initial: {
      y: -200, // عدد منفی = بالا
      opacity: 0,
    },
    // وضعیت فعال: با keyframes برای افکت bounce
    animate: {
      y: [-200, 20, 0], // از بالا → 20px پایین‌تر از جای خود → جای نهایی
      opacity: [0, 1, 1],
      transition: {
        duration: 0.8,
        times: [0, 0.7, 1],
        ease: [0.25, 0.1, 0.25, 1],
      },
    },
    // وضعیت خروج: بازگشت به بالا
    exit: {
      y: -200,
      opacity: 0,
      transition: {
        duration: 0.5,
        ease: [0.4, 0, 1, 1],
      },
    },
  };

  return (
    <MotionHStack
      position="relative"
      w="fit-content"
      minW="346px"
      maxW="90vw"
      h="48px"
      bg={bg}
      borderRadius="10px"
      boxShadow="0px 15px 40px 0px #00000013"
      px="40px"
      spacing="8px"
      alignItems="center"
      justifyContent="center"
      // Framer Motion props
      variants={animationVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      backdropFilter="blur(10px)"
    >
      <Box
        position="absolute"
        top="50%"
        transform="translateY(-50%)"
        insetInlineStart="12px"
        onClick={onClose}
        cursor="pointer"
        _hover={{ opacity: 0.7 }}
      >
        <CloseIcon color={color} />
      </Box>

      <Box flexShrink={0}>
        {isError ? <ErrorIcon /> : <FaBell color={color} size={18} />}
      </Box>

      <Text
        color={color}
        fontSize="14px"
        fontWeight="500"
        whiteSpace="nowrap"
        overflow="hidden"
        textOverflow="ellipsis"
        minW={0}
      >
        {message}
      </Text>
    </MotionHStack>
  );
};
