import {
  Box,
  HStack,
  Image,
  Text,
  useBreakpointValue,
  useMediaQuery,
  VStack
} from "@chakra-ui/react";
import { useRouter } from "next/router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import Slider from "react-slick";
import "slick-carousel/slick/slick-theme.css";
import "slick-carousel/slick/slick.css";


const items = [
  {title:'ترجمه  هوشمند' , description:"استفاده از مدل‌های پیشرفته و سیستم ترجمه دقیق، روان و متناسب با سیاق‌های دینی." , image:'/h_1.png'},
  {title:"جامعی از منابع متنوع" , description:'در پارسا، پرسش و پاسخ‌های دینی از منابع مختلف و متخصصان دینی متنوع، گردآوری و یکپارچه شده تا جامعیت موضوعات و معارف دینی پوشش داده شود.', image:"/features_slider2.png"} ,
    {title:"جستجوی معنایی" , description:'پارسا به‌جای تطبیق کلمات، مفهوم واقعی پرسش شما را درک کرده و نتایج مرتبط‌تری ارائه می‌دهد.', image:"/features_slider3.png"} 

]

const SliderProduct = ({ height, borderRadius, width = "auto", bgColor, title = '' }) => {
  const [isBetween, setIsBetween] = useMediaQuery(
  "(min-width: 950px) and (max-width: 1450px)"
);
  const slidesToShow = useBreakpointValue({ base: 1, md: 2, lg: 4 }); // responsive value
  const finalSlidesToShow = isBetween ? 3 : slidesToShow;
const [activeIndex, setActiveIndex] = useState(0);
 const sliderSettings = {
 dots: false,
  infinite: true,
  speed: 500,
  slidesToShow: finalSlidesToShow == 3 ? 2:slidesToShow === 1 ? 2 : slidesToShow === 2 ? 1: 3,
  slidesToScroll: 1,
 afterChange: (current) => {
  const realIndex = current % items.length;
  setActiveIndex(realIndex);
}
};

  const router = useRouter();
  const { t } = useTranslation();

  return (
    <HStack
      w={"100%"}
      alignItems={"start"}
      bgColor={bgColor}
      padding={title ? '17px' : '0px'}
      borderRadius={'15px'}
      overflowX={'hidden'}
    >
      {title && <Text fontSize={'33px'} fontWeight={'extrabold'} color={'white'}>{title}</Text>}
      <Box w="100%" alignItems={"center"} justifyContent={"center"} mx="auto" position={'relative'}   overflow="hidden"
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
  h={'100%'}
  
  // sx={{
  //   maskImage: "linear-gradient(to left, transparent, black 25%, black 85%, transparent)",
  //   WebkitMaskImage: "linear-gradient(to left, transparent, black 25%, black 75%, transparent)",
  // }}
>
  <Slider {...sliderSettings}>
    {items.map((item, index) => { 
        const isActive = index === activeIndex;

return  <Box key={index} px="12px" w="100%" h="100%" mx={'0px'} >
          <Box
    className="slider-item"
        position="relative"
        bg="#4276fb7f"
        h={slidesToShow == 1 ? '329px':"235px"}
        w={finalSlidesToShow ==3?'100%' :slidesToShow == 1 ?'223px' :'100%'}
        borderRadius="28px"
        backdropFilter="blur(20px)"
        transform={isActive ? "scale(0.9)" : "scale(0.9)"}
        opacity={ slidesToShow === 1 ? 1:isActive ? 1 : 1}
        transition="all 0.4s ease"
        zIndex={isActive ? 2 : 1}
  
      // boxShadow={`
  //   0px 55.67px 165.36px 0px rgba(0,33,255,0.4),
  //   0px 35.05px 58.97px 0px rgba(0,33,255,0.25),
  //   inset 0px 40px 100px rgba(0,33,255,0.35),
  //   inset 0px 120px 250px rgba(0,33,255,0.25)
  // `}
  >
          <VStack alignItems={'end'} pr={slidesToShow == 1 ? '20px':'240px'} py={'40px'} ml={'10px'}  h={'100%'}  justifyContent={'start'}>
            <Text color="white" fontFamily={'morabba'} fontSize={slidesToShow == 1 ? '20px':finalSlidesToShow == 3 ? '30px':'35px'} fontWeight={'700'} textAlign={'end'}>{item?.title}</Text>
          <Text color="white" fontFamily={'iransans'} fontWeight={300} textAlign={'end'} fontSize={finalSlidesToShow ==3 ? '17px':slidesToShow == 1  ? '12px':'19px'}>{item?.description}</Text>
          </VStack>
          <Image src={item?.image} position={'absolute'} right={'-10px'} top={slidesToShow == 1 ? '0px':'20px'} w={slidesToShow == 1 ? '179px':'160px'} />
        </Box>
      </Box>
}
    )}
  </Slider>
</Box>
      </Box>
    </HStack>
  );
};

export default SliderProduct;
