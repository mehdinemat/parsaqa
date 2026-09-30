import {
  Avatar,
  Box,
  Flex,
  HStack,
  Text,
  useBreakpointValue,
  VStack,
} from "@chakra-ui/react";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import { IoArrowBack } from "react-icons/io5";
import Slider from "react-slick";
import "slick-carousel/slick/slick-theme.css";
import "slick-carousel/slick/slick.css";

const NextArrow = ({ onClick }) => (
  <Box
    onClick={onClick}
    position="absolute"
    insetStart="-20px"
    top={{ base: "30%", md: "38%" }}
    transform="translateY(-50%)"
    cursor="pointer"
    bg="#FFFFFF"
    borderRadius="50%"
    p="8px"
    zIndex={10}
    boxShadow="
      0px 1px 2px #0000000D,
      0px 4px 4px #0000000A,
      0px 10px 6px #00000008,
      0px 17px 7px #00000003,
      0px 26px 7px #00000000
    "
  >
    <IoIosArrowForward color="#3646B3" w="24px" h="24px" />
  </Box>
);

const PrevArrow = ({ onClick }) => (
  <Box
    onClick={onClick}
    position="absolute"
    insetEnd="-20px"
    top={{ base: "30%", md: "38%" }}
    transform="translateY(-50%)"
    cursor="pointer"
    bg="#FFFFFF"
    borderRadius="50%"
    p="8px"
    zIndex={10}
    boxShadow="
      0px 1px 2px #0000000D,
      0px 4px 4px #0000000A,
      0px 10px 6px #00000008,
      0px 17px 7px #00000003,
      0px 26px 7px #00000000
    "
  >
    <IoIosArrowBack color="#3646B3" w="24px" h="24px" />
  </Box>
);

const SliderSource = ({
  items,
  height,
  borderRadius,
  width = "auto",
  title,
  onItemClick,
}) => {
  const slidesToShow = useBreakpointValue({ base: 1, md: 2, lg: 4 }); // responsive value
  const centerPadding = useBreakpointValue({
    base: "30px",
    md: "60px",
    lg: "100px",
  });

  const sliderSettings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow:
      slidesToShow == 1 ? 1 : slidesToShow == 2 ? 2.5 : 3.7, // or 1 or 2
    slidesToScroll: 1,
    rtl: false, // for RTL support,
    centerMode: true,
    centerPadding,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,

    waitForAnimate: false,
    cssEase: "linear",
  };

  const handlePublicFiqure = (item) => {
    // When the host page provides a handler (e.g. redirecting to the questions
    // filter page with this source preselected) prefer it, otherwise keep the
    // default action which opens the source website in a new tab.
    if (typeof onItemClick === "function") {
      onItemClick(item);
      return;
    }
    if (item?.link) {
      window.open(`http://www.${item.link}`, "_blank");
    }
  };

  const router = useRouter();
  const { t } = useTranslation();

  return (
    <VStack
      w={{ base: "calc(100% - 50px)", md: "100%" }}
      mx={{ base: "25px", md: "0" }}
      borderRadius={"30px"}
      // px={{ base: "15px", md: "35px" }}
      alignItems={"center"}
      justifyContent={"center"}
      height={height}
      my={"20px"}
      position={"relative"}
      bgColor={"#F7F7F7"}
      h={{ base: "178px", md: "178px" }}
      pt={{ base: "00px", md: "40px" }}
      dir={router.locale === "en" ? "ltr" : "rtl"}
    >
      <HStack w={"100%"} justifyContent={"space-between"}>
        <Text
          fontWeight={"700"}
          fontSize={"22px"}
          fontFamily={"morabba"}
          color={"#3646B3"}
          px={{ base: "20px", md: "35px" }}
        >
          {title}
        </Text>
      </HStack>
      <Box w="calc( 100% - 10px )">
        <Slider {...sliderSettings}>
          {items.map((item, index) => (
            <Flex
              cursor={"pointer"}
              textAlign={"center"}
              h="100%"
              key={index}
              direction="row"
              justifyContent="center"
              alignItems="center"
              px={{ base: "4px", md: "10px" }}
              pt={"20px"}
              pl={{ base: "30px" }}
            >
              <HStack
                height={"100%"}
                w="100%"
                bgColor={"white"}
                borderRadius={"16px"}
                padding={{ base: "8px", md: "12px" }}
                spacing={{ base: "6px", md: "10px" }}
                onClick={() => handlePublicFiqure(item)}
                boxShadow={`
    0px 0px 1px 0px #0000000D,
    0px 2px 2px 0px #0000000A,
    0px 4px 3px 0px #00000008,
    0px 8px 3px 0px #00000003,
    0px 12px 3px 0px #00000000
  `}
              >
                <VStack w={"100%"} alignItems={"end"}>
                  {item.title && (
                    <Text
                      fontWeight="500"
                      fontSize={{ base: "11px", md: "15px", lg: "18px" }}
                      textAlign={"end"}
                    >
                      {item.title}
                    </Text>
                  )}
                  <Text
                    fontWeight="300"
                    fontSize={{ base: "10px", md: "12px", lg: "15px" }}
                    color={"#999999"}
                  >
                    پرسش {item.count}
                  </Text>
                </VStack>
                <Avatar
                  objectFit={"contain"}
                  w="52px"
                  h="52px"
                  borderRadius={borderRadius}
                  src={item?.image}
                />
              </HStack>
            </Flex>
          ))}
        </Slider>
      </Box>
    </VStack>
  );
};

export default SliderSource;
