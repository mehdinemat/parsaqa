import {
  Button,
  HStack,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
} from "@chakra-ui/react";
import { useTranslation } from "react-i18next";

const ConfirmDeleteModal = ({ isOpen, onClose, onConfirm, isLoading }) => {
  const { t } = useTranslation();

  return (
    <Modal isCentered isOpen={isOpen} onClose={onClose} size="md">
      <ModalOverlay bg="#3646B380" backdropFilter="blur(8px)" />
      <ModalContent
        bg="white"
        borderRadius="20px"
        px="14px"
        pt={"14px"}
        pb={"5px"}
        w="85%"
        maxW="340px"
        mx="auto"
      >
        {/* <ModalHeader fontSize="16px" fontWeight="800">
          {t("delete")}
        </ModalHeader> */}
        {/* <ModalCloseButton /> */}
        <ModalBody>
          <Text
            fontSize="16px"
            fontWeight="700"
            color="#333"
            fontFamily="iransans"
            textAlign="center"
          >
            {t("delete_this_item")}
          </Text>
        </ModalBody>
        <ModalFooter gap="10px" justifyContent={"center"}>
          <Button
            flex="1"
            bgColor="#EEEEEE"
            color="#333"
            borderRadius="12px"
            h="40px"
            onClick={onClose}
          >
            {t("cancel")}
          </Button>
          <Button
            flex="1"
            bgColor="#E53E3E"
            color="white"
            borderRadius="12px"
            h="40px"
            isLoading={isLoading}
            onClick={onConfirm}
          >
            {t("confirm")}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default ConfirmDeleteModal;
