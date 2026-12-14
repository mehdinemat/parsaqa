import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { ReplyIcon } from "../questions-management/shared";
import UserBox from "../questions-management/userBox";
import { useTranslation } from "react-i18next";
import moment from "moment-jalaali";

const CARD_SHADOW = `
  0px 1.02px 1.02px 0px #0000000D,
  0px 3.07px 3.07px 0px #0000000A,
  0px 6.14px 3.07px 0px #00000008,
  0px 10.24px 4.1px 0px #00000003,
  0px 16.38px 5.12px 0px #00000000
`;

const REPLY_BTN_SHADOW = `
  0px 0.54px 1.08px 0px #0000000D,
  0px 1.62px 1.62px 0px #0000000A,
  0px 3.25px 2.16px 0px #00000008,
  0px 5.95px 2.16px 0px #00000003,
  0px 9.2px 2.7px 0px #00000000
`;

const LikeIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M14.2497 8.75005C13.7497 11.25 11.8647 13.604 9.21974 14.13C7.92973 14.3869 6.59155 14.2303 5.39574 13.6824C4.19993 13.1346 3.20746 12.2234 2.55963 11.0786C1.91181 9.93389 1.64165 8.61393 1.78765 7.30672C1.93364 5.99951 2.48833 4.77167 3.37274 3.79805C5.18674 1.80005 8.24974 1.25005 10.7497 2.25005"
      stroke="#29CCCC"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.75 7.75L8.25 10.25L14.25 3.75"
      stroke="#29CCCC"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const DislikeIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g opacity="0.5">
      <path
        d="M6 6L10.25 10.25"
        stroke="#FF0000"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.25 6L6 10.25"
        stroke="#FF0000"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <circle
      opacity="0.5"
      cx="8"
      cy="8"
      r="6.2"
      stroke="#FF0000"
      strokeWidth="1.6"
    />
  </svg>
);
const FALLBACK = {
  content:
    "آیا می‌توان نذر کرد که فطریه را به زلزله‌زده‌گان داد؟ در صورت امکان پاسخ را با ذکر منبع بفرمایید تا با اطمینان عمل کنیم.",
  user: { id: 1, username: "محمد محمدی", first_name: "محمد" },
  likes: 3,
  dislikes: 1,
  created_at: "2026-09-28T14:30:00Z",
};

const CommentCard = ({ data, onReply }) => {
  const { t } = useTranslation();
  const c = data || FALLBACK;

  return (
    <VStack
      as={Box}
      w="100%"
      maxW="719px"
      mx="auto"
      h={{ base: "auto", md: "207px" }}
      bgColor="white"
      borderRadius="15px 15px 0 15px"
      boxShadow={CARD_SHADOW}
      fontFamily="iransans"
      p="12px 14px"
      gap="10px"
      alignItems="stretch"
      overflow="hidden"
    >
      <HStack
        w="100%"
        justifyContent="space-between"
        alignItems="center"
        flexShrink={0}
      >
        <UserBox
          user={c.user}
          variant="small"
          nameColor="#3646B3"
          bg="#EBEDF8"
        />
        <HStack
          as="button"
          type="button"
          onClick={() => onReply?.(c)}
          w="102px"
          h="25px"
          borderRadius="24.61px"
          py="3.04px"
          pr="1.82px"
          pl="3.04px"
          gap="5px"
          bg="#EBEDF8"
          boxShadow={REPLY_BTN_SHADOW}
          alignItems="center"
          justifyContent="center"
          cursor="pointer"
          flexShrink={0}
        >
          <ReplyIcon w={9} />
          <Text
            fontWeight="800"
            fontSize="10px"
            color="#3646B3"
            fontFamily="iransans"
            whiteSpace="nowrap"
          >
            {t("reply_to_comment")}
          </Text>
        </HStack>
      </HStack>

      <Text
        w="100%"
        fontWeight="400"
        fontSize="13px"
        lineHeight="188%"
        textAlign="justify"
        color="#333333"
        fontFamily="iransans"
        noOfLines={4}
      >
        {c.content}
      </Text>

      <Box
        w="100%"
        h="0px"
        mt="auto"
        borderTop="0.5px solid #A3A3A3"
        opacity="0.5"
        flexShrink={0}
      />

      <HStack w="100%" justifyContent="space-between" alignItems="center">
        <HStack gap="28px">
          <HStack gap="4px" alignItems="center">
            <Text
              fontSize="13px"
              fontWeight="600"
              color="#29CCCC"
              fontFamily="iransans"
              pt={"5px"}
            >
              {c.likes ?? 0}
            </Text>
            <LikeIcon />
          </HStack>
          <HStack gap="4px" alignItems="center">
            <Text
              fontSize="13px"
              fontWeight="600"
              color="#FF0000"
              fontFamily="iransans"
              pt={"3px"}
            >
              {c.dislikes ?? 0}
            </Text>
            <DislikeIcon />
          </HStack>
        </HStack>
        <Text
          fontWeight="500"
          fontSize="15px"
          color="#999999"
          fontFamily="iransans"
          whiteSpace="nowrap"
        >
          {moment(c.created_at).format("jYYYY/jMM/jDD")}
        </Text>
      </HStack>
    </VStack>
  );
};

export default CommentCard;
