import { Box, Button, HStack, IconButton, Select, Text, Textarea, VStack } from "@chakra-ui/react"
import { GoPencil } from "react-icons/go"
import { IoArrowBack, IoClose } from "react-icons/io5"
import { useTranslation } from "react-i18next"

const AnswerEdit = () => {
  const { t } = useTranslation();
  return (
    <VStack w={'100%'} alignItems={'start'} justifyContent={'space-between'} height={'100%'}>
      <VStack w={'100%'} alignItems={'start'}>
        <HStack color={'#3646B3'} w={'100%'} alignItems={'center'} justifyContent={'start'} gap={0} fontWeight={'600'} fontSize={'16px'}>
          <IconButton icon={<GoPencil />} variant={'ghost'} />
          <Text >{t("edit_answer")}</Text>
        </HStack>
        <Box bgColor={'#F3F3F3'} p={'10px'} borderRadius={'5px'} position={'relative'}>
          <Box bgColor={'#3646B3'} height={'100%'} w={'4px'}
            position={'absolute'} top={'0px'} borderTopRightRadius={'5px'} borderBottomRightRadius={'5px'} right={'0px'} />
          <Text color={'#333333'} fontWeight={'500'} fontSize={'14px'}>آیا می‌توان نذر کرد که فطریه را به زلزله زده‌گان داد؟ اگر نتوانیم آن را انجام دهیم، آیا می‌توان فطریه را یک آیا می‌توان نذر ...</Text>
        </Box>
        <Text color={'#979797'} fontWeight={'800'} fontSize={'18px'} mt={'24px'} >{t("answer_text")}</Text>
        <Textarea bgColor={'#F3F3F3'} />
        <Text color={'#979797'} fontWeight={'800'} fontSize={'18px'} mt={'24px'} >{t("select_references")}</Text>
        <Select bgColor={'#F3F3F3'} height={'40px'} width={'100%'} mt={'27px'}>
          <option>1</option>
          <option>2</option>
          <option>3</option>
        </Select>
        <Text color={'#979797'} fontWeight={'800'} fontSize={'18px'} mt={'24px'} >{t("select_keywords")}</Text>
        <Select bgColor={'#F3F3F3'} height={'40px'} width={'100%'} mt={'27px'}>
          <option>1</option>
          <option>2</option>
          <option>3</option>
        </Select>
      </VStack>
      <VStack w={'100%'}>
        <Button bgColor={'#3646B3'} fontWeight={'800'} fontSize={'14px'} mt={'24px'} leftIcon={<IoArrowBack />} w={'100%'} height={'49px'}>{t("save_and_continue")}</Button>
        <Button color={'#FF0000'} fontWeight={'800'} fontSize={'14px'} mt={'8px'} leftIcon={<IoClose />} w={'100%'} variant={'ghost'}>{t("delete_this_question")}</Button>
      </VStack>
    </VStack>
  )
}

export default AnswerEdit
