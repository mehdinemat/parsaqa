import {
  Box,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerFooter,
  DrawerOverlay,
  HStack,
  Link,
  Text,
  VStack,
} from "@chakra-ui/react";
import { isRtlLocale } from "@/components/lib/localeDirection";
import { useRouter } from "next/router";
import { buildLoginUrl } from "@/components/lib/redirect";

const MobileDrawer = ({
  isOpen,
  onClose,
  t,
  menuList,
  scrollToSection,
  isUserLogin,
  handleExit,
}) => {
  const router = useRouter();
  const { locale } = router;

  // اول Drawer رو ببند، بعد action رو اجرا کن
  const closeAnd = (fn) => {
    onClose();
    fn?.();
  };

  return (
    <Drawer
      isOpen={isOpen}
      placement={!isRtlLocale(locale) ? "left" : "right"}
      onClose={onClose}
    >
      <DrawerOverlay bg="blackAlpha.600" />
      <DrawerContent
        bg="#ffffff"
        maxW="85%"
        w="300px"
        dir={!isRtlLocale(locale) ? "ltr" : "rtl"}
        borderRadius={!isRtlLocale(locale) ? "0 25px 25px 0" : "25px 0 0 25px"}
      >
        <DrawerCloseButton
          color="#3646B3"
          top="16px"
          right={!isRtlLocale(locale) ? "16px" : "auto"}
          left={!isRtlLocale(locale) ? "auto" : "16px"}
        />
        <DrawerBody px="0" py="60px">
          <VStack align="stretch" spacing={0}>
            {menuList?.map((item) => (
              <Text
                key={item?.en}
                color="#3646B3"
                fontFamily="iransans"
                fontWeight="400"
                fontSize="16px"
                px="24px"
                py="14px"
                cursor="pointer"
                _hover={{ bgColor: "#3646B31A" }}
                onClick={() => closeAnd(() => scrollToSection(item?.en))}
              >
                {t(item?.titleKey)}
              </Text>
            ))}

            {!isUserLogin && (
              <Text
                color="#3646B3"
                fontFamily="iransans"
                fontWeight="500"
                fontSize="16px"
                px="24px"
                py="14px"
                cursor="pointer"
                _hover={{ bgColor: "#3646B31A" }}
                onClick={() =>
                  closeAnd(() => router.push(buildLoginUrl(router.asPath)))
                }
              >
                {t("log_sub")}
              </Text>
            )}

            {isUserLogin && (
              <>
                <Text
                  color="#3646B3"
                  fontFamily="iransans"
                  fontWeight="500"
                  fontSize="16px"
                  px="24px"
                  py="14px"
                  cursor="pointer"
                  _hover={{ bgColor: "#3646B31A" }}
                  onClick={() =>
                    closeAnd(() => router.push("/dashboard/profile"))
                  }
                >
                  {t("menu_profile")}
                </Text>
                <Text
                  color="#3646B3"
                  fontFamily="iransans"
                  fontWeight="500"
                  fontSize="16px"
                  px="24px"
                  py="14px"
                  cursor="pointer"
                  _hover={{ bgColor: "#3646B31A" }}
                  onClick={() =>
                    closeAnd(() => router.push("/admin_dashboard/dashboard"))
                  }
                >
                  {t("menu_admin_panel")}
                </Text>
                <Text
                  color="#3646B3"
                  fontFamily="iransans"
                  fontWeight="500"
                  fontSize="16px"
                  px="24px"
                  py="14px"
                  cursor="pointer"
                  _hover={{ bgColor: "#3646B31A" }}
                  onClick={() => closeAnd(handleExit)}
                >
                  {t("menu_logout")}
                </Text>
              </>
            )}
          </VStack>
        </DrawerBody>
        <DrawerFooter px="24px" py="20px">
          <VStack w="100%" spacing="16px" align="stretch">
            <HStack spacing="12px">
              <Box w="15px" h="15px" flexShrink={0}>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 15 15"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M15 11.8466C15 12.0384 14.9645 12.2905 14.8935 12.603C14.8224 12.9084 14.7479 13.1499 14.6697 13.3274C14.5206 13.6825 14.0874 14.0589 13.37 14.4567C12.7024 14.8189 12.0419 15 11.3885 15C11.1967 15 11.0085 14.9893 10.8239 14.968C10.6463 14.9396 10.4439 14.8935 10.2166 14.8295C9.98935 14.7656 9.81889 14.7159 9.70526 14.6804C9.59872 14.6378 9.40341 14.5632 9.11932 14.4567C8.83523 14.3501 8.66122 14.2862 8.5973 14.2649C7.90128 14.0163 7.27983 13.7216 6.73295 13.3807C5.82386 12.8196 4.88281 12.0561 3.9098 11.0902C2.94389 10.1172 2.1804 9.17614 1.61932 8.26705C1.27841 7.72017 0.983665 7.09872 0.735085 6.4027C0.713778 6.33878 0.649858 6.16477 0.543324 5.88068C0.43679 5.59659 0.362216 5.40128 0.319602 5.29474C0.284091 5.18111 0.234375 5.01065 0.170455 4.78338C0.106534 4.55611 0.0603693 4.35369 0.0319602 4.17614C0.0106534 3.99148 0 3.80327 0 3.61151C0 2.9581 0.181108 2.29759 0.543324 1.62997C0.941051 0.912642 1.31747 0.479404 1.67259 0.330257C1.85014 0.252131 2.09162 0.177557 2.39702 0.106535C2.70952 0.0355114 2.96165 0 3.15341 0C3.25284 0 3.32741 0.0106538 3.37713 0.0319611C3.50497 0.0745746 3.69318 0.344461 3.94176 0.841619C4.01989 0.976563 4.12642 1.16832 4.26136 1.4169C4.39631 1.66548 4.5206 1.89276 4.63423 2.09872C4.74787 2.29759 4.85795 2.4858 4.96449 2.66335C4.9858 2.69176 5.04616 2.78054 5.1456 2.92969C5.25213 3.07884 5.33026 3.20668 5.37997 3.31321C5.42969 3.41264 5.45455 3.51207 5.45455 3.61151C5.45455 3.75355 5.35156 3.93111 5.1456 4.14418C4.94673 4.35724 4.72656 4.55256 4.48509 4.73011C4.25071 4.90767 4.03054 5.09588 3.82457 5.29474C3.62571 5.49361 3.52628 5.65696 3.52628 5.7848C3.52628 5.84872 3.54403 5.9304 3.57955 6.02983C3.61506 6.12216 3.64347 6.19318 3.66477 6.2429C3.69318 6.29261 3.7429 6.37784 3.81392 6.49858C3.89205 6.61932 3.93466 6.68679 3.94176 6.70099C4.48153 7.67401 5.09943 8.50852 5.79545 9.20455C6.49148 9.90057 7.32599 10.5185 8.29901 11.0582C8.31321 11.0653 8.38068 11.108 8.50142 11.1861C8.62216 11.2571 8.70739 11.3068 8.7571 11.3352C8.80682 11.3565 8.87784 11.3849 8.97017 11.4205C9.0696 11.456 9.15128 11.4737 9.2152 11.4737C9.34304 11.4737 9.50639 11.3743 9.70526 11.1754C9.90412 10.9695 10.0923 10.7493 10.2699 10.5149C10.4474 10.2734 10.6428 10.0533 10.8558 9.8544C11.0689 9.64844 11.2464 9.54545 11.3885 9.54545C11.4879 9.54545 11.5874 9.57031 11.6868 9.62003C11.7933 9.66974 11.9212 9.74787 12.0703 9.8544C12.2195 9.95383 12.3082 10.0142 12.3366 10.0355C12.5142 10.142 12.7024 10.2521 12.9013 10.3658C13.1072 10.4794 13.3345 10.6037 13.5831 10.7386C13.8317 10.8736 14.0234 10.9801 14.1584 11.0582C14.6555 11.3068 14.9254 11.495 14.968 11.6229C14.9893 11.6726 15 11.7472 15 11.8466Z"
                    fill="#29CCCC"
                  />
                </svg>
              </Box>
              <Link
                href="tel:09139751660"
                color="#3646B3"
                fontFamily={!isRtlLocale(locale) ? "sans-serif" : "iransans"}
                fontSize="14px"
                fontWeight="400"
                _hover={{ color: "#76FFFF" }}
              >
                09139751660
              </Link>
            </HStack>

            <Box h="1px" w="100%" bgColor="rgba(44, 44, 44, 0.1)" />

            <Text
              color="#3646B3"
              fontFamily="iransans"
              fontSize="12px"
              fontWeight="300"
              textAlign={!isRtlLocale(locale) ? "left" : "right"}
            >
              {t("footer_copyright")}
            </Text>
          </VStack>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};

export default MobileDrawer;
