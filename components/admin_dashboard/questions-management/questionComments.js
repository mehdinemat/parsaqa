import { Box, Center, HStack, Text, Textarea, VStack } from "@chakra-ui/react";
import { useTranslation } from "react-i18next";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import CommentCard from "../comments/commentCard";
import { mockComments } from "./mockData";
import { BackIcon, ReplyIcon } from "./shared";

const DETAIL_SHADOW = `
  0px 1px 2px 0px #0000000D,
  0px 3px 3px 0px #0000000A,
  0px 6px 4px 0px #00000008,
  0px 11px 4px 0px #00000003,
  0px 17px 5px 0px #00000000
`;

const INPUT_SHADOW = `
  0px 11px 25px 0px #0000001A,
  0px 45px 45px 0px #00000017,
  0px 102px 61px 0px #0000000D,
  0px 181px 72px 0px #00000003,
  0px 282px 79px 0px #00000000
`;

const SendIcon = () => (
  <svg
    width="40"
    height="40"
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="40" height="40" rx="20" fill="#3646B3" />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M9.72069 18.7846L25.2645 11.1208C26.0776 10.7199 27 11.3658 27 12.3361V16.3242C27 17.1673 26.4516 17.893 25.6905 18.0566L20.0017 19.2808C19.2766 19.4366 19.2766 20.5633 20.0017 20.7194L25.6905 21.9435C26.4516 22.1072 27 22.8327 27 23.676L27 27.6638C27 28.6341 26.0776 29.2802 25.2645 28.8791L9.72069 21.2155C8.75977 20.7416 8.75977 19.2583 9.72069 18.7846Z"
      fill="white"
    />
  </svg>
);

const CloseIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 12 12"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M1 1L11 11M11 1L1 11"
      stroke="#3646B3"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const COMMENT_TEXTAREA_MIN = 40; // یک خط (line-height فعلی 40px)
const COMMENT_TEXTAREA_MAX = 120; // سه خط؛ بعد از این اسکرول داخلی فعال می‌شود

