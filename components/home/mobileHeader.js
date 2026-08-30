import {
  Avatar,
  Box,
  HStack,
  Image,
  Link,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Text,
} from "@chakra-ui/react";
import { useRouter } from "next/router";
import NextLink from "next/link";
import { useState } from "react";
import { IoIosArrowDown } from "react-icons/io";
import { useUser } from "@/context/UserContext";
import MobileDrawer from "./mobileDrawer";
import { buildLoginUrl } from "@/components/lib/redirect";

const MobileHeader = ({
  t,
  menuList,
  scrollToSection,
  isUserLogin,
  handleExit,
}) => {
  const router = useRouter();
  const { locale } = router;
  const { dataMe } = useUser();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  return (
    <>
      {/* ---------- نوار بالای موبایل ---------- */}
      <HStack
        display={{ base: "flex", md: "none" }}
        px="16px"
        height="60px"
        w="100%"
        alignItems="center"
        justifyContent="space-between"
        mt={"10px"}
        // dir={locale === "en" ? "ltr" : "rtl"}
      >
        <HStack spacing="15px">
          <Box display={"flex"} flexDirection={"row"} spacing="5px">
            <NextLink href="/" passHref>
              <Link>
                <Image
                  src="./headerquestionlogo.png"
                  width="16px"
                  height="23px"
                  cursor="pointer"
                />
              </Link>
            </NextLink>
            <NextLink href="/" passHref>
              <Link>
                <Image
                  src="/headerparsalogo.png"
                  width="56px"
                  height="23px"
                  cursor="pointer"
                />
              </Link>
            </NextLink>
          </Box>
          <Menu>
            <MenuButton>
              <HStack color="white" spacing="4px">
                <Text fontSize="14px">
                  {locale == "en"
                    ? t("header_english")
                    : locale == "fa"
                      ? t("header_persian")
                      : t("header_arabic")}
                </Text>
                <IoIosArrowDown fontSize="10px" />
              </HStack>
            </MenuButton>
            <MenuList>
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

        <HStack spacing="14px">
          {!isUserLogin ? (
            <Image
              src="/adduserheader.png"
              height="20px"
              width="20px"
              cursor="pointer"
              onClick={() => router.push(buildLoginUrl(router.asPath))}
            />
          ) : (
            <Avatar
              size="xs"
              // src={`https://minio.aiparsa.ir/parsaqa/${dataMe?.data?.[0]?.profile_image_url}`}
              onClick={() => router.replace("/dashboard/activities")}
              cursor="pointer"
            />
          )}

          <Box
            cursor="pointer"
            display="flex"
            alignItems="center"
            onClick={() => setIsDrawerOpen(true)}
          >
            <svg
              width="31"
              height="31"
              viewBox="0 0 31 31"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M22.877 15.0507H7.22429"
                stroke="#99A6FB"
                strokeWidth="1.00338"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M16.8059 9.63251H7.27366M22.8262 20.469H13.2941"
                stroke="white"
                strokeWidth="1.00338"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Box>
        </HStack>
      </HStack>

      {/* ---------- Drawer مشترک ---------- */}
      <MobileDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        t={t}
        menuList={menuList}
        scrollToSection={scrollToSection}
        isUserLogin={isUserLogin}
        handleExit={handleExit}
      />
    </>
  );
};

export default MobileHeader;
