import {
  Box,
  Button,
  Stack,
  Text,
  Textarea,
  VStack,
} from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import SliderCommnet from "./sliderCommnet";
const CommentCard = ({
  t,
  handleAddAction,
  id,
  comments = [],
  isLoadingComment = false,
}) => {
  const { register, setValue, handleSubmit, reset } = useForm();

  const handleAddAnswer = (e) => {
    handleAddAction("answer", "comment", id, e);
    reset();
  };

  return (
    <Box
      bgColor={"#F7F7F7"}
      padding={"19px"}
      w={"100%"}
      borderRadius={"10px"}
      as={Stack}
      direction={{ base: "column", md: "row" }}
      align={{ base: "stretch", md: "center" }}
      spacing={"20px"}
    >
      {/* first part of the box : write a comment */}
      <VStack
        w={{ base: "100%", md: "368px" }}
        flexShrink={0}
        alignItems={"start"}
        mt={"0px"}
        bgColor={"white"}
        p={"10px"}
        borderRadius={"15px"}
      >
        <Text
          fontWeight={"600"}
          fontSize={{ base: "16px", md: "15px" }}
          mb={"4px"}
          color={"#333333"}
        >
          {t("write_your_opinion")}
        </Text>
        <VStack
          width="100%"
          gap={{ base: "none", md: "8px" }}
          as={"form"}
          onSubmit={handleSubmit(handleAddAnswer)}
          alignItems={"start"}
        >
          <Textarea
            height={{ base: "100px", md: "187px" }}
            width="100%"
            bgColor={"#FBFBFB"}
            placeholder={t("writing_text")}
            borderRadius={"10px"}
            {...register("content")}
          />
          <Button
            bgColor={"#3646B3"}
            fontWeight={"500"}
            fontSize={{ base: "10px", md: "18px" }}
            w={"100%"}
            h={{ base: "35px", md: "36px" }}
            color={"white"}
            type="submit"
            borderRadius={"10px"}
          >
            {t("submit_a_comment")}
          </Button>
        </VStack>
      </VStack>
      {/* second part of the box : the comments slider. It takes the remaining
          width of the box (flex 1 + minW 0) and can never grow out of it */}
      <Box
        w={{ base: "100%", md: "auto" }}
        flex={{ base: "none", md: "1" }}
        minW={"0"}
        maxW={"100%"}
        overflow={"hidden"}
      >
        <SliderCommnet items={comments} isLoading={isLoadingComment} />
      </Box>
    </Box>
  );
};

export default CommentCard;