const CommentInput = ({ locale, replyingTo, onClearReply, onSend }) => {
  const { t } = useTranslation();
  const isRtl = ["fa", "ar"].includes(locale);
  const [value, setValue] = useState("");
  const textareaRef = useRef(null);

  // همون الگوی result_search: ارتفاع واقعی محتوا اندازه گرفته می‌شود
  // و ارتفاع textarea بین MIN و MAX تنظیم می‌گردد
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.minHeight = "0px";
    el.style.height = "auto";
    const natural = el.scrollHeight;
    el.style.height = `${Math.min(
      Math.max(natural, COMMENT_TEXTAREA_MIN),
      COMMENT_TEXTAREA_MAX,
    )}px`;
  }, [value]);

  const send = () => {
    const text = value.trim();
    if (!text) return;
    onSend(text);
    setValue("");
  };

  return (
    <Box
      w="100%"
      minH="63px"
      bgColor="white"
      borderRadius="30px"
      pt="11px"
      pb="11px"
      px="12px"
      boxShadow={INPUT_SHADOW}
      dir={isRtl ? "rtl" : "ltr"}
    >
      {replyingTo && (
        <HStack
          w="100%"
          h="38px"
          alignItems="center"
          gap="8px"
          mb="11px"
          flexShrink={0}
        >
          <Box
            as="button"
            type="button"
            display="flex"
            alignItems="center"
            justifyContent="center"
            cursor="pointer"
            aria-label="close reply"
            onClick={onClearReply}
            flexShrink={0}
          >
            <CloseIcon />
          </Box>

          <Box
            flex="1"
            minW={0}
            h="38px"
            borderRadius="10px"
            bgColor="#EBEDF8"
            borderInlineStart="4px solid #3646B3"
            display="flex"
            alignItems="center"
            ps="10px"
            pe="8px"
            overflow="hidden"
          >
            <Text flex="1" minW={0} noOfLines={1} fontFamily="iransans">
              <Text as="span" fontWeight="800" fontSize="14px" color="#3646B3">
                دیدگاه :{" "}
              </Text>

              <Text
                as="span"
                fontWeight="400"
                fontSize="14px"
                color="#333333"
                opacity={0.4}
              >
                {replyingTo.content}
              </Text>
            </Text>
          </Box>

          {/* Reply icon - خارج از باکس آبی */}
          <Box flexShrink={0} display="flex" alignItems="center">
            <ReplyIcon w={22} />
          </Box>
        </HStack>
      )}
      <HStack w="100%" alignItems="center" gap="11px" flexWrap="nowrap">
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          flex="1"
          minW={0}
          minH="0"
          rows={1}
          py="0"
          px="0"
          lineHeight="40px"
          overflowY="auto"
          resize="none"
          border="none"
          bg="transparent"
          fontSize="20px"
          fontWeight="500"
          color="black"
          fontFamily="iransans"
          dir={isRtl ? "rtl" : "ltr"}
          textAlign={isRtl ? "right" : "left"}
          ps={"15px"}
          placeholder={t("write_comment")}
          _placeholder={{
            color: "#000000",
            opacity: 0.5,
            fontWeight: "700",
            fontSize: "20px",
            lineHeight: "40px",
          }}
          _focus={{
            boxShadow: "none",
            outline: "none",
            borderColor: "none",
          }}
          sx={{
            "&::-webkit-scrollbar": {
              width: "none",
            },
            "&::-webkit-scrollbar-track": {
              background: "#F0F1F7",
              borderRadius: "10px",
            },
            "&::-webkit-scrollbar-thumb": {
              background: "#C4C7D4",
              borderRadius: "10px",
            },
            "&::-webkit-scrollbar-thumb:hover": {
              background: "#AEB2C2",
            },
            scrollbarWidth: "thin",
            scrollbarColor: "#C4C7D4 #F0F1F7",
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
        />
        <Box
          as="button"
          type="button"
          cursor="pointer"
          flexShrink={0}
          display="flex"
          alignItems="center"
          aria-label={t("write_comment")}
          onClick={send}
        >
          <SendIcon />
        </Box>
      </HStack>
    </Box>
  );
};

const QuestionComments = ({ question, locale, onBack }) => {
  const { t } = useTranslation();
  const isRtl = ["fa", "ar"].includes(locale);

  const initial = mockComments[question?.id] || [];
  const [extra, setExtra] = useState([]);
  const [replyingTo, setReplyingTo] = useState(null);
  const comments = [...initial, ...extra];

  // ارتفاع زنده‌ی ناحیه‌ی ورودی (absolute) برای pb ناحیه‌ی اسکرول
  const inputAreaRef = useRef(null);
  const [inputAreaH, setInputAreaH] = useState(110);

  useEffect(() => {
    const el = inputAreaRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(() => setInputAreaH(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const handleSend = (text) => {
    setExtra((prev) => [
      ...prev,
      {
        id: Date.now(),
        content: text,
        user: { id: "admin", username: "ادمین", first_name: "ادمین" },
        likes: 0,
        dislikes: 0,
        created_at: new Date().toISOString(),
      },
    ]);
    setReplyingTo(null);
  };

  return (
    <VStack
      as={Box}
      w="100%"
      maxW="789px"
      mx="auto"
      h="100%"
      maxH="100%"
      bgColor="white"
      borderRadius="20px"
      position="relative"
      overflow="hidden"
      boxShadow={DETAIL_SHADOW}
      alignItems="stretch"
      display="flex"
      flexDirection="column"
    >
      <Box w="100%" flex="1" minH="0" px={{ base: "12px", lg: "23px" }} pt={{ base: "12px", lg: "23px" }}>
        <Box
          w="100%"
          maxW="742px"
          mx="auto"
          h="100%"
          minH="0"
          bgColor="#FAFAFA"
          borderRadius="10px"
          pt="10px"
          px="10px"
          display="flex"
          flexDirection="column"
          gap="23px"
          fontFamily="iransans"
        >
          <HStack w="100%" alignItems="center" gap="10px" flexShrink={0}>
            <Box
              as="button"
              type="button"
              display="flex"
              alignItems="center"
              cursor="pointer"
              onClick={onBack}
            >
              <BackIcon />
            </Box>
            <Text
              fontWeight="700"
              fontSize={{ base: "18px", lg: "25px" }}
              color="#3646B3"
              fontFamily="iransans"
              noOfLines={1}
            >
              {t("comments_label")}
            </Text>
          </HStack>

          <Box
            flex="1"
            minH="120px"
            maxH={{ base: "60vh", xl: "none" }}
            overflowY="auto"
            overflowX="hidden"
            className="thin-scrollbar"
            dir={isRtl ? "ltr" : "rtl"}
            pb={`${inputAreaH}px`}
            sx={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              "&::-webkit-scrollbar": {
                display: "none",
                width: "0px",
                height: "0px",
              },
            }}
          >
            <VStack
              w="calc(100% - 10px)"
              gap="15px"
              alignItems="stretch"
              dir={isRtl ? "rtl" : "ltr"}
              mr={isRtl ? "10px" : "0px"}
              ml={isRtl ? "0px" : "10px"}
            >
              {comments.length ? (
                comments.map((c) => (
                  <CommentCard key={c.id} data={c} onReply={setReplyingTo} />
                ))
              ) : (
                <Center py="40px">
                  <Text fontSize="14px" color="gray.500" fontFamily="iransans">
                    {t("no_data")}
                  </Text>
                </Center>
              )}
            </VStack>
          </Box>
        </Box>
      </Box>

      <Box
        ref={inputAreaRef}
        position="absolute"
        bottom="0"
        left="0"
        right="0"
        w="100%"
        minH={replyingTo ? "148px" : "100px"}
        zIndex={1}
        borderRadius="0 0 20px 20px"
        backgroundImage="linear-gradient(180deg, rgba(223, 227, 255, 0) 0%, #DFE3FF 100%)"
        backdropFilter="blur(30px)"
        px="12px"
        pt="10px"
        display="flex"
        flexDirection="column"
        alignItems="center"
      >
        <Box w="100%" maxW="719px">
          <CommentInput
            locale={locale}
            replyingTo={replyingTo}
            onClearReply={() => setReplyingTo(null)}
            onSend={handleSend}
          />
        </Box>
      </Box>
    </VStack>
  );
};

export default QuestionComments;
