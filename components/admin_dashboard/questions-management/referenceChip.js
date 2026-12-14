import { HStack, Text } from "@chakra-ui/react";

const RemoveIcon = ({ color, onClick }) => (
  <svg
    width="7"
    height="7"
    viewBox="0 0 7 7"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ cursor: "pointer" }}
    onClick={(e) => {
      e.stopPropagation();
      onClick?.();
    }}
  >
    <path d="M0.5 0.5L6.5 6.5" stroke={color} strokeLinecap="round" />
    <path d="M6.5 0.5L0.5 6.5" stroke={color} strokeLinecap="round" />
  </svg>
);

const ReferenceChip = ({ label, onRemove }) => (
  <HStack
    h="24px"
    minW="fit-content"
    maxW="100%"
    borderRadius="4.67px"
    px="9.34px"
    alignItems={"center"}
    gap="5px"
    justifyContent={"center"}
    bgColor={"#EBEDF8"}
    flexShrink={0}
  >
    {onRemove && <RemoveIcon color="#3646B3" onClick={onRemove} />}
    <Text
      fontWeight={"300"}
      fontSize="13.08px"
      color="#3646B3"
      textAlign={"center"}
      whiteSpace="nowrap"
      noOfLines={1}
      fontFamily={"iransans"}
    >
      {label}
    </Text>
  </HStack>
);

export default ReferenceChip;
