import {
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  Divider,
  Grid,
  GridItem,
  HStack,
  Icon,
  Image,
  Text,
  useBreakpointValue,
  VStack,
} from "@chakra-ui/react";
import { useRouter } from "next/router";
import { IoChatbubbleEllipsesOutline, IoEyeOutline } from "react-icons/io5";
import { LuMessageSquareText } from "react-icons/lu";
import { PiBookmarkSimpleFill } from "react-icons/pi";
import { pickLocalizedField, pickLocalizedText } from "@/components/lib/localize";

const BookmarkCard = ({ item }) => {
  const currentSize = useBreakpointValue({ base: "base", md: "md", lg: "lg" });
  const { locale } = useRouter();

  return (
    <Grid
      templateColumns="repeat(4, 1fr)"
      gap={{ base: "2px", md: 2 }}
      height={"fit-content"}
      w={"100%"}
    >
      <GridItem colSpan={{ base: 4, md: 4 }} height={"100%"}>
        <Card
          as={VStack}
          height={"100%"}
          w={"100%"}
          bgColor={"#FFFFFF"}
          variant={"unstyled"}
          flexShrink={0}
          gap={0}
          padding={"10px"}
          borderRadius={"20px"}
          border="1px solid #FFFFFF"
          transition={"all 0.3s ease"}
          _hover={{ border: "1px", borderColor: "#00D2A1" }}
          boxShadow={`
        0px 2.92px 5.85px 0px #0000000D,
        0px 10.72px 10.72px 0px #0000000A,
        0px 24.37px 14.62px 0px #00000008,
        0px 42.89px 17.55px 0px #00000003,
        0px 67.26px 18.52px 0px #00000000
      `}
          cursor={"pointer"}
        >
          <HStack w={"100%"} alignItems={"start"}>
            <Icon fontSize={"25px"} color={"#3646B3"}>
              <PiBookmarkSimpleFill />
            </Icon>
            <VStack w={"100%"} alignItems={"start"}>
              <Box
                bgColor={"#F0F0F0B2"}
                w={"100%"}
                borderRadius={"10px"}
                p={"10px"}
              >
                <Text
                  fontFamily={"iransans"}
                  fontWeight={"800"}
                  fontSize={{ base: "10px", md: "18px" }}
                  color={"#333333"}
                >
                  {pickLocalizedText(item?.question, "title", locale)}
                </Text>
                <Text
                  pr={"10px"}
                  mt={"5px"}
                  fontFamily={"iransans"}
                  fontWeight={"300"}
                  fontSize={"11px"}
                >
                  {pickLocalizedText(item?.question, "content", locale)}
                </Text>
              </Box>
              <HStack w={"100%"} justifyContent={"space-between"}>
                <HStack flexWrap="wrap" gap="4px">
                  {item?.question?.tags?.map((tag) => (
                    <Badge
                      key={tag?.id}
                      bgColor={"#29CCCC2B"}
                      color={"#16A6A6"}
                      fontSize={{ base: "7px", md: "12px" }}
                      padding={{ base: "2px", md: "5px" }}
                      borderRadius={{ base: "3px", md: "5px" }}
                      fontWeight={"300"}
                      h={{ base: "16px", md: "25px" }}
                    >
                      {pickLocalizedField(tag, "name", locale)}
                    </Badge>
                  ))}
                </HStack>
              </HStack>
              <HStack w={"100%"} justifyContent={"end"}></HStack>
            </VStack>
          </HStack>
          <HStack
            w={"100%"}
            alignItems={"start"}
            justifyContent={"space-between"}
            pr={"30px"}
            mt={"10px"}
          >
            <HStack
              alignItems="center"
              gap={{ base: "6px", md: "10px" }}
              flexWrap="wrap"
            >
              {(Array.isArray(item?.question?.source)
                ? item.question.source
                : item?.question?.source
                  ? [item.question.source]
                  : []
              ).map((source, index) => (
                <HStack
                  key={source?.id ?? index}
                  alignItems="center"
                  gap={{ base: "6px", md: "10px" }}
                >
                  <Text
                    fontWeight="300"
                    fontSize={{ base: "7px", md: "15px" }}
                    color="#999999"
                    whiteSpace="nowrap"
                  >
                    {pickLocalizedField(source, "source_name", locale)}
                  </Text>

                  {index <
                    (Array.isArray(item?.question?.source)
                      ? item.question.source.length
                      : 0) -
                      1 && (
                    <Divider
                      orientation="vertical"
                      borderColor="#D2D2D2"
                      height={{ base: "14px", md: "15px" }}
                    />
                  )}
                </HStack>
              ))}

              {item?.question?.categories?.[0]?.name && (
                <>
                  {(Array.isArray(item?.question?.source)
                    ? item.question.source.length > 0
                    : !!item?.question?.source) && (
                    <Divider
                      orientation="vertical"
                      borderColor="#D2D2D2"
                      height={{ base: "14px", md: "20px" }}
                    />
                  )}

                  <Text
                    fontWeight="300"
                    fontSize={{ base: "7px", md: "15px" }}
                    color="#999999"
                    whiteSpace="nowrap"
                  >
                    {pickLocalizedField(
                      item?.question?.categories?.[0],
                      "name",
                      locale,
                    )}
                  </Text>
                </>
              )}
            </HStack>
            <HStack>
              <HStack gap={"14px"} color={"#999999"}>
                <HStack gap={"5px"}>
                  <svg
                    width={currentSize == "base" ? "12" : "19"}
                    height={currentSize == "base" ? "12" : "19"}
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M17.8125 10.9373C17.1875 14.0623 14.8313 17.0048 11.525 17.6623C9.91249 17.9834 8.23976 17.7876 6.745 17.1028C5.25024 16.418 4.00965 15.279 3.19987 13.848C2.39009 12.4171 2.0524 10.7672 2.23489 9.13316C2.41738 7.49914 3.11074 5.96434 4.21625 4.74731C6.48375 2.24981 10.3125 1.56231 13.4375 2.81231"
                      stroke="#999999"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M7.1875 9.6875L10.3125 12.8125L17.8125 4.6875"
                      stroke="#999999"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>

                  <Text
                    fontWeight={"400"}
                    fontSize={{ base: "6px", md: "12px" }}
                  >
                    {item?.question?.like_count} پسند
                  </Text>
                </HStack>
                <HStack gap={"5px"}>
                  <Icon fontSize={"22px"}>
                    <IoEyeOutline fontSize={{ base: "14px", md: "25px" }} />
                  </Icon>
                  <Text
                    fontWeight={"400"}
                    fontSize={{ base: "6px", md: "12px" }}
                  >
                    {item?.question?.viewer} بازدید
                  </Text>
                </HStack>
                <HStack gap={"5px"}>
                  <Icon fontSize={"21px"}>
                    <LuMessageSquareText
                      width={"15px"}
                      height={"10px"}
                      fontSize={{ base: "14px", md: "22px" }}
                    />
                  </Icon>
                  <Text
                    fontWeight={"400"}
                    fontSize={{ base: "6px", md: "12px" }}
                  >
                    {item?.question?.answer_count} جواب
                  </Text>
                </HStack>
              </HStack>
            </HStack>
          </HStack>
        </Card>
      </GridItem>
    </Grid>
  );
};

export default BookmarkCard;
