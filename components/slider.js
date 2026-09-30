import {
  Avatar,
  Box,
  Button,
  Flex,
  HStack,
  Text,
  useBreakpointValue,
  VStack,
} from "@chakra-ui/react";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import Slider from "react-slick";
import { loopHooks } from "react-table";
import "slick-carousel/slick/slick-theme.css";
import "slick-carousel/slick/slick.css";

const NextArrow = ({ onClick }) => (
  <Box
    onClick={onClick}
    position="absolute"
    left="-15px"
    top="40%"
    transform="translateY(-50%)"
    cursor="pointer"
    bg="#FFFFFF"
    borderRadius="50%"
    p="8px"
    boxShadow="
      0px 1px 2px #0000000D,
      0px 4px 4px #0000000A,
      0px 10px 6px #00000008,
      0px 17px 7px #00000003,
      0px 26px 7px #00000000
    "
  >
    {/* your custom icon */}
    <IoIosArrowBack color="#3646B3" w="24px" h="24px" />
  </Box>
);

const PrevArrow = ({ onClick }) => (
  <Box
    onClick={onClick}
    position="absolute"
    right="-15px"
    top="40%"
    transform="translateY(-50%)"
    cursor="pointer"
    bg="#FFFFFF"
    borderRadius="50%"
    p="8px"
    boxShadow="
      0px 1px 2px #0000000D,
      0px 4px 4px #0000000A,
      0px 10px 6px #00000008,
      0px 17px 7px #00000003,
      0px 26px 7px #00000000
    "
    zIndex={9}
  >
    <IoIosArrowForward color="#3646B3" w="34px" h="24px" />
  </Box>
);

const SliderCom = ({
  items,
  height,
  borderRadius,
  width = "auto",
  title,
  link,
  bgColor = "white",
  onItemClick,
}) => {
  const slidesToShow = useBreakpointValue({ base: 1, md: 2, lg: 4 }); // responsive value

  const router = useRouter();
  const { t } = useTranslation();

  const sliderSettings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow:
      slidesToShow == 1 ? 1.5 : slidesToShow == 2 ? 3.5 : 5.4, // ← اعشاری: peek از سمت چپ
    slidesToScroll: 1,
    rtl: router.locale !== "en", // ← RTL در فارسی/عربی، LTR در انگلیسی
    centerMode: true,
    centerPadding: slidesToShow === 1 ? "20px" : "20px",
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
    waitForAnimate: false,
    cssEase: "linear",
  };

  const handlePublicFiqure = (item) => {
    // When the host page provides a handler (e.g. redirecting to the questions
    // filter page with this reference preselected) prefer it, otherwise keep the
    // default action which opens the reference website in a new tab.
    if (typeof onItemClick === "function") {
      onItemClick(item);
      return;
    }
    if (item?.link) {
      window.open(item.link, "_blank");
    }
    // router.push(`/questions/public_fiqure/${item?.id}/${item?.title}`);
  };

  return (
    <VStack
      w={{ base: "calc(100% - 50px)", md: "100%" }}
      mx={{ base: "25px", md: "0" }}
      borderRadius={"30px"}
      p={"15px 0px 30px 0px"}
      alignItems={"start"}
      height={height}
      my={"20px"}
      position={"relative"}
      bgColor={"#EBEDF8"}
      gap={"25px"}
      dir={router.locale === "en" ? "ltr" : "rtl"}
    >
      <HStack w={"100%"} justifyContent={"space-between"}>
        <Text
          fontWeight={"700"}
          color={"#3646B3"}
          fontSize={"22px"}
          fontFamily={"morabba"}
          // bgColor={bgColor}
          position={"absolue"}
          px={{ base: "20px", md: "35px" }}
        >
          {title}
        </Text>
      </HStack>
      <Box w="100%" alignItems={"center"} justifyContent={"center"} mx="auto">
        <Slider {...sliderSettings}>
          {items.map((item, index) => (
            <Flex
              cursor={"pointer"}
              textAlign={"center"}
              h="100%"
              key={index}
              direction="column"
              justifyContent="space-between"
              alignItems="center"
              pl={{ base: "130px", md: "150px" }}
            >
              <Box
                bgColor={"#FFFFFF"}
                padding={"6px"}
                w={"min-content"}
                borderRadius={"16px"}
                h={{ base: "225px", md: "225px" }}
                overflow={"hidden"}
                onClick={() => handlePublicFiqure(item)}
              >
                <Avatar
                  w="150px"
                  h="154px"
                  borderRadius={borderRadius}
                  src={item?.image}
                />
                {item.title && (
                  <Text
                    fontWeight="bold"
                    my={"20px"}
                    fontSize={"11px"}
                    px={{ base: "", md: "10px" }}
                  >
                    {item.title}
                  </Text>
                )}
                {item.button && (
                  <Button bgColor={"#29CCCC"}>{item.button}</Button>
                )}
              </Box>
            </Flex>
          ))}
        </Slider>
      </Box>
    </VStack>
  );
};

export default SliderCom;
