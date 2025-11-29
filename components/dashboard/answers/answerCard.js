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
import { IoChatbubbleEllipsesOutline, IoEyeOutline } from "react-icons/io5";
import { TiInputChecked } from "react-icons/ti";
import moment from "moment-jalaali";

const AnswerCard = ({ data }) => {
  return (
    <Grid
      templateColumns="repeat(4, 1fr)"
      gap={2}
      height={"fit-content"}
      w={"100%"}
      bgColor={"white"}
      boxShadow="
    0px 6px 14px 0px #0000000D,
    0px 25px 25px 0px #0000000A,
    0px 57px 34px 0px #00000008,
    0px 101px 40px 0px #00000003,
    0px 158px 44px 0px #00000000
  "
      borderRadius={"15px"}
      borderBottomRightRadius={"5px"}
    >
      <GridItem colSpan={4} height={"100%"}>
        <Card
          as={VStack}
          height={"100%"}
          w={"100%"}
          variant={"unstyled"}
          flexShrink={0}
          gap={0}
          padding={"10px"}
          borderRadius={"15px"}
          borderBottomRightRadius={"5px"}
          _hover={{ border: "1px", borderColor: "#00D2A1" }}
          cursor={"pointer"}
        >
          <HStack w={"100%"} alignItems={"start"}>
            <VStack w={"100%"} alignItems={"start"}>
              <Text fontWeight={"400"} fontSize={"18px"}>
                {data?.content}
              </Text>
              <Box
                display={"flex"}
                height={"38px"}
                bgColor={"white"}
                w={"100%"}
                alignItems={"center"}
                position={"relative"}
                pr={"5px"}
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
                  right={"2px"}
                />
                <Text
                  bgColor={"#F3F3F3"}
                  w={"100%"}
                  h={"100%"}
                  borderRadius={"5px"}
                  p={"5px"}
                >
                  {data?.question__content}
                </Text>
              </Box>
              <HStack w={"100%"} justifyContent={"end"}></HStack>
              <Divider my={"5px"} />
            </VStack>
          </HStack>
          <HStack
            w={"100%"}
            alignItems={"start"}
            justifyContent={"space-between"}
          >
            <HStack w={"100%"}>
              <HStack gap={"14px"} color={"#3646B3"}>
                <HStack gap={"2px"}>
                  <TiInputChecked width={"10px"} height={"15px"} />
                  <Text fontWeight={"600"} fontSize={"12px"}>
                    {data?.like_count} پسند
                  </Text>
                </HStack>
                {/* <HStack gap={"2px"}>
                  <IoEyeOutline width={"10px"} height={"15px"} />
                  <Text fontWeight={"600"} fontSize={"12px"}>
                    3پسند
                  </Text>
                </HStack> */}
                <HStack gap={"2px"}>
                  <IoChatbubbleEllipsesOutline width={"15px"} height={"10px"} />
                  <Text fontWeight={"600"} fontSize={"12px"}>
                    {data?.comment_count}
                  </Text>
                </HStack>
              </HStack>
            </HStack>
            <HStack w={"100%"} justifyContent={"end"}>
              <Text fontWeight={"500"} fontSize={"14px"} color={"#3646B3"}>
                {moment(data?.created_at).format("hh:mm:ss jYYYY/jMM/jDD")}
              </Text>
            </HStack>
          </HStack>
        </Card>
      </GridItem>
    </Grid>
  );
};

export default AnswerCard;
