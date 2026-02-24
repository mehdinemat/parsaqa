import {
  Box,
  Button,
  HStack,
  Input,
  Text,
  Textarea,
  VStack,
} from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import SliderCommnet from "./sliderCommnet";
const CommentCard = ({ t, handleAddAction, id }) => {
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
      as={HStack}
    >
      <VStack
        w={"fit-content"}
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
          width={{ base: "35px", md: "368px" }}
          gap={{ base: "none", md: "8px" }}
          as={"form"}
          onSubmit={handleSubmit(handleAddAnswer)}
          alignItems={"start"}
        >
          <Textarea
            height={{ base: "35px", md: "187px" }}
            width={{ base: "35px", md: "368px" }}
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
      <SliderCommnet />
    </Box>
  );
};

export default CommentCard;
