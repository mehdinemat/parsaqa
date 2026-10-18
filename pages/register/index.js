import PhoneInput from "@/components/base/PhoneInput";
import { baseUrl, baseUrlUser } from "@/components/lib/api";
import { ToastContent } from "@/components/toast";
import {
  Box,
  Button,
  Checkbox,
  Divider,
  HStack,
  Icon,
  Image,
  Input,
  InputGroup,
  InputRightElement,
  Text,
  VStack,
} from "@chakra-ui/react";
import { yupResolver } from "@hookform/resolvers/yup";
import axios from "axios";
import { AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import Head from "next/head";
import { useRouter } from "next/router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { GoArrowLeft, GoEye, GoEyeClosed } from "react-icons/go";
import useSWRMutation from "swr/mutation";
import * as Yup from "yup";

const Lottie = dynamic(() => import("lottie-react"), {
  ssr: false,
});

const postRequest = (url, { arg }) => {
  return axios.post(baseUrlUser + url, arg);
};

const Index = () => {
  const [phone, setPhone] = useState("");
  const [fullNumber, setFullNumber] = useState("");
  const [phoneValid, setPhoneValid] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { t } = useTranslation();

  const [toastData, setToastData] = useState(null);

  const router = useRouter();

  const validationSchema = Yup.object({
    email: Yup.string().email(t("email_is_wrong")),
    password: Yup.string()
      .required(t("password_required"))
      .min(6, t("password_min")),

    re_password: Yup.string()
      .oneOf([Yup.ref("password"), null], t("password_mismatch"))
      .required(t("re_password_required")),
  });

  const {
    register,
    setValue,
    getValues,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(validationSchema),
    mode: "onChange",
  });

  const { trigger: triggerSend, isLoading: isLoadingSend } = useSWRMutation(
    `user/auth/login/send/otp`,
    postRequest,
  );

  const { trigger, isLoading, isMutating } = useSWRMutation(
    "user/auth/register",
    postRequest,
    {
      onSuccess: (data) => {
        if (data?.data?.success) {
          triggerSend({ phone_number: fullNumber });

          router.push(
            `/two_step_login/verify_code?username=${encodeURIComponent(fullNumber)}`,
          );
        } else {
          setToastData({ status: "error", message: t("phone_already_registered") });
        }
      },
    },
  );
  const handleRegisterUser = (e) => {
    if (!phoneValid) return;
    trigger({ ...e, phone_number: fullNumber , gender:'male' });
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
      height={{ base: "100vh", md: "100vh" }}
      width="100%"
      bgColor="#FFFFFF"
    >
      <Head>
        <title>
          {t("parsa")} | {t("register_page")}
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
            justifyContent={"center"}
            height={"100%"}
            as={"form"}
            onSubmit={handleSubmit(handleRegisterUser)}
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
                onClick={() => router.push("/")}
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
            {/* <Text fontFamily={"morabba"} fontSize={"24px"} fontWeight={"800"}>
              شـبکه اجتماعی پرسش و پاسخ دیـنی
            </Text> */}
            {/* <Text
              fontSize={{ base: "20px", md: "23px" }}
              color={"#333333"}
              textAlign={"center"}
              w={"327px"}
              mb={"20px"}
            >
              {t("religious")}
            </Text> */}
            {/* <Divider w={"350px"} h={"2px"} bgColor={"#ADADAD"} my={"10px"} /> */}
            <Text
              fontSize={{ base: "20px", md: "18px" }}
              mt={"0px"}
              fontWeight={"extrabold"}
              color={"#979797"}
              letterSpacing={"-2%"}
              alignItems={"start"}
              w={"100%"}
            >
              {t("create_an_account")}
            </Text>

            <VStack
              bgColor={"#FFFFFF"}
              py={"8px"}
              borderRadius={"18px"}
              w={"100%"}
            >
              <PhoneInput
                setFullNumber={setFullNumber}
                fullNumber={fullNumber}
                onValidityChange={setPhoneValid}
              />
              {/* <Input
              height={"46px"}
              placeholder={t("first_name")}
              {...register("first_name")}
              sx={{
                "::placeholder": {
                  textAlign: "center", // this line is also needed to target the placeholder itself
                },
              }}
            />
            <p
              style={{
                fontSize: "10px",
                color: "#e4002b",
                width: "100%",
                textAlign: "start",
              }}
            >
              {errors.first_name?.message}
            </p> */}
              {/* <Input
              height={"46px"}
              placeholder={t("last_name")}
              {...register("last_name")}
              sx={{
                "::placeholder": {
                  textAlign: "center", // this line is also needed to target the placeholder itself
                },
              }}
            />
            <p
              style={{
                fontSize: "10px",
                color: "#e4002b",
                width: "100%",
                textAlign: "start",
              }}
            >
              {errors.last_name?.message}
            </p> */}
              {/* <Input
              height={"46px"}
              placeholder={t("username")}
              {...register("username")}
              sx={{
                "::placeholder": {
                  textAlign: "center", // this line is also needed to target the placeholder itself
                },
              }}
            />
            <p
              style={{
                fontSize: "10px",
                color: "#e4002b",
                width: "100%",
                textAlign: "start",
              }}
            >
              {errors.username?.message}
            </p> */}
              <InputGroup mt={"7px"}>
                <Input
                  border={"1px"}
                  borderColor={errors.password ? "#e4002b" : "#B7B7B7"}
                  focusBorderColor={errors.password ? "#e4002b" : undefined}
                  aria-invalid={!!errors.password}
                  bg={"#F7F7F7"}
                  borderRadius={"10px"}
                  h={"40px"}
                  placeholder={t("password")}
                  type={showPassword ? "text" : "password"}
                  {...register("password")}
                  sx={{
                    "::placeholder": {
                      textAlign: "right", // this line is also needed to target the placeholder itself
                      color: "#000000",
                      opacity: 0.3,
                    },
                  }}
                />
                <InputRightElement h={"40px"}>
                  <Icon
                    as={showPassword ? GoEye : GoEyeClosed}
                    onClick={() => setShowPassword(!showPassword)}
                    cursor="pointer"
                    color="#B7B7B7"
                  />
                </InputRightElement>
              </InputGroup>
              <p
                style={{
                  fontSize: "10px",
                  color: "#e4002b",
                  width: "100%",
                  textAlign: "start",
                }}
              >
                {errors.password?.message}
              </p>
              <InputGroup>
                <Input
                  border={"1px"}
                  borderColor={errors.re_password ? "#e4002b" : "#B7B7B7"}
                  focusBorderColor={errors.re_password ? "#e4002b" : undefined}
                  aria-invalid={!!errors.re_password}
                  bg={"#F7F7F7"}
                  borderRadius={"10px"}
                  h={"40px"}
                  placeholder={t("confirm_password")}
                  type={showConfirmPassword ? "text" : "password"}
                  {...register("re_password")}
                  sx={{
                    "::placeholder": {
                      textAlign: "right", // this line is also needed to target the placeholder itself
                      color: "#000000",
                      opacity: 0.3,
                    },
                  }}
                />
                <InputRightElement h={"40px"}>
                  <Icon
                    as={showConfirmPassword ? GoEye : GoEyeClosed}
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    cursor="pointer"
                    color="#B7B7B7"
                  />
                </InputRightElement>
              </InputGroup>
              <p
                style={{
                  fontSize: "10px",
                  color: "#e4002b",
                  width: "100%",
                  textAlign: "start",
                }}
              >
                {errors.re_password?.message}
              </p>
              {/* <Input
              height={"46px"}
              placeholder={t("email")}
              {...register("email")}
              sx={{
                "::placeholder": {
                  textAlign: "center", // this line is also needed to target the placeholder itself
                },
              }}
            />
            <p
              style={{
                fontSize: "10px",
                color: "#e4002b",
                width: "100%",
                textAlign: "start",
              }}
            >
              {errors.email?.message}
            </p> */}
              <HStack w={"100%"}>
                <HStack>
                  <Checkbox
                    sx={{
                      ".chakra-checkbox__control": {
                        width: "20px",
                        height: "20px",
                        borderRadius: "4px",
                      },
                    }}
                  />
                  <Text fontSize={{ base: "15px", md: "18px" }}>
                    {t("remember_me")}
                  </Text>
                </HStack>
              </HStack>

              <Button
                w={"100%"}
                leftIcon={<GoArrowLeftIcon />}
                height={"49px"}
                mt={"20px"}
                type="submit"
                isLoading={isMutating}
                bgColor={"#3646B3"}
                fontSize={{ base: "15px", md: "18px" }}
                borderRadius={"10px"}
              >
                {t("register_button")}
              </Button>
              <HStack
                w={"100%"}
                alignItems={"start"}
                onClick={(e) => router.push("/login")}
                mt={"10px"}
              >
                {/* <Text>{t("have_account")}</Text> */}
                <Text
                  color={"#29CCCC"}
                  cursor={"pointer"}
                  fontWeight={"extrabold"}
                  fontSize={"16px"}
                  w={"100%"}
                  textAlign={"end"}
                >
                  {t("log_in_to_your_account")}
                </Text>
              </HStack>
            </VStack>
            {/* <Button
              w={"100%"}
              height={"46px"}
              variant={'outline'}
              colorScheme="teal"
              onClick={e => router.push("/login")}
            >
              ثبت نام
            </Button> */}
            {/* <Button
                variant={"outline"}
                w={"100%"}
                rightIcon={<IoLogoGoogle />}
                height={"46px"}
              >
                ورود با حساب گوگل
              </Button> */}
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
            src="/loginquestion.png"
            alt="Centered Image"
            position="absolute"
            top="50%"
            left="50%"
            width={"262px"}
            height={"369px"}
            transform="translate(-50%, -50%)"
          /> */}
        </Box>
      </HStack>
    </Box>
  );
};

export default Index;
