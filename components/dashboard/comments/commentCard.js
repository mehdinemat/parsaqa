import {
  Box,
  Card,
  Divider,
  Grid,
  GridItem,
  HStack,
  Text,
  VStack,
} from "@chakra-ui/react";
import moment from "moment-jalaali";

const CommentCard = ({
  titleFontSize = "14px",
  fontSize = "14px",
  dateFontSize = "14px",
  data,
}) => {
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
          borderRadius={"15px"}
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
              <Box alignItems={'start'} bgColor={'#F0F0F0B2'} w={'100%'} p={'10px'} borderRadius={'10px'} as={HStack}  >
                <Text fontFamily={'iransans'} fontSize={'14px'} fontWeight={'800'} color={'#3646B3'} opacity={'.4'} pt={'3px'}>پاسخ: </Text>
                <Text fontWeight={"400"} fontSize={"16px"} opacity={'.4'} fontFamily={'iransans'}>
                  {console.log(data)}
                {data?.question?.title}
              </Text>
              </Box>
              <HStack w={"100%"} justifyContent={"start"} color={'#333333'}><Text fontFamily={'iransans'} fontWeight={'400'} align={'justify'} fontSize={'16px'}>{data?.content}</Text></HStack>
                <Divider my={'10px'}/>
            </VStack>
          </HStack>
          <HStack
            w={"100%"}
            alignItems={"start"}
            justifyContent={"space-between"}
          >

                <HStack w={"100%"} justifyContent={"start"}>
              <Text fontWeight={"500"} fontSize={"14px"} color={"#99999999"}>
                {moment(data?.created_at).format("hh:mm:ss jYYYY/jMM/jDD")}fsdf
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
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 11 11"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M9.34424 5.99002C9.00049 7.86502 7.70455 9.63052 5.88612 10.025C4.99923 10.2177 4.07924 10.1002 3.25712 9.68932C2.435 9.27841 1.75267 8.59503 1.30729 7.73647C0.861912 6.87791 0.676184 5.88794 0.776553 4.90753C0.876922 3.92712 1.25827 3.00624 1.8663 2.27602C3.11343 0.777525 5.21924 0.365025 6.93799 1.11502"
                      stroke="#99999999"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M3.50049 5.24023L5.21924 7.11523L9.34424 2.24023"
                      stroke="#99999999"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </HStack>
                <HStack gap={"2px"}>
                  <Text fontWeight={"600"} fontSize={dateFontSize}>
                    {data?.comment_count}
                  </Text>
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 12 12"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <g clip-path="url(#clip0_515_4815)">
                      <path
                        d="M4.5 4.5L7.6875 7.6875"
                        stroke="#99999999"
                        stroke-width="1.5"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                      <path
                        d="M7.6875 4.5L4.5 7.6875"
                        stroke="#99999999"
                        stroke-width="1.5"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                      <circle
                        cx="6"
                        cy="6"
                        r="4.45"
                        stroke="#99999999"
                        stroke-width="1.6"
                      />
                    </g>
                    <defs>
                      <clipPath id="clip0_515_4815">
                        <rect width="12" height="12" fill="white" />
                      </clipPath>
                    </defs>
                  </svg>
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
