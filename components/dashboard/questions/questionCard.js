import {
  Avatar,
  Badge,
  Button,
  Card,
  Divider,
  Grid,
  GridItem,
  HStack,
  Icon,
  Text,
  useBreakpointValue,
  VStack,
} from "@chakra-ui/react";
import moment from "moment-jalaali";
import { IoChatbubbleEllipsesOutline, IoEyeOutline } from "react-icons/io5";
import { TiInputChecked } from "react-icons/ti";

const QuestionCard = ({ data }) => {
  const currentSize = useBreakpointValue({ base: "base", md: "md", lg: "lg" });

  return (
    <Grid
      templateColumns="repeat(4, 1fr)"
      gap={2}
      height={"fit-content"}
      w={"100%"}
      borderRadius={"15px"}
    >
      <GridItem colSpan={4} height={"100%"}>
        <Card
          as={VStack}
          height={"100%"}
          w={"100%"}
          gap={0}
          padding={"10px"}
          boxShadow={`
        3.32px 3.32px 3.32px 0px #1619240D,
        -3.32px -1.66px 3.32px 0px #FFFFFF,
        0px 2.92px 5.85px 0px #0000000D,
        0px 10.72px 10.72px 0px #0000000A,
        0px 24.37px 14.62px 0px #00000008,
        0px 42.89px 17.55px 0px #00000003,
        0px 67.26px 18.52px 0px #00000000
      `}
          borderRadius={"15px"}
          border="1px solid #FFFFFF"
          transition={"all 0.3s ease"}
          _hover={{ border: "1px", borderColor: "#00D2A1" }}
          cursor={"pointer"}
        >
          <HStack w={"100%"} alignItems={"start"}>
            <VStack w={"100%"} alignItems={"start"}>
              <HStack>
                {/* <Button
                  bgColor={"#EBEDF8"}
                  borderRadius={"4px"}
                  color={"#3646B3"}
                  fontSize={"8px"}
                  fontWeight={"500"}
                  h={"18px"}
                  p={"3px"}
                  leftIcon={
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M6 3.02501C4.0655 3.02501 2.5 4.58801 2.5 6.51251C2.50025 7.13551 2.6675 7.74705 2.98434 8.28347C3.30117 8.81988 3.75601 9.26156 4.3015 9.56251C4.52217 9.68518 4.7555 9.78301 5.0015 9.85601C5.06447 9.87466 5.12315 9.90553 5.17419 9.94685C5.22523 9.98818 5.26763 10.0392 5.29897 10.0969C5.33031 10.1546 5.34997 10.2179 5.35684 10.2832C5.36371 10.3485 5.35765 10.4145 5.339 10.4775C5.32035 10.5405 5.28948 10.5992 5.24816 10.6502C5.20683 10.7012 5.15586 10.7436 5.09815 10.775C5.04044 10.8063 4.97712 10.826 4.91181 10.8329C4.84649 10.8397 4.78047 10.8337 4.7175 10.815C4.40453 10.7222 4.10259 10.5956 3.817 10.4375C3.11528 10.05 2.53024 9.48157 2.12275 8.79128C1.71526 8.10099 1.50021 7.3141 1.5 6.51251C1.5 4.03251 3.516 2.02551 6 2.02551C6.62 2.02551 7.2125 2.15051 7.751 2.37801C7.8732 2.42953 7.96993 2.52748 8.01991 2.65032C8.06988 2.77315 8.06902 2.91081 8.0175 3.03301C7.96598 3.15521 7.86803 3.25194 7.74519 3.30192C7.62236 3.3519 7.4847 3.35103 7.3625 3.29951C6.93125 3.11785 6.46795 3.02451 6 3.02501ZM5.7 10.531C5.69291 10.3987 5.73864 10.269 5.82715 10.1703C5.91565 10.0717 6.03968 10.0122 6.172 10.005C6.63064 9.9807 7.08002 9.86636 7.4945 9.66851C7.61364 9.61527 7.74888 9.61071 7.87133 9.65582C7.99379 9.70093 8.09375 9.79213 8.14989 9.90994C8.20602 10.0277 8.21386 10.1628 8.17175 10.2864C8.12964 10.4099 8.04091 10.512 7.9245 10.571C7.39215 10.8251 6.81504 10.9721 6.226 11.0035C6.09359 11.0106 5.96379 10.9648 5.86515 10.8762C5.76651 10.7876 5.7071 10.6634 5.7 10.531ZM9.396 4.34351C9.51595 4.28714 9.65338 4.28071 9.77807 4.32562C9.90277 4.37053 10.0045 4.46311 10.061 4.58301C10.3127 5.11636 10.4571 5.69397 10.486 6.28301C10.4926 6.41549 10.4464 6.54517 10.3574 6.64353C10.2684 6.7419 10.144 6.80088 10.0115 6.80751C9.87902 6.81414 9.74934 6.76788 9.65098 6.67889C9.55262 6.5899 9.49363 6.46549 9.487 6.33301C9.46493 5.8743 9.3528 5.42442 9.157 5.00901C9.12899 4.94962 9.11296 4.8853 9.10982 4.81971C9.10667 4.75412 9.11647 4.68856 9.13867 4.62676C9.16086 4.56497 9.19501 4.50814 9.23916 4.45954C9.28332 4.41094 9.33661 4.37152 9.396 4.34351ZM8.624 9.55951C8.5255 9.47078 8.46626 9.34657 8.45932 9.21417C8.45238 9.08178 8.49831 8.95205 8.587 8.85351C8.89401 8.51166 9.13174 8.11346 9.287 7.68101C9.30899 7.61901 9.34299 7.56196 9.38707 7.51312C9.43115 7.46428 9.48443 7.42462 9.54386 7.39642C9.60329 7.36821 9.6677 7.35201 9.7334 7.34874C9.79911 7.34547 9.86481 7.3552 9.92675 7.37737C9.98869 7.39954 10.0456 7.43371 10.0943 7.47793C10.1431 7.52215 10.1826 7.57555 10.2106 7.63507C10.2386 7.69458 10.2546 7.75904 10.2577 7.82475C10.2608 7.89047 10.2509 7.95614 10.2285 8.01801C10.0293 8.57299 9.72416 9.08397 9.33 9.52251C9.24127 9.62102 9.11705 9.68025 8.98466 9.68719C8.85227 9.69413 8.72254 9.6482 8.624 9.55951Z"
                        fill="#3646B3"
                      />
                      <path
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M6.90299 1.11652C6.95337 1.09137 7.00823 1.0764 7.0644 1.07246C7.12058 1.06852 7.17699 1.0757 7.23039 1.09358C7.28379 1.11146 7.33315 1.13969 7.37563 1.17665C7.41812 1.21362 7.4529 1.2586 7.47799 1.30902L8.14399 2.65052C8.27749 2.91902 8.16699 3.24552 7.89749 3.37852L6.55199 4.04302C6.50131 4.07038 6.44564 4.08724 6.38829 4.0926C6.33095 4.09796 6.27312 4.0917 6.21825 4.07421C6.16338 4.05671 6.1126 4.02834 6.06894 3.99077C6.02529 3.95321 5.98965 3.90723 5.96416 3.85559C5.93868 3.80394 5.92386 3.74769 5.92061 3.69019C5.91735 3.63269 5.92572 3.57512 5.94521 3.52093C5.9647 3.46674 5.99492 3.41703 6.03406 3.37478C6.07319 3.33253 6.12044 3.2986 6.17299 3.27502L7.23499 2.75002L6.70849 1.69102C6.68347 1.64056 6.66864 1.58567 6.66485 1.52948C6.66106 1.4733 6.66838 1.41691 6.6864 1.36355C6.70442 1.3102 6.73278 1.26092 6.76985 1.21853C6.80693 1.17614 6.8525 1.14148 6.90299 1.11652Z"
                        fill="#3646B3"
                      />
                    </svg>
                  }
                >
                  {data?.status_type == 1
                    ? "در انتظار تایید ادمین"
                    : "تایید شده"}
                </Button> */}
              </HStack>
              <Text
                fontFamily={"iransans"}
                fontWeight={"800"}
                fontSize={"20px"}
                color={"#333333"}
                align={"justify"}
              >
                {data?.question?.title}
              </Text>
              <Text
                fontFamily={"iransans"}
                fontWeight={"400"}
                fontSize={"14px"}
                color={"#666666"}
                align={"justify"}
                mt={"5px"}
                noOfLines={3}
              >
                {data?.question?.content}
              </Text>
              <HStack
                alignItems="center"
                gap={{ base: "6px", md: "10px" }}
                flexWrap="wrap"
              >
                {(Array.isArray(data?.question?.source)
                  ? data.question.source
                  : data?.question?.source
                    ? [data.question.source]
                    : []
                ).map((source, index, sources) => (
                  <HStack
                    key={source?.id ?? index}
                    alignItems="center"
                    gap={{ base: "6px", md: "10px" }}
                  >
                    <Text
                      fontWeight="400"
                      fontSize={{ base: "7px", md: "12px" }}
                      color="#999999"
                      whiteSpace="nowrap"
                    >
                      {source?.fa_source_name}
                    </Text>

                    {index < sources.length - 1 && (
                      <Divider
                        orientation="vertical"
                        borderColor="#D2D2D2"
                        borderWidth="1px"
                        height={{ base: "14px", md: "18px" }}
                      />
                    )}
                  </HStack>
                ))}
              </HStack>
              <HStack w={"100%"} justifyContent={"end"}></HStack>
              <Divider my={"5px"} />
            </VStack>
          </HStack>
          <HStack w={"100%"} justifyContent={"space-between"}>
            <HStack
              alignItems="center"
              gap={{ base: "6px", md: "10px" }}
              flexWrap="wrap"
            >
              {(Array.isArray(data?.question?.source)
                ? data.question.source
                : data?.question?.source
                  ? [data.question.source]
                  : []
              ).map((source, index, sources) => (
                <HStack
                  key={source?.id ?? index}
                  alignItems="center"
                  gap={{ base: "6px", md: "10px" }}
                >
                  <Text
                    fontWeight="400"
                    fontSize={{ base: "7px", md: "12px" }}
                    color="#999999"
                    whiteSpace="nowrap"
                  >
                    {source?.fa_source_name}
                  </Text>

                  {index < sources.length - 1 && (
                    <Divider
                      orientation="vertical"
                      borderColor="#D2D2D2"
                      borderWidth="1px"
                      height={{ base: "14px", md: "18px" }}
                    />
                  )}
                </HStack>
              ))}
            </HStack>
            <HStack alignItems={"start"} color={"#999999"}>
              <HStack gap={"14px"} color={"#999999"}>
                <HStack gap={"5px"}>
                  <svg
                    width={currentSize == "base" ? "12" : "20"}
                    height={currentSize == "base" ? "12" : "20"}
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
                    {data?.question?.like_count} پسند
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
                    {data?.question?.viewer} بازدید
                  </Text>
                </HStack>
                <HStack gap={"5px"}>
                  <Icon fontSize={"22px"}>
                    <IoChatbubbleEllipsesOutline
                      width={"15px"}
                      height={"10px"}
                      fontSize={{ base: "14px", md: "22px" }}
                    />
                  </Icon>
                  <Text
                    fontWeight={"400"}
                    fontSize={{ base: "6px", md: "12px" }}
                  >
                    {data?.question?.answer_count} جواب
                  </Text>
                </HStack>
              </HStack>
            </HStack>
            {/* <HStack w={"100%"} justifyContent={"end"}>
              <Text fontWeight={"500"} fontSize={"14px"} color={"#3646B3"}>
                {moment(data?.created_at).format("hh:mm:ss jYYYY/jMM/jDD")}
              </Text>
            </HStack> */}
          </HStack>
        </Card>
      </GridItem>
    </Grid>
  );
};

export default QuestionCard;
