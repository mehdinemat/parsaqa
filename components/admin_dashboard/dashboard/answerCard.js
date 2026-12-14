import {
  Box,
  HStack,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  Text,
  VStack,
  useDisclosure,
} from "@chakra-ui/react";
import { pickAdminText } from "@/components/lib/localize";
import { useTranslation } from "react-i18next";
import UserBox from "../questions-management/userBox";

const CARD_SHADOW = `
  0px 1.02px 1.02px 0px #0000000D,
  0px 3.07px 3.07px 0px #0000000A,
  0px 6.14px 3.07px 0px #00000008,
  0px 10.24px 4.1px 0px #00000003,
  0px 16.38px 5.12px 0px #00000000
`;

const ViewFullIcon = () => (
  <svg
    width="6"
    height="10"
    viewBox="0 0 6 10"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M5.20703 0.5L0.707031 5L5.20703 9.5"
      stroke="#3646B3"
      strokeLinecap="round"
    />
  </svg>
);

const AnswerCard = ({ data, locale, selected, onSelect }) => {
  const { t } = useTranslation();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const isRtl = ["fa", "ar"].includes(locale);

  const text = pickAdminText(data, locale);

  return (
    <VStack
      as={Box}
      w="100%"
      maxW="742px"
      h="150px"
      bgColor={selected ? "#EBEDF8" : "#FAFAFA"}
      borderRadius="10px"
      p="20px"
      boxShadow={CARD_SHADOW}
      alignItems="stretch"
      cursor="pointer"
      onClick={() => onSelect?.(data)}
    >
      <Text
        noOfLines={2}
        fontSize="16px"
        fontWeight="400"
        lineHeight="160%"
        textAlign="justify"
        fontFamily="iransans"
      >
        <Text as="span" fontWeight="700" fontSize="20px">
          {t("answer_label")}
        </Text>
        {text}
      </Text>
      <HStack
        w="100%"
        mt="auto"
        alignItems="center"
        justifyContent="space-between"
      >
        <UserBox
          user={data?.user}
          variant="small"
          nameColor="#3646B3"
          bg={selected ? "#FFFFFF" : "#EBEDF8"}
        />
        <HStack
          gap="4px"
          color="#3646B3"
          cursor="pointer"
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
        >
          <Text
            fontWeight="500"
            fontSize="12px"
            fontFamily="iransans"
            whiteSpace="nowrap"
          >
            {t("view_full")}
          </Text>
          <ViewFullIcon />
        </HStack>
      </HStack>

      <Modal isCentered isOpen={isOpen} onClose={onClose} size="lg">
        <ModalOverlay bg="#3646B380" backdropFilter="blur(8px)" />
        <ModalContent
          borderRadius="15px"
          fontFamily="iransans"
          className="gray-scrollbar"
          containerProps={{ dir: isRtl ? "ltr" : "rtl" }}
        >
          <ModalHeader
            fontSize="18px"
            fontWeight="800"
            color="#3646B3"
            dir={isRtl ? "rtl" : "ltr"}
          >
            {t("full_answer")}
          </ModalHeader>
          <ModalCloseButton left={isRtl ? "12px" : undefined} />
          <ModalBody dir={isRtl ? "rtl" : "ltr"}>
            <Text
              fontSize="16px"
              fontWeight="400"
              lineHeight="180%"
              textAlign="justify"
              whiteSpace="pre-wrap"
            >
              {text}
            </Text>
          </ModalBody>
        </ModalContent>
      </Modal>
    </VStack>
  );
};

export default AnswerCard;
