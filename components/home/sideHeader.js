import { Avatar, Box, Button, chakra, HStack, Icon, IconButton, Image, Input, InputGroup, InputRightElement, Menu, MenuButton, MenuItem, MenuList, Stack, Text, useBreakpointValue } from "@chakra-ui/react";
import { useTranslation } from "react-i18next";
import { CiSearch } from "react-icons/ci";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/router";
import { TfiClose } from "react-icons/tfi";
import { IoIosArrowDown } from "react-icons/io";

import MobileSideHeader from "./mobileSideHeader";

const menuList = [
  { titleKey: "menu_home", en: "ai" },
  { titleKey: "menu_about", en: "aboutus" },
  { titleKey: "menu_features", en: "features" },
  { titleKey: "menu_resources", en: "resources" },
  { titleKey: "menu_questions", en: "questions" },
  { titleKey: "menu_contacts", en: "contacts" },
];
const SideHeader = ({
  showMenu,
  menuDefault,
  showInput,
  setShowInput,
  inputRef,
  registerSearch,
  handleClickSearch,
  isUserLogin,
  dataMe,
  isOpen2,
  setIsOpen2,
  handleExit,
  scrollToSection,
}) => {
  

const MotionMenuList = chakra(motion(MenuList));

const slidesToShow = useBreakpointValue({ base: 1, md: 2, lg: 4 });

  const MotionBox1 = motion.div

   const { t } = useTranslation();

   const router = useRouter()

  const { locale, asPath } = router;

  return (
    (showMenu || menuDefault) && (
      <Box
        as={Stack}
        position="fixed" // 👈 Make it fixed
        top={0}
        left={0}
        zIndex={999} // 👈 Ensure it stays on top
        width="100%"
        height={{ base: "60px", md: "80px" }}
        alignItems={"center"}
        justifyContent={"center"}
        bg="#FFFFFF00" // 👈 semi-transparent background
        backdropFilter="blur(38.2px)" // 👈 blur effect
        p={2}
        px={{ base: 0, mode: 4 }}
        sx={{
          backdropFilter: "blur(20px)",
          boxShadow: "0px 55px 200px 0px #0000000D",
        }}
      >
        <HStack
          // maxW="container.xl"
          display={{ base: "flex", md: "flex" }}
          justifyContent={"space-between"}
          px={slidesToShow  ? '10px':"100px"}
          backdropFilter="blur(7px)"
          bgColor="#FFFFFF00"
          height="100px"
          w="100%"
          position="relative"
          alignItems="center"
        >
          <HStack
            // maxW="container.xl"
            justifyContent={"space-between"}
             px={slidesToShow == 1? '20px':"100px"}
  backdropFilter="blur(7px)"
  bgColor="#FFFFFF00"
  height="100px"
  w={"100%"}
  position="relative"
  alignItems="center"
          >
            <HStack>
              <Image
                src="/headerparsalogo2.png"
                width={{ base: "16px", md: "29px" }}
                height={{ base: "23px", md: "42px" }}
                ml={"5px"}
                onClick={(e) => router.push("/")}
                cursor={"pointer"}
              />
              <Image
                src="/headerlogo2.png"
                width={{ base: "56px", md: "100px" }}
                height={{ base: "23px", md: "41px" }}
                onClick={(e) => router.push("/")}
                cursor={"pointer"}
              />
             <Menu marginRight={{ base: "5px", md: "20px" }}>
                        <MenuButton
                          zIndex={9999}
                          px={4}
                          py={2}
                          transition="all 0.2s"
                          _hover={{
                            backdropFilter: "blur(12.8px)",
                            boxShadow: `
                  0px 3px 7px 0px #0000000D,
                  0px 12px 12px 0px #0000000A,
                  0px 28px 17px 0px #00000008,
                  0px 50px 20px 0px #00000003,
                  0px 77px 22px 0px #00000000
                `,
                          }}
                          borderRadius={"15px"}
                        >
                          <HStack color="white">
                            <Text fontSize="20px" color={'#3646B3'}>
                              {locale == "en"
                                ? t("header_english")
                                : locale == "fa"
                                  ? t("header_persian")
                                  : locale == "ar" && t("header_arabic")}
                            </Text>
                            <IoIosArrowDown width="12px" fontSize="12px" color="#3646B3"/>
                          </HStack>
                        </MenuButton>
                        <MenuList >
                          <MenuItem onClick={() => router.push("/", "/", { locale: "en" })}>
                            {t("header_english")}
                          </MenuItem>
                          <MenuItem onClick={() => router.push("/", "/", { locale: "ar" })}>
                            {t("header_arabic")}
                          </MenuItem>
                          <MenuItem onClick={() => router.push("/", "/", { locale: "fa" })}>
                            {t("header_persian")}
                          </MenuItem>
                        </MenuList>
                      </Menu>
            </HStack>


              <HStack gap={'40px'} position="absolute"
    left="50%"
    transform="translateX(-50%)" display={slidesToShow == 1 ? 'none':'flex'}>
                      {
                        menuList?.map((item)=>(
                          <Text color={'#3646B3'} fontFamily={'iransans'} fontWeight={'400'} fontSize={'20px'} cursor={'pointer'} _hover={{borderBottom:'1px solid #3646B3'}} onClick={() => scrollToSection(item?.en)}>{item?.title}</Text>
                        ))
                      }
                    </HStack>

          </HStack>

          <HStack
            gap={"40px"}
            position="absolute"
            left="50%"
            transform="translateX(-50%)"
            dir={locale === "en" ? "ltr" : "rtl"}
            display={slidesToShow == 1 ? 'none':'flex'}
          >
            {menuList?.map((item) => (
              <Text
                color={"#3646B3"}
                fontFamily={"iransans"}
                fontWeight={"400"}
                fontSize={"20px"}
                cursor={"pointer"}
                _hover={{ borderBottom: "1px solid #3646B3" }}
                onClick={() => scrollToSection(item?.en)}
              >
                {t(item?.titleKey)}
              </Text>
            ))}
          </HStack>

          <HStack>
            <Box
              position="relative"
              cursor="pointer"
              borderRadius={{ base: "10px", md: "15px" }}
              overflow="hidden"
              role="group"
              ml={"10px"}
              h={{ base: "30px", md: "60px" }}
              alignItems={"center"}
              justifyContent={"center"}
              onClick={(e) => router.push("/new_question")}
            >
              <Box
                position="absolute"
                top={0}
                left={0}
                width="0" // default: no background
                height="100%"
                bgColor="#EBEDF8"
                transition="width 0.4s ease" // collapse smoothly on leave
                _groupHover={{
                  width: "100%", // appear instantly on hover
                  transition: "none", // no animation on hover enter
                }}
                zIndex={0}
              />
              <Button
                color={"#3646B3"}
                borderRadius={"10px"}
                h={{ base: "30px", md: "60px" }}
              >
                {t("ask_your_question")}
              </Button>
            </Box>
            {/* <Box height="60px" display="flex" alignItems="center" ml={"0px"}>
                {!showInput ? (
                  <Icon
                    as={CiSearch}
                    color={"#3646B3"}
                    fontSize={{ base: "20px", md: "29px" }}
                    style={{ marginLeft: "20px", cursor: "pointer" }}
                    onClick={() => setShowInput(true)}
                  />
                ) : (
                  <InputGroup
                    width={{ base: "180px", md: "490px" }}
                    height={{ base: "30px", md: "60px" }}
                    ref={inputRef}
                  >
                    <Input
                      border="1px"
                      borderColor="#3647b381"
                      width={{ base: "180px", md: "490px" }}
                      height={{ base: "30px", md: "60px" }}
                      placeholder="جستجو..."
                      bg="white"
                      borderRadius="10px"
                      {...registerSearch("search")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleClickSearch();
                        }
                      }}
                      _focus={{ borderColor: "blue.400" }}
                    />
                    <InputRightElement
                      height={{ base: "30px", md: "60px" }}
                      ml={{ base: "0px", md: "16px" }}
                    >
                      <Icon
                        as={CiSearch}
                        cursor="pointer"
                        onClick={handleClickSearch}
                        fontSize={{ base: "20px", md: "30px" }}
                        color="#3646B3"
                      />
                    </InputRightElement>
                  </InputGroup>
                )}
              </Box> */}
            {!isUserLogin ? (
              <HStack
                cursor="pointer"
                onClick={() => router.push("/login")}
                role="group" // 👈 important: allows child hover detection
                _hover={{ bgColor: "#3646B31A", width: "173px" }}
                alignItems={"center"}
                justifyContent={"center"}
                height={"60px"}
                width={"fit-content"}
                borderRadius={"15px"}
              >
                <Text
                  fontFamily="iransans"
                  fontWeight="500"
                  fontSize="20px"
                  color="#3646B3"
                  display={"none"} // hidden initially
                  transform="translateX(-10px)" // slight left offset
                  transition="all 0.3s ease"
                  _groupHover={{
                    display: "flex",
                    transform: "translateX(0)", // slide in
                  }}
                >
                  {t("log_sub")}
                </Text>

                <Image
                  src="/headerpersonlogo.png"
                  height={{ base: "15px", md: "29px" }}
                  width={{ base: "15px", md: "28px" }}
                />
              </HStack>
            ) : (
              <Avatar
                fontSize={"46px"}
                src={`https://minio.aiparsa.ir/parsaqa/${dataMe?.data?.[0]?.profile_image_url}`}
                onClick={(e) => router.replace("/dashboard/activities")}
                cursor={"pointer"}
              />
            )}

            {/* <Menu
                isOpen={isOpen2}
                onOpen={() => setIsOpen2(true)}
                onClose={() => setIsOpen2(false)}
                placement="bottom-end"
              >
                <MenuButton as={Button}>
                  <AnimatePresence mode="wait" initial={false}>
                    <MotionBox1
                      key={isOpen2 ? "close" : "menu"}
                      initial={{ rotate: 0, opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.25 }}
                    >
                      {isOpen2 ? (
                        <IconButton
                          icon={<TfiClose size={"20px"} />}
                          color={"#3646B3"}
                        />
                      ) : (
                        <Image
                          src="/headermenu.png"
                          height={{ base: "27px", md: "49px" }}
                          width={{ base: "27px", md: "45px" }}
                          mr={{ base: "5px", md: "20px" }}
                        />
                      )}
                    </MotionBox1>
                  </AnimatePresence>
                </MenuButton>

                <AnimatePresence>
                  {isOpen2 && (
                    <MotionMenuList
                      // 👇 animation
                      initial={{ opacity: 0, height: "0px" }}
                      animate={{ opacity: 1, height: "fit-content" }}
                      exit={{ opacity: 0, height: "0px" }}
                      transition={{ duration: 1.6, ease: "easeInOut" }}
                      // 👇 your original Chakra UI props
                      bgColor={"#EBEDF8E5"}
                      padding={"12px"}
                      w={"237px"}
                      h={"289px"}
                      backdropFilter="blur(27.6px)"
                      boxShadow={`
              0px 14px 30px 0px #0000001A,
              0px 54px 54px 0px #00000017,
              0px 122px 73px 0px #0000000D,
              0px 216px 86px 0px #00000003,
              0px 338px 95px 0px #00000000
            `}
                      borderRadius={"30px"}
                    >
                      <MenuItem
                        _hover={{ bgColor: "#3646B333" }}
                        borderRadius="15px"
                        bgColor="#3646B30D"
                        my="5px"
                        h="35px"
                        onClick={() =>
                          handleProfileLink(
                            isUserLogin ? "/dashboard/profile" : "/login",
                          )
                        }
                      >
                        {isUserLogin ? "پروفایل" : "ورود/ثبت‌نام"}
                      </MenuItem>
                      <MenuItem
                        _hover={{ bgColor: "#3646B333" }}
                        borderRadius="15px"
                        bgColor="#3646B30D"
                        my="5px"
                        h="35px"
                      >
                        منابع و مراجع
                      </MenuItem>
                      <MenuItem
                        _hover={{ bgColor: "#3646B333" }}
                        borderRadius="15px"
                        bgColor="#3646B30D"
                        my="5px"
                        h="35px"
                        // onClick={installPWA}
                      >
                        اخبار
                      </MenuItem>
                      <MenuItem
                        _hover={{ bgColor: "#3646B333" }}
                        borderRadius="15px"
                        bgColor="#3646B30D"
                        my="5px"
                        h="35px"
                      >
                        کاربران
                      </MenuItem>
                      <MenuItem
                        _hover={{ bgColor: "#3646B333" }}
                        borderRadius="15px"
                        bgColor="#3646B30D"
                        my="5px"
                        h="35px"
                      >
                        پشتیبانی و راه ارتباطی
                      </MenuItem>
                      {isUserLogin && (
                        <MenuItem
                          _hover={{ bgColor: "#3646B333" }}
                          borderRadius="15px"
                          bgColor="#3646B30D"
                          my="5px"
                          h="35px"
                          onClick={() => handleExit()}
                        >
                          خروج از حساب کاربری
                        </MenuItem>
                      )}
                    </MotionMenuList>
                  )}
                </AnimatePresence>
              </Menu> */}
          </HStack>
        </HStack>
        {/* <MobileSideHeader
          t={t}
          menuList={menuList}
          scrollToSection={scrollToSection}
          isUserLogin={isUserLogin}
          handleExit={handleExit}
        /> */}
      </Box>
    )
  );
};

export default SideHeader;
