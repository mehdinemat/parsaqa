import { baseUrl, baseUrlUser } from "@/components/lib/api";
import { sanitizeRedirectPath } from "@/components/lib/redirect";
import { ToastContent } from "@/components/toast";
import {
  Box,
  Button,
  Divider,
  HStack,
  Icon,
  Image,
  Input,
  Text,
  VStack,
} from "@chakra-ui/react";
import axios from "axios";
import { AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import Head from "next/head";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/router";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import useSWRMutation from "swr/mutation";

const Lottie = dynamic(() => import("lottie-react"), {
  ssr: false,
});

const postRequest = (url, { arg }) => {
  return axios.post(baseUrlUser + url, arg);
};

const Index = () => {
  const { t } = useTranslation();

  const [toastData, setToastData] = useState(null);

  const searchParams = useSearchParams();
  const router = useRouter();
  const phone = searchParams.get("phone");
  const username = searchParams.get("username");
  const redirect = searchParams.get("redirect");
  const [otp, setOtp] = useState(["", "", "", "", ""]);
  const inputsRef = useRef([]);

  const { register, setValue, getValues, handleSubmit } = useForm();
  const { trigger, isLoading, isMutating } = useSWRMutation(
    "user/auth/login/verify/otp",
    postRequest,
    {
      onSuccess: (data) => {
        if (data?.data?.success) {
          localStorage.setItem("token", data?.data?.data?.access_token);
          if (username) {
            router.replace(sanitizeRedirectPath(redirect));
          } else {
            router.replace("/login/reset_password");
          }
        } else {
          setToastData({ status: "error", message: t("invalid_code") });
        }
      },
    },
  );

  const handleChange = (element, index) => {
    const value = element.value.replace(/\D/, ""); // Only digits
    if (value.length > 1) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Move to next input if filled
    if (value && index < 4) {
      inputsRef.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1].focus();
    }
  };

  const handleAddVerifyCode = (e) => {
    e.preventDefault();
    trigger({
      code: otp?.join(""),
      phone_number: username || phone,
    });
  };

  const handleLoginClick = () => {
    router.push("/");
  };

  const GoArrowLeftIcon = () => (
    <svg
      width="20"
      height="16"
      viewBox="0 0 20 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M1 8L7.75 15L1 8ZM1 8L7.75 1L1 8ZM1 8L12.8125 8L1 8ZM19 8L16.1875 8L19 8Z"
        fill="white"
      />
      <path
        d="M7.75 1L1 8L7.75 15M1 8L12.8125 8M19 8L16.1875 8"
        stroke="white"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  );

  return (
    <Box
      backgroundImage="url('./bg.png')"
      backgroundSize="cover"
      backgroundPosition="center"
      backgroundRepeat="no-repeat"
      height="100vh"
      width="100%"
      bgColor="#FFFFFF"
    >
      <Head>
        <title>
          {t("parsa")} | {t("reset_password")}
        </title>
        <link rel="icon" href="/headerparsalogo2.png" />
      </Head>
      <HStack height={"100%"}>
        <AnimatePresence>
          {toastData && (
            <Box
              position="absolute"
              top="20px"
              left={{ base: "50%", md: "75%" }}
              transform="translateX(-50%)"
              zIndex="30"
            >
              <ToastContent
                status={toastData.status}
                message={toastData.message}
                onClose={() => setToastData(null)}
                duration={toastData.status === "error" ? 6000 : 4000}
              />
            </Box>
          )}
        </AnimatePresence>
        <Box
          w={{ base: "100%", md: "50%" }}
          alignItems={"center"}
          justifyContent={"center"}
          as={HStack}
          position="relative"
        >
          <VStack
            w={"350px"}
            mt={"20px"}
            as={"form"}
            onSubmit={handleAddVerifyCode}
            justifyContent={"center"}
            height={"100%"}
          >
            <HStack
              w={"100%"}
              mb={"30px"}
              position="relative"
              justifyContent="center"
              alignItems="center"
            >
              <Icon
                position="absolute"
                right="-30px"
                width="24"
                height="25"
                cursor="pointer"
                onClick={() => router.push("/forget_password")}
              >
                <svg
                  viewBox="0 0 24 25"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M21.3345 10.7555C21.505 10.7556 21.6737 10.7893 21.8312 10.8547C21.9887 10.92 22.1317 11.0157 22.2522 11.1364C22.3727 11.257 22.4682 11.4002 22.5333 11.5577C22.5985 11.7153 22.6319 11.8841 22.6318 12.0546C22.6317 12.2251 22.598 12.3939 22.5327 12.5514C22.4673 12.7088 22.3716 12.8519 22.251 12.9723C22.1303 13.0928 21.9872 13.1883 21.8296 13.2535C21.6721 13.3186 21.5032 13.3521 21.3327 13.352L21.3345 10.7555ZM19.3776 12.0529L19.3776 10.7546L19.3785 10.7546L19.3776 12.0529ZM10.6907 13.3511C10.3464 13.3511 10.0161 13.2143 9.77268 12.9709C9.52921 12.7274 9.39244 12.3972 9.39244 12.0529C9.39244 11.7086 9.52921 11.3783 9.77268 11.1349C10.0161 10.8914 10.3464 10.7546 10.6907 10.7546L10.6907 13.3511ZM10.6747 10.7546C11.019 10.7546 11.3492 10.8914 11.5927 11.1349C11.8361 11.3783 11.9729 11.7086 11.9729 12.0529C11.9729 12.3972 11.8361 12.7274 11.5927 12.9709C11.3492 13.2143 11.019 13.3511 10.6747 13.3511L10.6747 10.7546ZM1.29838 13.3511C0.954061 13.3511 0.62385 13.2143 0.380384 12.9709C0.136917 12.7274 0.000141072 12.3972 0.000141087 12.0529C0.000141102 11.7086 0.136917 11.3783 0.380384 11.1349C0.62385 10.8914 0.954062 10.7546 1.29838 10.7546L1.29838 13.3511ZM21.3327 13.352L21.3003 13.352L21.3016 10.7555L21.3345 10.7555L21.3327 13.352ZM21.3003 13.352L20.9151 13.352L20.9173 10.7555L21.3016 10.7555L21.3003 13.352ZM20.9151 13.352L20.5309 13.352L20.5326 10.7555L20.9173 10.7555L20.9151 13.352ZM20.5309 13.352L20.1457 13.3515L20.1479 10.7551L20.5326 10.7555L20.5309 13.352ZM20.1457 13.3515L19.7614 13.3511L19.7632 10.7546L20.1479 10.7551L20.1457 13.3515ZM19.7614 13.3511L19.3767 13.3511L19.3785 10.7546L19.7632 10.7546L19.7614 13.3511ZM19.3776 13.3511L10.6907 13.3511L10.6907 10.7546L19.3776 10.7546L19.3776 13.3511ZM10.6747 13.3511L1.29838 13.3511L1.29838 10.7546L10.6747 10.7546L10.6747 13.3511Z"
                    fill="#b5b7dd"
                  />
                  <path
                    d="M12.0681 1.29822L21.232 10.4625C21.4429 10.6734 21.6103 10.9239 21.7245 11.1995C21.8387 11.4752 21.8975 11.7707 21.8975 12.069C21.8975 12.3674 21.8387 12.6628 21.7245 12.9385C21.6103 13.2142 21.4429 13.4646 21.232 13.6756L12.0677 22.8394"
                    stroke="#b5b7dd"
                    stroke-width="2.59647"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </Icon>
              <Image
                cursor={"pointer"}
                onClick={(e) => router.push("/")}
                src="/headerparsalogo2.png"
                width={{ base: "24px", md: "24px" }}
                height={{ base: "34px", md: "34px" }}
              />

              <Image
                cursor={"pointer"}
                onClick={(e) => router.push("/")}
                src="/loginlogo.png"
                width={{ base: "82x", md: "82px" }}
                height={{ base: "34px", md: "34px" }}
              />
            </HStack>
            {/* <Text
              fontSize={{ base: "20px", md: "23px" }}
              color={"#333333"}
              textAlign={"center"}
              w={"327px"}
              mb={"20px"}
            >
              {t("religious")}
            </Text> */}
            {/* <Divider w={"350px"} h={"2px"} bgColor={"#29CCCC"} /> */}
            <Text
              fontSize={{ base: "20px", md: "18px" }}
              my={"10px"}
              fontWeight={"extrabold"}
              color={"#979797"}
              letterSpacing={"-2%"}
              alignItems={"center"}
            >
              {t("login_code")}
            </Text>
            <HStack spacing={3} dir="ltr">
              {otp.map((digit, index) => (
                <Input
                  key={index}
                  type="text"
                  maxLength={1}
                  textAlign="center"
                  height="46px"
                  width="46px"
                  fontSize="2xl"
                  border="1px"
                  borderColor="#B7B7B7"
                  bg="#F7F7F7"
                  value={digit}
                  onChange={(e) => handleChange(e.target, index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  ref={(el) => (inputsRef.current[index] = el)}
                  placeholder="-"
                  _placeholder={{ color: "#000000", opacity: 0.3 }}
                />
              ))}
            </HStack>
            <Button
              w={"100%"}
              leftIcon={<GoArrowLeftIcon />}
              bgColor={"#3646B3"}
              fontSize={{ base: "15px", md: "18px" }}
              borderRadius={"10px"}
              height={"46px"}
              my={"20px"}
              type="submit"
              isLoading={isMutating}
            >
              {t("login")}
            </Button>
          </VStack>
        </Box>
        <Box
          position="relative"
          w="50%"
          h="100%"
          display={{ base: "none", md: "flex" }}
        >
          {/* Base / background image */}
          <Image src="/loginlogo1.jpg" objectFit="cover" w="100%" h="100%" />

          {/* Overlay / centered image */}
          {/* <Image
            src="../../loginlogoqu.png"
            alt="Centered Image"
            position="absolute"
            top="50%"
            left="50%"
            width={"130px"}
            height={"158px"}
            transform="translate(-50%, -50%)"
          /> */}
        </Box>
      </HStack>
    </Box>
  );
};

export default Index;
