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
    title: "feature_title_1",
    description: "feature_description_1",
    image: "/h_1.png",
  },
  {
    title: "feature_title_2",
    description: "feature_description_2",
    image: "/features_slider2.png",
  },
  {
    title: "feature_title_3",
    description: "feature_description_3",
    image: "/features_slider3.png",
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
  const sliderSettings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow:
      finalSlidesToShow == 3
        ? 2
        : slidesToShow === 1
          ? 1
          : slidesToShow === 2
            ? 1
            : 3,
    slidesToScroll: 1,
    centerMode: slidesToShow === 1, // ← اضافه: در موبایل center mode فعال
    centerPadding: "15%", // ← اضافه: از هر طرف 15% peek
    afterChange: (current) => {
      const realIndex = current % items.length;
      setActiveIndex(realIndex);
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
                    bg="#4276fb7f"
                    h={slidesToShow == 1 ? "329px" : "235px"}
                    w="100%" // ← همیشه 100%
                    mx="auto" // ← اضافه: center شدن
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
                      pr={slidesToShow == 1 ? "20px" : "240px"}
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
                              : "20px"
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
                      >
                        {t(item?.title)}
                      </Text>
                      <Text
                        color="white"
                        fontFamily={"iransans"}
                        fontWeight={300}
                        textAlign={"end"}
                        fontSize={
                          finalSlidesToShow == 3
                            ? isEn
                              ? "14px"
                              : "17px"
                            : slidesToShow == 1
                              ? isEn
                                ? "11px"
                                : "12px"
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
                      position={"absolute"}
                      right={{ base: "30px", md: "-10px" }}
                      top={slidesToShow == 1 ? "0px" : "20px"}
                      w={slidesToShow == 1 ? "139px" : "160px"}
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
