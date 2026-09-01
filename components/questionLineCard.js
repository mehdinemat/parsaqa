import { Badge, Divider, HStack, Text, VStack, Wrap } from "@chakra-ui/react";
import Link from "next/link";
import { useRouter } from "next/router";
import { IoEyeOutline } from "react-icons/io5";

const QuestionLineCard = ({
  data,
  t,
  type = "question",
  bgColor,
  limit = false,
  filters,
  setFilters,
}) => {
  const router = useRouter();

  const handleQuestionRouter = (id) => {
    router.push(`/question_answer/${id}`);
  };

  const handleClickTags = (item) => {
    setFilters({ tag: item?.id });
  };

  return (
    <HStack
      as={Link}
      href={
        type === "question"
          ? `/question_answer/${data?.id}`
          : `/question_answer/${data?.question_id}`
      }
      w="100%"
      transition={"all 0.3s"}
      _hover={{
        // border: "1px",
        // borderColor: "#29CCCC",
        // boxShadow: "xl",
        //   boxShadow: `
        //   0px 8px 17px 0px #0000001A,
        //   0px 32px 32px 0px #00000017,
        //   0px 71px 43px 0px #0000000D,
        //   0px 126px 50px 0px #00000003,
        //   0px 197px 55px 0px #00000000
        // `,
        bgColor: "#3647b30e",
      }}
      alignItems="center"
      mb="0px"
      pb="20px"
      gap="20px"
      cursor="pointer"
      bgColor={bgColor || "#F7F7F7"}
      minH={"47px"}
      borderRadius="21px"
      padding="10px"
      boxShadow={"sm"}
    >
      {/* <Image src="/minquestion.png" w={'23px'} height={'32px'} mt={'10px'} mr={'10px'} /> */}
      <VStack w={"100%"} alignItems={"start"} gap={"5px"}>
        <Text
          fontSize={"13px"}
          w="full"
          whiteSpace="normal"
          lineHeight={"`184%`"}
          fontWeight={"600"}
          fontFamily={"iransans"}
        >
          {data?.content?.slice(0, limit ? 50 : 70)}...
        </Text>
      </VStack>
    </HStack>
  );
};

export default QuestionLineCard;
