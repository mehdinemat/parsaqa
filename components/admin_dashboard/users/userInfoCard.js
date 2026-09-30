import { Avatar, Box, Button, HStack, Icon, IconButton, Image, Text, VStack } from "@chakra-ui/react";
import { BiSolidPencil } from "react-icons/bi";
import { CiBookmark, CiHeart } from "react-icons/ci";
import { FaPhoneAlt } from "react-icons/fa";
import { GoPencil } from "react-icons/go";
import { HiOutlineChatBubbleOvalLeftEllipsis } from "react-icons/hi2";
import { IoPerson } from "react-icons/io5";
import { MdOutlineEmail } from "react-icons/md";
import { RiForbid2Line, RiMedalLine } from "react-icons/ri";
import { TiInputChecked } from "react-icons/ti";
import { useTranslation } from "react-i18next";

const UserInfoCard = () => {
  const { t } = useTranslation();
  return (
    <VStack w={'100%'} alignItems={'start'} justifyContent={'space-between'} height={'100%'}>
      <VStack w={'100%'} alignItems={'start'}>
        <Image height={'300px'} width={'100%'} src="/avatar.png" borderRadius={'10px'}/>
        <Box w={'100%'} display={'flex'} p={'10px'} borderRadius={'5px'} position={'relative'} padding={'10px'} gap={'12px'}>
          <VStack w={'100%'} fontFamily={'iransans'}>
            <Box as={VStack} w={'100%'} bgColor={'#F3F3F3'} padding={'14px'} borderRadius={'10px'} alignItems={'start'}>
              <HStack gap={'2px'}>
                <IconButton icon={<IoPerson />} variant={'ghost'} colorScheme="gray" />
                <Text color={'#000000'} fontWeight={'900'} fontSize={'15px'}>محمد محمدی</Text>
                <Icon color={'#3646B366'}>
                  <BiSolidPencil/>
                </Icon>
              </HStack>
              <HStack gap={'2px'}>
                <IconButton icon={<MdOutlineEmail />} variant={'ghost'} colorScheme="gray" />
                <Text color={'#000000'} fontWeight={'400'} fontSize={'14px'}>mohammadi@gmail.com</Text>
                 <Icon color={'#3646B366'}>
                  <BiSolidPencil/>
                </Icon>
              </HStack>
              <HStack gap={'2px'}>
                <IconButton icon={<FaPhoneAlt />} variant={'ghost'} colorScheme="gray" />
                <Text color={'#000000'} fontWeight={'400'} fontSize={'14px'}>+98 912 333 22 11</Text>
                 <Icon color={'#3646B366'}>
                  <BiSolidPencil/>
                </Icon>
              </HStack>
            </Box>
            <Box as={HStack} w={'100%'} bgColor={'#FFEBC5'} height={'31px'} borderRadius={'10px'} px={'10px'} alignItems={'center'}>
              <svg width="14" height="13" viewBox="0 0 14 13" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M14 6.49689L12.4473 4.77019L12.6636 2.48447L10.3664 1.97516L9.16364 0L7 0.906832L4.83636 0L3.63364 1.97516L1.33636 2.47826L1.55273 4.76398L0 6.49689L1.55273 8.2236L1.33636 10.5155L3.63364 11.0248L4.83636 13L7 12.087L9.16364 12.9938L10.3664 11.0186L12.6636 10.5093L12.4473 8.2236L14 6.49689Z" fill="#F9C96D"/>
</svg>
              <Text fontFamily={'iransans'} fontWeight={'400'} fontSize={'14px'} color={'#000000'}>{t("normal_level")}</Text>
              </Box>
            <HStack w={'100%'} gap={'10px'} >
              <Box display={'flex'} alignItems={'center'} justifyContent={'center'} width={'100%'} height={'50px'} bgColor={'#F3F3F3'} borderRadius={'10px'}>
                <Text fontSize={'14px'} fontFamily={'iransans'} fontWeight={'600'}>پاسخ  128</Text>
              </Box>
              <Box display={'flex'} alignItems={'center'} justifyContent={'center'} width={'100%'} height={'50px'} bgColor={'#F3F3F3'} borderRadius={'10px'}>
                <Text fontSize={'14px'} fontFamily={'iransans'} fontWeight={'600'}>پاسخ  128</Text>
              </Box>
            </HStack>
         
            <Box display={'flex'} alignItems={'center'} justifyContent={'space-between'} width={'100%'} padding={'10px'} height={'30px'} bgColor={'#F3F3F3'} borderRadius={'10px'}>
              <HStack>
                <CiBookmark />
                <Text fontSize={'14px'}>{t("saved_items")}</Text>
              </HStack>
              <Text fontSize={'14px'}>7</Text>
            </Box>
            <Box display={'flex'} alignItems={'center'} justifyContent={'space-between'} width={'100%'} padding={'10px'} height={'30px'} bgColor={'#F3F3F3'} borderRadius={'10px'}>
              <HStack>
                <HiOutlineChatBubbleOvalLeftEllipsis />
                <Text fontSize={'14px'}>{t("comments_count")}</Text>
              </HStack>
              <Text fontSize={'14px'}>7</Text>
            </Box>
            <Box display={'flex'} alignItems={'center'} justifyContent={'space-between'} width={'100%'} padding={'10px'} height={'30px'} bgColor={'#F3F3F3'} borderRadius={'10px'}>
              <HStack>
                <TiInputChecked />
                <Text fontSize={'14px'}>{t("likes_count")}</Text>
              </HStack>
              <Text fontSize={'14px'}>7</Text>
            </Box>
            <Box display={'flex'} alignItems={'center'} justifyContent={'space-between'} width={'100%'} padding={'10px'} height={'30px'} bgColor={'#F3F3F3'} borderRadius={'10px'}>
              <HStack>
                <CiHeart />
                <Text fontSize={'14px'}>{t("user_satisfaction_rate")}</Text>
              </HStack>
              <Text fontSize={'14px'} fontWeight={'500'}>7</Text>
            </Box>
          </VStack>
        </Box>
      </VStack>
      <HStack w={'100%'} padding={'14px'} justifyContent={'space-between'} >
        <Button bgColor={'#FF00001A'}  color={'red'} borderRadius={'10px'} fontFamily={'iransans'} fontWeight={'400'} fontSize={'14px'} leftIcon={<RiForbid2Line />} w={'100%'} >{t("block")}</Button>
      </HStack>
    </VStack>
  )
}

export default UserInfoCard
