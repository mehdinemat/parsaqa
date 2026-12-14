import { Box, Divider, HStack, Icon, Text, VStack } from "@chakra-ui/react";
import { pickAdminText, pickLocalizedField } from "@/components/lib/localize";
import { useTranslation } from "react-i18next";
import { IoChatbubbleEllipsesOutline, IoEyeOutline } from "react-icons/io5";
import TagChip from "../questions-management/tagChip";
import UserBox from "../questions-management/userBox";

const LikeIcon = ({ color = "#999999" }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M17.8125 10.9373C17.1875 14.0623 14.8313 17.0048 11.525 17.6623C9.91249 17.9834 8.23976 17.7876 6.745 17.1028C5.25024 16.418 4.00965 15.279 3.19987 13.848C2.39009 12.4171 2.0524 10.7672 2.23489 9.13316C2.41738 7.49914 3.11074 5.96434 4.21625 4.74731C6.48375 2.24981 10.3125 1.56231 13.4375 2.81231"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7.1875 9.6875L10.3125 12.8125L17.8125 4.6875"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const QuestionCard = ({ data, locale, selected, onSelect, mobileCompact }) => {
  const { t } = useTranslation();

  const text = pickAdminText(data, locale);
  const sourceName = data?.source
    ? pickLocalizedField(data.source, "source_name", locale)
    : "";

  return (
    <VStack
      as={Box}
      w="100%"
      maxW="735px"
      bgColor={selected ? "#EBEDF8" : "#FFFFFF"}
      borderRadius="10px"
      p={mobileCompact ? { base: "12px", lg: "23.63px" } : "23.63px"}
      gap="18.9px"
      alignItems="stretch"
      justifyContent={"space-between"}
      cursor="pointer"
      overflow="hidden"
      onClick={() => onSelect?.(data)}
    >
      <Text
        noOfLines={2}
        fontWeight="500"
        fontSize={mobileCompact ? { base: "15px", lg: "19.02px" } : "19.02px"}
        lineHeight="150%"
        fontFamily="iransans"
      >
        <Text fontWeight="700" as="span" color="#3646B3">
          {t("question_label")}
        </Text>
        {text}
      </Text>
      <UserBox
        user={data?.user}
        variant="small"
        bg={selected ? "#FFFFFF" : "#EBEDF8"}
      />
      <Divider w="100%" borderColor="#3646B333" />
      <HStack
        w="100%"
        flexDirection={mobileCompact ? { base: "column", lg: "row" } : "row"}
        alignItems={mobileCompact ? { base: "start", lg: "center" } : "center"}
        justifyContent="space-between"
      >
        <Box w={mobileCompact ? { base: "100%", lg: "189px" } : "189px"} maxW={mobileCompact ? { base: "100%", lg: "189px" } : "189px"} flexShrink={0}>
          <HStack flexWrap="wrap" gap="4.73px">
            {data?.tags?.map((tag) => (
              <TagChip
                key={tag?.id ?? tag?.name}
                label={pickLocalizedField(tag, "name", locale) || tag?.name}
              />
            ))}
          </HStack>
        </Box>
        <HStack gap="14px" flexWrap={mobileCompact ? { base: "wrap", lg: "nowrap" } : "nowrap"} color="#999999" flexShrink={0}>
          <HStack gap="5px">
            <LikeIcon />
            <Text fontWeight="400" fontSize="12px" whiteSpace="nowrap">
              {data?.like_count ?? 0} {t("like")}
            </Text>
          </HStack>
          <HStack gap="5px">
            <Icon as={IoEyeOutline} fontSize="16px" />
            <Text fontWeight="400" fontSize="12px" whiteSpace="nowrap">
              {data?.viewer ?? 0} {t("view")}
            </Text>
          </HStack>
          <HStack gap="5px">
            <Icon as={IoChatbubbleEllipsesOutline} fontSize="16px" />
            <Text fontWeight="400" fontSize="12px" whiteSpace="nowrap">
              {data?.answer_count ?? 0} {t("answer_one")}
            </Text>
          </HStack>
        </HStack>
      </HStack>
      {sourceName && (
        <Text
          w="100%"
          textAlign={mobileCompact ? { base: "right", lg: "end" } : "end"}
          fontWeight="300"
          fontSize="14.93px"
          color="#999999"
          fontFamily="iransans"
        >
          {sourceName}
        </Text>
      )}
    </VStack>
  );
};

export default QuestionCard;
