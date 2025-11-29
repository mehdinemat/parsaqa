import { Card, Center, HStack, Text, Tooltip, VStack } from "@chakra-ui/react";
import { useRouter } from "next/router";
import { FaBookmark } from "react-icons/fa";
import {
  IoBookmark,
  IoChatbubbleEllipsesOutline,
  IoEyeOutline,
} from "react-icons/io5";
import { TiInputChecked } from "react-icons/ti";
import moment from "moment-jalaali";

const MessageCard = ({ item }) => {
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
        <VStack
          w={"100%"}
          alignItems={"start"}
          gap={0}
          height={"100%"}
          justifyContent={"space-between"}
        >
          <HStack
            w={"100%"}
            justifyContent={"space-between"}
            bgColor={"#F5F5F5"}
            borderRadius={"7px"}
            px={"10px"}
            py={"4px"}
          >
            <Tooltip label={item?.title}>
              <Text fontWeight={"bold"} fontSize={"10px"} color={"#333333"}>
                {item?.title?.slice(0, 100) || "جستجو نامشخص"}
              </Text>
            </Tooltip>
          </HStack>
          <HStack w={"100%"} justifyContent={"start"}>
            <HStack
              w={"100%"}
              justifyContent={"start"}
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

export default MessageCard;
