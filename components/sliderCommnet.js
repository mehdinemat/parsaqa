import {
  Avatar,
  Box,
  Center,
  Divider,
  HStack,
  Spinner,
  Text,
  useBreakpointValue,
  VStack,
} from "@chakra-ui/react";
import moment from "moment-jalaali";
import { useRouter } from "next/router";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import Slider from "react-slick";
import "slick-carousel/slick/slick-theme.css";
import "slick-carousel/slick/slick.css";

// navigation arrow rendered inside the slider box (never outside of it)
const ArrowButton = ({ onClick, icon, ...props }) => (
  <Box
    as="button"
    type="button"
    aria-label="slider navigation"
    onClick={onClick}
    position="absolute"
    top="50%"
    transform="translateY(-50%)"
    zIndex={10}
    cursor="pointer"
    p={"5px"}
    lineHeight={0}
    bg={"#FFFFFF"}
    borderRadius={"50%"}
    boxShadow="
      0px 1px 2px #0000000D,
      0px 4px 4px #0000000A,
      0px 10px 6px #00000008,
      0px 17px 7px #00000003,
      0px 26px 7px #00000000
    "
    {...props}
  >
    {icon}
  </Box>
);

const SliderCommnet = ({
  items = [],
  isLoading = false,
  height,
  borderRadius,
  width = "auto",
}) => {
  const sliderRef = useRef(null);

  // number of visible comments depends on the width of the slider part
  const slidesToShow = useBreakpointValue({ base: 1, md: 1, lg: 2 }) || 1;

  const router = useRouter();
  const { t } = useTranslation();

  const isRtl = router.locale !== "en";
  const canSlide = (items?.length || 0) > slidesToShow;

  const sliderSettings = {
    dots: false,
    arrows: false, // arrows are rendered manually so they stay inside the box
    infinite: canSlide,
    speed: 500,
    slidesToShow: slidesToShow,
    slidesToScroll: 1,
    rtl: isRtl, // for RTL support
    waitForAnimate: false,
    cssEase: "linear",
  };

  const handlePrev = () => sliderRef.current?.slickPrev();
  const handleNext = () => sliderRef.current?.slickNext();

  return (
    <VStack w={"100%"} maxW={"100%"} minW={"0"} alignItems={"start"}>
      
      <Box
        position={"relative"}
        w={"100%"}
        maxW={"100%"}
        minW={"0"}
        px={{ base: "0px", md: "28px" }}
      >
        {isLoading ? (
          <Center w={"100%"} py={"40px"}>
            <Spinner color={"#3646B3"} />
          </Center>
        ) : (
          <>
            <Slider ref={sliderRef} {...sliderSettings}>
              {items?.map((item, index) => (
                <Box
                  key={item?.id ?? index}
                  px={{ base: "6px", md: "12px" }}
                  pb={"25px"}
                  boxSizing="border-box"
                  minH={'200px'}
                >
                  <VStack
                    boxShadow="0px 10px 18.3px 0px #0000001C"
                    borderRadius={"15px"}
                    cursor={"pointer"}
                    textAlign={"center"}
                    w={"100%"}
                    maxW={"100%"}
                    h="100%"
                    p={"14px"}
                    justifyContent="space-between"
                    alignItems="start"
                    bgColor={"white"}
                    spacing={"0px"}
                    dir="rtl"
                  >
                    {item?.content && (
                      <Text
                        fontWeight="bold"
                        fontSize={"13px"}
                        align={"justify"}
                        dir="rtl"
                        lineHeight={"188%"}
                        letterSpacing={"-0.5px"}
                        wordBreak={"break-word"}
                        noOfLines={4}
                        minH={'130px'}
                        
                      >
                        {item?.content}
                      </Text>
                    )}
                    <Divider my={"10px"} />
                    <HStack
                      dir="rtl"
                      w={"100%"}
                      justifyContent={"space-between"}
                    >
                      <HStack minW={"0"}>
                        <Avatar h={"33px"} w={"33px"} flexShrink={0} />
                        <Text
                          fontWeight={"bold"}
                          fontSize={"15px"}
                          noOfLines={1}
                        >
                          {item?.user__username}
                        </Text>
                      </HStack>
                      <Text
                        fontWeight={"400"}
                        fontSize={"14px"}
                        whiteSpace={"nowrap"}
                        color={'#999999'}
                      >
                        {item?.created_at &&
                          moment(item?.created_at).format("jYYYY/jMM/jDD")}
                      </Text>
                    </HStack>
                  </VStack>
                </Box>
              ))}
            </Slider>
            {canSlide && (
              <>
                <ArrowButton
                  onClick={handlePrev}
                  insetStart={"0px"}
                  icon={
                    isRtl ? (
                      <IoIosArrowForward color="#3646B3" size={18} />
                    ) : (
                      <IoIosArrowBack color="#3646B3" size={18} />
                    )
                  }
                />
                <ArrowButton
                  onClick={handleNext}
                  insetEnd={"0px"}
                  icon={
                    isRtl ? (
                      <IoIosArrowBack color="#3646B3" size={18} />
                    ) : (
                      <IoIosArrowForward color="#3646B3" size={18} />
                    )
                  }
                />
              </>
            )}
          </>
        )}
      </Box>
    </VStack>
  );
};

export default SliderCommnet;
