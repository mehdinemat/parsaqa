import { HStack, Text } from "@chakra-ui/react";
import { useTranslation } from "react-i18next";

const BUTTON_SHADOW = `
  0px 2px 4px 0px #0000001A,
  0px 8px 8px 0px #00000017,
  0px 18px 11px 0px #0000000D,
  0px 32px 13px 0px #00000003,
  0px 51px 14px 0px #00000000
`;

const ActionButton = ({
  bgColor,
  color,
  onClick,
  isLoading,
  disabled,
  children,
}) => (
  <HStack
    as="button"
    type="button"
    w={{ base: "100%", md: "242px" }}
    maxW="242px"
    flex={1}
    h="36px"
    borderRadius="20px"
    bg={bgColor}
    boxShadow={BUTTON_SHADOW}
    justifyContent={"center"}
    alignItems={"center"}
    cursor={isLoading ? "wait" : disabled ? "not-allowed" : "pointer"}
    opacity={isLoading || disabled ? 0.6 : 1}
    onClick={disabled || isLoading ? undefined : onClick}
  >
    <Text
      fontWeight={"500"}
      fontSize="15px"
      color={color}
      fontFamily={"iransans"}
    >
      {children}
    </Text>
  </HStack>
);

const ActionButtons = ({
  onDelete,
  onEdit,
  onApprove,
  isDeleting,
  isEditDisabled,
  isEditing,
  isApproving,
}) => {
  const { t } = useTranslation();

  return (
    <HStack
      w="100%"
      gap={{ base: "10px", md: "15px" }}
      flexWrap={{ base: "wrap", md: "nowrap" }}
      justifyContent={"space-between"}
    >
      <ActionButton
        bgColor={"#FFFFFF"}
        color="#FF0000"
        onClick={onDelete}
        isLoading={isDeleting}
      >
        {t("delete")}
      </ActionButton>
      <ActionButton
        bgColor={"#EBEDF8"}
        color="#3646B3"
        onClick={onEdit}
        isLoading={isEditing}
        disabled={isEditDisabled}
      >
        {t("edit")}
      </ActionButton>
      <ActionButton
        bgColor={"#3646B3"}
        color="#FFFFFF"
        onClick={onApprove}
        isLoading={isApproving}
      >
        {t("approve")}
      </ActionButton>
    </HStack>
  );
};

export default ActionButtons;
