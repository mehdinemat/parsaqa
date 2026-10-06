import {
  Box,
  Card,
  Divider,
  Grid,
  GridItem,
  HStack,
  Icon,
  Text,
  VStack,
} from "@chakra-ui/react";
import moment from "moment-jalaali";
import { useRouter } from "next/router";
import { IoChatbubbleEllipsesOutline } from "react-icons/io5";
import { pickLocalizedText } from "@/components/lib/localize";

const CommentCard = ({
  titleFontSize = "14px",
  fontSize = "14px",
  dateFontSize = "14px",
  data,
}) => {
  const { locale } = useRouter();

  return (
    <Grid
      templateColumns="repeat(4, 1fr)"
      gap={2}
      height={"fit-content"}
      w={"100%"}
    >
      <GridItem colSpan={4} height={"100%"}>
        <Card
          as={VStack}
          height={"100%"}
          w={"100%"}
          bgColor={"white"}
          variant={"unstyled"}
          flexShrink={0}
          gap={0}
          padding={"10px"}
          px={"15px"}
          borderRadius={"15px"}
          border="1px solid #FFFFFF"
          transition={"all 0.3s ease"}
          _hover={{ border: "1px", borderColor: "#00D2A1" }}
          cursor={"pointer"}
          boxShadow={`
        3.32px 3.32px 3.32px 0px #1619240D,
        -3.32px -1.66px 3.32px 0px #FFFFFF,
        0px 2.92px 5.85px 0px #0000000D,
        0px 10.72px 10.72px 0px #0000000A,
        0px 24.37px 14.62px 0px #00000008,
        0px 42.89px 17.55px 0px #00000003,
        0px 67.26px 18.52px 0px #00000000
      `}
        >
          <HStack w={"100%"} alignItems={"start"}>
            <VStack w={"100%"} alignItems={"start"}>
              {/* <Box
                display={"flex"}
                height={"38px"}
                bgColor={"#F3F3F3"}
                w={"100%"}
                alignItems={"center"}
                p={"8px"}
                position={"relative"}
                pr={"10px"}
                borderRadius={"5px"}
              >
                <Box
                  bgColor={"#3646B3"}
                  height={"90%"}
                  w={"3px"}
                  position={"absolute"}
                  zIndex={"9999"}
                  borderTopRightRadius={"10px"}
                  borderBottomRightRadius={"10px"}
                  right={"1px"}
                />
                <Text fontSize={titleFontSize}></Text>
              </Box> */}
              <Box
                alignItems={"start"}
                bgColor={"#F0F0F0B2"}
                w={"100%"}
                p={"10px"}
                borderRadius={"5px"}
                as={HStack}
                borderInlineStart={"4px solid #3646B3"}
              >
                <Text
                  fontFamily={"iransans"}
                  fontSize={"14px"}
                  fontWeight={"800"}
                  color={"#3646B3"}
                  opacity={".4"}
                  pt={"3px"}
                >
                  پاسخ:{" "}
                </Text>
                <Text
                  fontWeight={"400"}
                  fontSize={"16px"}
                  opacity={".4"}
                  fontFamily={"iransans"}
                  noOfLines={1}
                >
                  {pickLocalizedText(data?.answer, "content", locale)}
                </Text>
              </Box>
              <HStack w={"100%"} justifyContent={"start"} color={"#333333"}>
                <Text
                  fontFamily={"iransans"}
                  fontWeight={"400"}
                  align={"justify"}
                  fontSize={{ base: "12px", md: "15px" }}
                  noOfLines={2}
                >
                  {data?.content}
                </Text>
                {/* <Text
                  fontFamily={"iransans"}
                  fontWeight={"400"}
                  align={"justify"}
                  fontSize={{ base: "12px", md: "15px" }}
                  noOfLines={2}
                >
                  پاسخ اجمالی: {data?.answer?.content}
                </Text> */}
              </HStack>
              <Divider my={"10px"} />
            </VStack>
          </HStack>
          <HStack
            w={"100%"}
            alignItems={"start"}
            justifyContent={"space-between"}
          >
            <HStack w={"100%"} justifyContent={"start"}>
              <Text fontWeight={"500"} fontSize={"14px"} color={"#99999999"}>
                {moment(data?.created_at).format("hh:mm:ss jYYYY/jMM/jDD")}
              </Text>
            </HStack>

            <HStack w={"100%"} justifyContent={"end"}>
              <HStack gap={"30px"} color={"#99999999"}>
                <HStack
                  gap={"5px"}
                  alignItems={"center"}
                  justifyContent={"center"}
                >
                  <Text fontWeight={"600"} fontSize={dateFontSize}>
                    {data?.like_count}
                  </Text>
                  <Icon width="15px" height="15px">
                    <svg
                      viewBox="0 0 14 14"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M12.9851 7.47197C12.4851 9.97197 10.6001 12.326 7.95509 12.852C6.66508 13.1089 5.3269 12.9522 4.13109 12.4044C2.93528 11.8565 1.94281 10.9453 1.29498 9.80056C0.647157 8.65581 0.377006 7.33586 0.522998 6.02864C0.668989 4.72143 1.22368 3.49359 2.10809 2.51997C3.92209 0.52197 6.98509 -0.0280304 9.48509 0.97197"
                        stroke="#999999"
                        stroke-width="0.97"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                      <path
                        d="M4.48438 6.47192L6.98438 8.97192L12.9844 2.47192"
                        stroke="#999999"
                        stroke-width="0.97"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>
                  </Icon>
                </HStack>
                <HStack gap={"2px"}>
                  <Text fontWeight={"600"} fontSize={dateFontSize}>
                    {data?.comment_count}
                  </Text>
                  <Icon width="17px" height="17px">
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M6 6L10.25 10.25"
                        stroke="#999999"
                        stroke-width="0.97"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                      <path
                        d="M10.25 6L6 10.25"
                        stroke="#999999"
                        stroke-width="0.97"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                      <circle
                        cx="8"
                        cy="8"
                        r="6.515"
                        stroke="#999999"
                        stroke-width="0.97"
                      />
                    </svg>
                  </Icon>
                </HStack>
                <HStack gap={"8px"}>
                  <Icon width="17px" height="17px">
                    <svg
                      viewBox="0 0 16 14"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M0.974739 5.16612C0.974739 4.33954 0.974739 3.74787 1.01373 3.28487C1.05077 2.82772 1.12095 2.53822 1.23987 2.30526L0.37235 1.86273C0.171554 2.25555 0.0838273 2.68833 0.0409388 3.20591C-1.77928e-07 3.71765 0 4.35611 0 5.16612H0.974739ZM0.974739 6.3358V5.16612H0V6.3358H0.974739ZM0 6.3358V11.2095H0.974739V6.3358H0ZM0 11.2095V13.0751H0.974739V11.2095H0ZM0 13.0751C0 13.8998 0.997158 14.3131 1.58103 13.7292L0.891886 13.0401C0.900273 13.0344 0.90948 13.0302 0.919178 13.0274L0.944522 13.0293C0.952613 13.0339 0.959488 13.0404 0.964574 13.0482C0.96966 13.056 0.972811 13.0649 0.973764 13.0742L0 13.0751ZM1.58103 13.7292L3.47104 11.8392L2.7819 11.15L0.890911 13.041L1.58103 13.7292ZM10.4297 10.7221H3.81513V11.6969H10.4297V10.7221ZM13.2906 10.457C13.0576 10.5759 12.7681 10.6461 12.3109 10.6841C11.847 10.7221 11.2563 10.7221 10.4297 10.7221V11.6969C11.2407 11.6969 11.8782 11.6969 12.3899 11.655C12.9075 11.613 13.3403 11.5253 13.7331 11.3255L13.2906 10.457ZM14.355 9.39161C14.1214 9.84985 13.7488 10.2234 13.2906 10.457L13.7331 11.3255C14.3753 10.9984 14.8973 10.4763 15.2244 9.83414L14.355 9.39161ZM14.6211 6.53075C14.6211 7.35733 14.6211 7.94899 14.5821 8.41199C14.545 8.86915 14.4749 9.15864 14.355 9.39161L15.2244 9.83414C15.4243 9.44132 15.512 9.00854 15.5539 8.49095C15.5958 7.97921 15.5958 7.34076 15.5958 6.53075H14.6211ZM14.6211 5.16612V6.53075H15.5958V5.16612H14.6211ZM14.355 2.30526C14.4739 2.53822 14.5451 2.82772 14.5831 3.28487C14.6211 3.74787 14.6211 4.33954 14.6211 5.16612H15.5958C15.5958 4.35513 15.5958 3.71765 15.5539 3.20591C15.512 2.68833 15.4243 2.25555 15.2244 1.86273L14.355 2.30526ZM13.2906 1.23987C13.749 1.4737 14.1216 1.84665 14.355 2.30526L15.2244 1.86273C14.8973 1.22057 14.3753 0.698495 13.7331 0.371375L13.2906 1.23987ZM10.4297 0.974739C11.2563 0.974739 11.847 0.974739 12.3109 1.01373C12.7681 1.05077 13.0576 1.12095 13.2906 1.23987L13.7331 0.371375C13.3403 0.170579 12.9075 0.0838273 12.3899 0.0409388C11.8782 -1.77928e-07 11.2397 0 10.4297 0V0.974739ZM5.16612 0.974739H10.4297V0H5.16612V0.974739ZM2.30526 1.23987C2.53822 1.12192 2.82772 1.05077 3.28487 1.01275C3.74787 0.974739 4.33954 0.974739 5.16612 0.974739V0C4.35513 0 3.71765 2.1424e-07 3.20592 0.041914C2.68833 0.0838277 2.25555 0.171554 1.86273 0.371375L2.30526 1.23987ZM1.23987 2.30526C1.47354 1.8465 1.8465 1.47354 2.30526 1.23987L1.86273 0.371375C1.22072 0.698241 0.699635 1.22093 0.37235 1.86273L1.23987 2.30526ZM3.47104 11.8392C3.56238 11.7481 3.68612 11.6969 3.81513 11.6969V10.7221C3.42748 10.7225 3.05584 10.8767 2.7819 11.151L3.47104 11.8392Z"
                        fill="#999999"
                      />
                      <path
                        d="M4.38672 4.38635H11.2099M4.38672 7.31057H9.26041"
                        stroke="#999999"
                        stroke-width="0.974739"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>
                  </Icon>
                  <Text
                    fontWeight={"400"}
                    fontSize={{ base: "6px", md: "12px" }}
                  >
                    {/* {item?.question?.answer_count} */}
                    جواب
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

export default CommentCard;
