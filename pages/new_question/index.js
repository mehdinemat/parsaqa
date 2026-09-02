import IsLogin from "@/components/base/isLogin";
import MultiSelectComboBox from "@/components/base/multiSelectComboBox";
import { baseUrl } from "@/components/lib/api";
import MainLayout from "@/components/mainLayout";
import {
  Box,
  Button,
  Center,
  CloseButton,
  Container,
  Divider,
  Flex,
  FormControl,
  FormErrorMessage,
  Grid,
  GridItem,
  HStack,
  Input,
  List,
  ListItem,
  Select,
  Spinner,
  Text,
  UnorderedList,
  useToast,
  VStack,
} from "@chakra-ui/react";
import { yupResolver } from "@hookform/resolvers/yup";
import axios from "axios";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { GoArrowLeft } from "react-icons/go";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import * as Yup from "yup";
import DontLogin from "@/components/dontLogin";

const data = [
  {
    title: "عنوان اول",
    description: "توضیح کوتاه در مورد این کارت.",
    image: "/img1.jpg",
  },
  {
    title: "عنوان دوم",
    description: "توضیح متفاوت با محتوای بیشتر نسبت به کارت‌های دیگر.",
    image: "/img2.jpg",
  },
  {
    title: "عنوان سوم",
    description: "کارت دیگر با یک تصویر متفاوت.",
    image: "/img3.jpg",
  },
  {
    title: "عنوان چهارم",
    description: "توضیحی دیگر برای نمایش در کارت.",
    image: "/img1.jpg",
  },
  {
    title: "عنوان پنجم",
    description: "کارت با توضیحی بسیار بلندتر برای تست کردن ارتفاع کارت.",
    image: "/img2.jpg",
  },
];

const options = [
  { value: "react", label: "React" },
  { value: "nextjs", label: "Next.js" },
  { value: "chakra", label: "Chakra UI" },
  { value: "tailwind", label: "Tailwind" },
];

const answer = [
  "لورم ایپسوم متن ساختگی با تولید سادگی از صنعت چاپ، و  متن از صنعت چاپ، و با استفاده از طراحان گرافیــک اســت، لورم ایپسوم ساختگی با تولید سادگی از",
  "لورم ایپسوم متن ساختگی با تولید سادگی از صنعت چاپ، و  متن  تولید سادگی از صنعت چاپ، و با استفاده از طراحان گرافیــک اســت، لورم ایپسوم ساختگی با تولید سادگی از",
  "لورم ایپسوم متن ساختگی با تولید سادگی از صنعت چاپ، و با استفاده از  گرافیــک اســت، لورم ایپسوم ساختگی با تولید سادگی از لورم ایپسوم متن ساختگی با تولید سادگی از صنعت چاپ، و با استفاده از طراحان گرافیــک اســت، لورم ایپسوم ساختگی با تولید سادگی از",
  "لورم ایپسوم متن ساختگی با تولید سادگی از صنعت چاپ، و  متن ساختگی با تولید سادگی از صنعت چاپ، و  متن ساختگی با تولید سادگی از صنعت چاپ، و با استفاده از طراحان گرافیــک اســت، لورم ایپسوم ساختگی با تولید سادگی از",
];

