import { Box, Button, HStack, Input, Text, VStack } from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import SliderCommnet from "./sliderCommnet";
const CommentCard = ({ t, handleAddAction, id }) => {
  const { register, setValue, handleSubmit, reset } = useForm();

  const handleAddAnswer = (e) => {
    handleAddAction("answer", "comment", id, e);
    reset();
  };

  return (
    <Box bgColor={"#F7F7F7"} padding={"19px"} w={"100%"} borderRadius={"10px"}>
      <SliderCommnet />
      <VStack w={"100%"} alignItems={"start"} mt={"40px"}>
        <Text
          fontWeight={"600"}
          fontSize={{ base: "16px", md: "22px" }}
          mb={"4px"}
          color={"#333333"}
        >
          {t("write_your_opinion")}
        </Text>
      </VStack>

      <HStack
        w={"100%"}
        gap={{ base: "none", md: "8px" }}
        as={"form"}
        onSubmit={handleSubmit(handleAddAnswer)}
      >
        <Input
          height={{ base: "35px", md: "61px" }}
          bgColor={"white"}
          placeholder={t("writing_text")}
          borderRadius={"10px"}
          {...register("content")}
        />
        <Button
          bgColor={"#3646B3"}
          fontWeight={"500"}
          fontSize={{ base: "10px", md: "18px" }}
          w={"135px"}
          h={{ base: "35px", md: "61px" }}
          color={"white"}
          type="submit"
          borderRadius={"10px"}
        >
          {t("submit_a_comment")}
        </Button>
      </HStack>
    </Box>
  );
};

export default CommentCard;
