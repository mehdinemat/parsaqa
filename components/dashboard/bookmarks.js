import { Card, Center, HStack, Text, VStack } from "@chakra-ui/react";
import { useRouter } from "next/router";
import { FaBookmark } from "react-icons/fa";
import {
  IoBookmark,
  IoChatbubbleEllipsesOutline,
  IoEyeOutline,
} from "react-icons/io5";
import { TiInputChecked } from "react-icons/ti";
import moment from "moment-jalaali";

const Bookmarks = ({ item }) => {
  const router = useRouter();

  const handleClickLink = (link) => {
    router.push(`/question_answer/${link}`);
  };

  return (
    <Card
      as={VStack}
      w={"100%"}
      variant={"unstyled"}
      flexShrink={0}
      padding={"3px"}
      borderRadius={"15px"}
      bgColor={"none"}
      height={"88px"}
      onClick={(e) => handleClickLink(item?.id)}
      cursor={"pointer"}
    >
      <HStack
        w={"100%"}
        alignItems={"start"}
        height={"88px"}
        bgColor={"white"}
        padding={"10px"}
        borderRadius={"10px"}
        boxShadow="
        0px 2px 5px 0px #0000000D,
        0px 9px 9px 0px #0000000A,
        0px 20px 12px 0px #00000008,
        0px 36px 14px 0px #00000003,
        0px 56px 16px 0px #00000000
      "
      >
        <Center h={"100%"}>
          <FaBookmark color="#00D2A1" />
        </Center>
        <VStack
          w={"100%"}
          alignItems={"start"}
          gap={0}
          height={"100%"}
          justifyContent={"space-between"}
        >
          <HStack w={"100%"} justifyContent={"space-between"}>
            <Text fontWeight={"bold"} fontSize={"10px"} color={"#333333"}>
              {item?.content?.length > 150
                ? `${item?.content?.slice(0, 120)}...`
                : item?.content}
            </Text>
          </HStack>
          <HStack w={"100%"} justifyContent={"space-between"}>
            <HStack w={"100%"}>
              <HStack gap={{ base: "5px", md: "10x" }}>
                <HStack gap={"2px"}>
                  <TiInputChecked
                    width={"10px"}
                    height={"10px"}
                    color="#C2C2C2"
                  />
                  <Text
                    fontWeight={"600"}
                    fontSize={"7px"}
                    color={"#C2C2C2"}
                    whiteSpace={"nowrap"}
                  >
                    {item?.like_count} پسند
                  </Text>
                </HStack>
                <HStack gap={"2px"}>
                  <IoEyeOutline
                    width={"10px"}
                    height={"10px"}
                    color="#C2C2C2"
                  />
                  <Text
                    fontWeight={"600"}
                    fontSize={"7px"}
                    color={"#C2C2C2"}
                    whiteSpace={"nowrap"}
                  >
                    {item?.viewer} بازدید
                  </Text>
                </HStack>
                <HStack gap={"2px"}>
                  <IoChatbubbleEllipsesOutline
                    width={"10px"}
                    height={"10px"}
                    color="#C2C2C2"
                  />
                  <Text
                    fontWeight={"600"}
                    fontSize={"7px"}
                    color={"#C2C2C2"}
                    whiteSpace={"nowrap"}
                  >
                    {item?.comment_count} جواب
                  </Text>
                </HStack>
              </HStack>
            </HStack>
            <HStack
              w={"100%"}
              justifyContent={"end"}
              color={"#999999"}
              fontSize={"8px"}
            >
              <Text>{moment(item?.created_at).format("jYYYY/jMM/jDD")}</Text>
            </HStack>
          </HStack>
        </VStack>
      </HStack>
    </Card>
  );
};

export default Bookmarks;