const postRequest = (url, { arg }) => {
  return axios.post(`${baseUrl}${url}`, arg, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

const Index = () => {
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [inputValueTags, setInputValueTags] = useState("");
  const [queryToSearch, setQueryToSearch] = useState("");

  const toast = useToast();

  const router = useRouter();
  const { locale } = router;

  const [isUserLogin, setIsUserLogin] = useState("");

  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);

  const { t } = useTranslation();

  const { data: dataTag, isLoading: isLoadingTag } = useSWR(
    `user/category/tag?name__icontains=${inputValue}`,
  );

  const { data: dataReferences, error: errorReferences } =
    useSWR("user/public-figure");

  const { data: dataSearchQuestion, isLoading: isLoadingSearchQuestion } =
    useSWR(
      `user/question/search?content=${encodeURIComponent(
        queryToSearch,
      )}&search_type=search&lang=${locale}`,
    );
  const { trigger: triggerQuestion, isLoading: isLoadingQuestion } =
    useSWRMutation(`user/question`, postRequest);

  const validationSchema = Yup.object({
    content: Yup.string()
      .required("محتوا الزامی است") // "Content is required"
      .min(10, "محتوا باید حداقل ۱۰ کاراکتر باشد"), // "Content must be at least 10 characters"
  });

  const {
    register: registerQuestion,
    setValue: setValueQuestion,
    getValues: getValuesQuestion,
    watch: watchQuestion,
    handleSubmit: handleSubmitQuestion,
    reset: resetQuestion,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(validationSchema),
  });

  const breakpointColumnsObj = {
    default: 1,
    1100: 1,
    700: 1,
  };

  const handleAddNewQuestion = (e) => {
    triggerQuestion({
      ...e,
      lang: "fa",
      tags: selectedOptions.map((item) => item.value),
      categories: [],
    });
    resetQuestion();
    setSelectedOptions([]);
  };

  useEffect(() => {
    setIsUserLogin(!!localStorage.getItem("token"));
  }, []);

  useEffect(() => {
    console.log(dataSearchQuestion, showSuggestions);
  }, [dataSearchQuestion]);

  return (
    <MainLayout
      menuDefault={true}
      setIsUserLogin={setIsUserLogin}
      isUserLogin={isUserLogin}
    >
      <Head>
        <title>
          {t("parsa")} | {t("submit_your_question")}
        </title>
        <link rel="icon" href="/question.png" />
      </Head>

      {!isUserLogin ? (
        <Box
          minH={"200px"}
          as={Container}
          maxW="container.xl"
          scrollSnapAlign="start"
        >
          <Center h={"100%"} scrollSnapAlign="start">
            <DontLogin />
          </Center>
        </Box>
      ) : (
        <VStack scrollSnapAlign="start">
          <Grid
            templateColumns="repeat(7, 1fr)"
            gap={6}
            w={"100%"}
            maxW="container.xl"
            bgColor={"#F3F3F3"}
            borderRadius={"30px"}
            mx="auto"
            mt={{ base: "80px", md: "120px" }}
            mb={"20px"}
          >
            <Box
              as={GridItem}
              colSpan={{ base: 8, md: 4 }}
              padding={"20px"}
              w="100%"
              alignItems={"center"}
              justifyContent={"center"}
              onSubmit={handleSubmitQuestion(handleAddNewQuestion)}
            >
              <form>
                <Text fontWeight={"800"} fontSize={"22px"} mb={"15px"}>
                  {t("write_your_question")}
                </Text>
                {/* <Masonry
          width={"100%"}
          breakpointCols={breakpointColumnsObj}
          className="masonry-grid"
          columnClassName="masonry-grid_column"
        > */}
                <VStack
                  w={"calc( 100% - 20px )"}
                  alignItems={"start"}
                  paddingX={"20px"}
                  color={"black"}
                >
                  <FormControl isInvalid={!!errors.content} mb="10px">
                    {/* <Text fontWeight={"bold"} fontSize={"16px"} mb={"10px"}>
                {t("question_title")}
              </Text> */}
                    <Box position="relative" w="100%">
                      <Input
                        placeholder="نوشتن عنوان ..."
                        bgColor={"#FBFBFB"}
                        border={"1px"}
                        borderColor={"#B7B7B7"}
                        {...registerQuestion("content")}
                        onBlur={(e) => {
                          setQueryToSearch(e?.target.value);
                          setTimeout(() => setShowSuggestions(true), 200); // delay to allow click
                        }}
                        onFocus={(e) => {
                          if (e?.target.value) {
                            setQueryToSearch(e?.target.value);
                            setShowSuggestions(false);
                          }
                        }}
                      />
                      {showSuggestions &&
                        dataSearchQuestion?.data?.result?.length > 0 && (
                          <Box
                            position="absolute"
                            top="100%"
                            left={0}
                            right={0}
                            bg="white"
                            shadow="md"
                            borderRadius="md"
                            mt={1}
                            zIndex={10}
                            maxH="200px"
                            overflowY="auto"
                          >
                            <Flex
                              justify="flex-end"
                              p={2}
                              borderBottom="1px solid #eee"
                            >
                              <CloseButton
                                size="sm"
                                onClick={() => setShowSuggestions(false)}
                              />
                            </Flex>
                            <List spacing={1}>
                              {dataSearchQuestion?.data?.result?.map((q) => (
                                <ListItem
                                  minHeight={"50px"}
                                  key={q.id}
                                  px={3}
                                  py={2}
                                  _hover={{ bg: "gray.100", cursor: "pointer" }}
                                  onMouseDown={() => {
                                    // use onMouseDown instead of onClick to prevent blur
                                    setQueryToSearch(q.title);
                                    setShowSuggestions(false);
                                    router.push(`/question_answer?id=${q?.id}`);
                                  }}
                                >
                                  <Text mb={"10px"}>{q.title}</Text>
                                  <Text fontSize={"xs"} color={"gray.600"}>
                                    {q?.content}
                                  </Text>
                                </ListItem>
                              ))}
                            </List>
                          </Box>
                        )}
                      {isLoadingSearchQuestion && (
                        <Box position="absolute" top="100%" left={0} mt={1}>
                          <Spinner size="sm" />
                        </Box>
                      )}
                      <FormErrorMessage colorScheme="blue">
                        {errors.content?.message}
                      </FormErrorMessage>
                    </Box>
                  </FormControl>
                </VStack>
                <VStack
                  w={"calc( 100% - 20px )"}
                  alignItems={"start"}
                  paddingX={"20px"}
                  mt={"0px"}
                  color={"black"}
                >
                  <FormControl mt={4} isInvalid={!!errors.content}>
                    <Text fontWeight={"bold"} fontSize={"16px"} mb={"10px"}>
                      {t("select_your_desired_reference")}
                    </Text>

                    <MultiSelectComboBox
                      selectedOptions={selectedTags}
                      setSelectedOptions={setSelectedTags}
                      optionsList={
                        dataReferences?.data?.result?.map((it) => ({
                          value: it?.id,
                          label: it?.full_name,
                        })) || []
                      }
                      setInputValue={setInputValueTags}
                      inputValue={inputValueTags}
                    />
                    <FormErrorMessage>
                      {/* {errors.content?.message}qu */}
                    </FormErrorMessage>
                  </FormControl>
                </VStack>

                <VStack
                  w={"calc( 100% - 20px )"}
                  alignItems={"start"}
                  paddingX={"20px"}
                  color={"black"}
                  mt={"20px"}
                >
                  <Text fontWeight={"bold"} fontSize={"16px"} mb={"0px"}>
                    {t("enter_your_topic")}
                    {/* {t("question_tags")} */}
                  </Text>

                  <MultiSelectComboBox
                    selectedOptions={selectedOptions}
                    setSelectedOptions={setSelectedOptions}
                    optionsList={
                      dataTag?.data?.result?.map((it) => ({
                        value: it?.id,
                        label: it?.name,
                      })) || []
                    }
                    setInputValue={setInputValue}
                    inputValue={inputValue}
                  />

                  <HStack w={"100%"} justifyContent={"end"} mt={"20px"}>
                    <Button
                      bgColor={"#3646B3"}
                      type={"submit"}
                      leftIcon={<GoArrowLeft />}
                      borderRadius={"15px"}
                    >
                      {t("submit_your_question")}
                    </Button>
                  </HStack>
                </VStack>
                {/* </Masonry> */}
              </form>
            </Box>
          </Grid>
          <Box
            as={Grid}
            maxW="container.xl"
            templateColumns={{ base: "repeat(3, 1fr)", md: "repeat(6, 1fr)" }}
            height={"fit-content"}
            w={"100%"}
            bgColor={"#3646B31A"}
            mb={"20px"}
            borderRadius={"30px"}
            padding={"20px"}
          >
            <GridItem
              colSpan={3}
              as={VStack}
              alignItems={"start"}
              px={"20px"}
              justifyContent={"space-between"}
              pb={"20px"}
            >
              <Text
                fontWeight={"800"}
                fontFamily={"morabba"}
                fontSize={"30px"}
                w={"100%"}
                alignItems={"start"}
                color={"#3646B3"}
              >
                چگونه سؤال مؤثرتری بپرسیم؟
              </Text>
              <Text fontWeight={"400"} fontSize={"18px"}>
                شما آماده هستید که یک سوال مرتبط با برنامه نویسی بپرسید و این
                فرم به شما در این فرآیند کمک می کند.
              </Text>
              <Text fontWeight={"400"} fontSize={"18px"}>
                به دنبال پرسیدن یک سوال غیر برنامه نویسی هستید؟ برای یافتن یک
                سایت مرتبط به موضوعات اینجا مراجعه کنید.
              </Text>
            </GridItem>
            <GridItem
              colSpan={3}
              bgColor={"white"}
              borderRadius={"15px"}
              padding={"20px"}
            >
              <Text color={"#171E4D"} fontSize={"14px"} fontWeight={"400"}>
                مراحل
              </Text>
              <UnorderedList
                width={"100%"}
                display="grid"
                gridTemplateColumns="repeat(1, 1fr)" // 🔥 two columns
                gap="10px" // spacing between items
                textAlign="start"
                mt={"10px"}
              >
                <ListItem cursor="pointer" fontSize={"15px"} fontWeight={"400"}>
                  مشکل خود را در یک عنوان یک خطی خلاصه کنید.
                </ListItem>
                <ListItem cursor="pointer" fontSize={"15px"} fontWeight={"400"}>
                  مشکل خود را با جزئیات بیشتر توضیح دهید
                </ListItem>
                <ListItem cursor="pointer" fontSize={"15px"} fontWeight={"400"}>
                  آنچه را که تلاش کردید و انتظار داشتید چه اتفاقی بیفتد را توصیف
                  کنید.
                </ListItem>
                <ListItem cursor="pointer" fontSize={"15px"} fontWeight={"400"}>
                  «برچسب‌هایی» را اضافه کنید که به نمایان شدن سؤال شما برای
                  اعضای انجمن کمک می‌کند.
                </ListItem>
                <ListItem cursor="pointer" fontSize={"15px"} fontWeight={"400"}>
                  سوال خود را بررسی کنید و آن را در سایت ارسال کنید.
                </ListItem>
                {/* add more items */}
              </UnorderedList>
            </GridItem>
          </Box>
        </VStack>
      )}
    </MainLayout>
  );
};

export default Index;
