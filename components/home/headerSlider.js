import {
  Box,
  HStack,
  Image,
  Text,
  useBreakpointValue,
  useMediaQuery,
  VStack,
} from "@chakra-ui/react";
import { useRouter } from "next/router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import Slider from "react-slick";
import "slick-carousel/slick/slick-theme.css";
import "slick-carousel/slick/slick.css";

const items = [
  {
    title: "feature_title_4",
    description: "feature_description_4",
    image: "/features_slider4.png",
  },
  {
    title: "feature_title_1",
    description: "feature_description_1",
    image: "/features_slider2.png",
  },

  {
    id: 1,
    title: "feature_title_2",
    description: "feature_description_2",
    image: "/h_1.png",
  },
  {
    title: "feature_title_3",
    description: "feature_description_3",
    image: "/features_slider3.png",
  },

  {
    title: "feature_title_5",
    description: "feature_description_5",
    image: "/features_slider5.png",
  },
];

const SliderProduct = ({
  height,
  borderRadius,
  width = "auto",
  bgColor,
  title = "",
}) => {
  const [isBetween, setIsBetween] = useMediaQuery(
    "(min-width: 950px) and (max-width: 1450px)",
  );
  const slidesToShow = useBreakpointValue({ base: 1, md: 2, lg: 4 }); // responsive value
  const finalSlidesToShow = isBetween ? 3 : slidesToShow;
  const [activeIndex, setActiveIndex] = useState(0);
  const centerPadding = useBreakpointValue({ base: "18%", md: "10%", lg: "31%" });
  const sliderSettings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    centerMode: true,
    centerPadding,
    beforeChange: (oldIndex, newIndex) => {
      setActiveIndex(newIndex % items.length);
    },
  };

  const { locale } = useRouter();

  const { t } = useTranslation();
  const isEn = locale === "en";

  return (
    <HStack
      w={"100%"}
      alignItems={"start"}
      bgColor={bgColor}
      padding={title ? "17px" : "0px"}
      borderRadius={"15px"}
      overflowX={"hidden"}
    >
      {title && (
        <Text fontSize={"33px"} fontWeight={"extrabold"} color={"white"}>
          {title}
        </Text>
      )}
      <Box
        w="100%"
        alignItems={"center"}
        justifyContent={"center"}
        mx="auto"
        position={"relative"}
        overflow="hidden"
      >
        <Box
          position="absolute"
          left="0"
          top="0"
          h="100%"
          w="100px"
          zIndex={2}
          pointerEvents="none"
        />

        {/* RIGHT DIM */}
        <Box
          position="absolute"
          right="0"
          top="0"
          h="100%"
          w="150px"
          zIndex={2}
          pointerEvents="none"
        />
        <Box
          w="100%"
          position="relative"
          overflow="hidden"
          h={"100%"}

          // sx={{
          //   maskImage: "linear-gradient(to left, transparent, black 25%, black 85%, transparent)",
          //   WebkitMaskImage: "linear-gradient(to left, transparent, black 25%, black 75%, transparent)",
          // }}
        >
          <Slider {...sliderSettings}>
            {items.map((item, index) => {
              const isActive = index === activeIndex;

              return (
                <Box key={index} px="0" w="100%" h="100%" mx={"0px"}>
                  <Box
                    className="slider-item"
                    position="relative"
                    // bg={isActive ? "#2865FFB2" : "#5D8BFF33"}
                    bg={"#5D8BFF33"}
                    h={{ base: "381px", md: "260px", lg: "235px" }}
                    w="100%"
                    minW={{ base: "245px", md: "380px", lg: "715px" }}
                    mx="auto"
                    borderRadius="28px"
                    backdropFilter="blur(20px)"
                    transform={isActive ? "scale(0.9)" : "scale(0.9)"}
                    opacity={slidesToShow === 1 ? 1 : isActive ? 1 : 1}
                    transition="all 0.4s ease"
                    zIndex={isActive ? 2 : 1}

                    // boxShadow={`
                    //   0px 55.67px 165.36px 0px rgba(0,33,255,0.4),
                    //   0px 35.05px 58.97px 0px rgba(0,33,255,0.25),
                    //   inset 0px 40px 100px rgba(0,33,255,0.35),
                    //   inset 0px 120px 250px rgba(0,33,255,0.25)
                    // `}
                  >
                    <VStack
                      alignItems={"end"}
                      pr={{ base: "20px", md: "160px", lg: "220px" }}
                      py={"40px"}
                      ml={"20px"}
                      h={"100%"}
                      justifyContent={{ base: "end", md: "start" }}
                      dir={isEn ? "rtl" : "ltr"}
                    >
                      <Text
                        color="white"
                        fontFamily={"morabba"}
                        fontSize={
                          slidesToShow == 1
                            ? isEn
                              ? "17px"
                              : "22px"
                            : slidesToShow == 2
                              ? isEn
                                ? "22px"
                                : "26px"
                              : finalSlidesToShow == 3
                                ? isEn
                                  ? "24px"
                                  : "30px"
                                : isEn
                                  ? "32px"
                                  : "35px"
                        }
                        fontWeight={"700"}
                        textAlign={"end"}
                        lineHeight={"190%"}
                      >
                        {t(item?.title)}
                      </Text>
                      <Text
                        color="white"
                        fontFamily={"iransans"}
                        fontWeight={300}
                        textAlign={"end"}
                        fontSize={
                          slidesToShow == 1
                            ? isEn
                              ? "11px"
                              : "12px"
                            : slidesToShow == 2
                              ? isEn
                                ? "13px"
                                : "15px"
                              : finalSlidesToShow == 3
                                ? isEn
                                  ? "14px"
                                  : "17px"
                                : isEn
                                  ? "16px"
                                  : "19px"
                        }
                      >
                        {t(item?.description)}
                      </Text>
                    </VStack>
                    <Image
                      src={item?.image}
                      alt=""
                      aria-hidden={true}
                      position={"absolute"}
                      right={{ base: "30px", md: "15px", lg: "10px" }}
                      top={{ base: "0px", md: "20px", lg: "30px" }}
                      w={{ base: "159px", md: "140px", lg: "175px" }}
                      h={{ base: "159px", md: "140px", lg: "180px" }}
                      // transform={"rotate(10deg)"}
                    />
                  </Box>
                </Box>
              );
            })}
          </Slider>
        </Box>
      </Box>
    </HStack>
  );
};

export default SliderProduct;
