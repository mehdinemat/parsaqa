import {
  Box,
  HStack,
  Image,
  Text,
  useBreakpointValue,
  VStack
} from "@chakra-ui/react";
import { useRouter } from "next/router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import Slider from "react-slick";
import "slick-carousel/slick/slick-theme.css";
import "slick-carousel/slick/slick.css";


const items = [
  'لورم ایپسوم متن ساختگی با تولید سادگی نامفهوم از صنعت چاپ، و با استفاده از طراحان گرافیک است، چاپگرها و متون بلکه روزنامه و مجله در ستون و سطرآنچنان که لازم است، و برای شرایط فعلی تکنولوژی مورد نیاز،.',
  'لورم ایپسوم متن ساختگی با تولید سادگی نامفهوم از صنعت چاپ، و با استفاده از طراحان گرافیک است، چاپگرها و متون بلکه روزنامه و مجله در ستون و سطرآنچنان که لازم است، و برای شرایط فعلی تکنولوژی مورد نیاز،.',
  'لورم ایپسوم متن ساختگی با تولید سادگی نامفهوم از صنعت چاپ، و با استفاده از طراحان گرافیک است، چاپگرها و متون بلکه روزنامه و مجله در ستون و سطرآنچنان که لازم است، و برای شرایط فعلی تکنولوژی مورد نیاز،.',
  'لورم ایپسوم متن ساختگی با تولید سادگی نامفهوم از صنعت چاپ، و با استفاده از طراحان گرافیک است، چاپگرها و متون بلکه روزنامه و مجله در ستون و سطرآنچنان که لازم است، و برای شرایط فعلی تکنولوژی مورد نیاز،.',
  'لورم ایپسوم متن ساختگی با تولید سادگی نامفهوم از صنعت چاپ، و با استفاده از طراحان گرافیک است، چاپگرها و متون بلکه روزنامه و مجله در ستون و سطرآنچنان که لازم است، و برای شرایط فعلی تکنولوژی مورد نیاز،.',
]

const SliderProduct = ({ height, borderRadius, width = "auto", bgColor, title = '' }) => {
  const slidesToShow = useBreakpointValue({ base: 1, md: 2, lg: 4 }); // responsive value
const [activeIndex, setActiveIndex] = useState(0);
 const sliderSettings = {
  dots: false,
  infinite: true,
  speed: 500,
  slidesToShow: 1,
  slidesToScroll: 1,
  centerMode: true,          // ✅ important
  centerPadding: "150px",     // 👈 controls side preview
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
  sx={{
    maskImage: "linear-gradient(to left, transparent, black 25%, black 85%, transparent)",
    WebkitMaskImage: "linear-gradient(to left, transparent, black 25%, black 75%, transparent)",
  }}
>
  <Slider {...sliderSettings}>
    {items.map((item, index) => (
      <Box key={index} px="12px" w="100%" h="197px">
        <Box
          borderRadius="20px"
          h="100%"
          w={'100%'}
          p="25px"
          bgColor="#5D8BFF66"
          boxShadow="0px 19px 42px 0px #0000000D, 0px 76px 76px 0px #0000000A"
          alignItems={'end'}
          justifyContent={'end'}
          as={HStack}
          position={'relative'}
          cursor={'pointer'}
        >
          <VStack alignItems={'end'} pr={'150px'}>
            <Text color="white" fontFamily={'morabba'} fontSize={'32px'} fontWeight={'700'} textAlign={'end'}>ترجمه هوشمند</Text>
          <Text color="white" fontFamily={'morabba'} textAlign={'end'}>{item}</Text>
          </VStack>
          <Image src="/h_1.png" position={'absolute'} right={'-10px'} top={'20px'} w={'150px'} transform={'rotate(10deg)'}/>
        </Box>
      </Box>
    ))}
  </Slider>
</Box>
      </Box>
    </HStack>
  );
};

export default SliderProduct;
