import {
  Box,
  Center,
  Grid,
  GridItem,
  Spinner,
  Text,
  VStack,
} from "@chakra-ui/react";
import { RiChatHistoryLine } from "react-icons/ri";
import RightSidebar from "../rightSidebar";

const Index = () => {
  return (
    <Box
      w="100%"
      alignItems={"center"}
      justifyContent={"center"}
      mx="24px"
      h="100vh"
      overflow="hidden"
    >
      <Grid
        templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(6, 1fr)" }}
        w={"100%"}
        gap={"5px"}
        h="100%"
      >
        <GridItem
          colSpan={1}
          display={{ base: "none", md: "flex" }}
          position="sticky"
          top="20px"
          alignSelf="start"
        >
          <RightSidebar />
        </GridItem>
        <GridItem
          colSpan={5}
          pt={"20px"}
          pl={"50px"}
          mr={"8px"}
          pb={"20px"}
          w={"100%"}
          overflowY="auto"
          maxH="calc( 100vh - 30px )"
          alignSelf="start"
        >
          <VStack
            w={"100%"}
            h={"100%"}
            alignItems={"center"}
            justifyContent={"center"}
            bgColor={"#F3F3F3"}
            borderRadius={"15px"}
            boxShadow="
          0px 1.02px 1.02px 0px #0000000D,
          0px 3.07px 3.07px 0px #0000000A,
          0px 6.14px 3.07px 0px #00000008,
          0px 10.24px 4.1px 0px #00000003,
          0px 16.38px 5.12px 0px #00000000
        "
          >
            <Center
              w={"100%"}
              as={VStack}
              alignItems={"center"}
              spacing={"10px"}
              py={"40px"}
            >
              <RiChatHistoryLine size={60} color={"#3646B3"} />
              <Text
                fontFamily={"iransans"}
                fontWeight={"800"}
                fontSize={"20px"}
                color={"#1E1B39"}
              >
                تاریخچه چت
              </Text>
              <Text
                fontFamily={"iransans"}
                fontSize={"14px"}
                color={"#00000066"}
              >
                هنوز چتی ثبت نشده است
              </Text>
            </Center>
          </VStack>
        </GridItem>
      </Grid>
    </Box>
  );
};

export default Index;
