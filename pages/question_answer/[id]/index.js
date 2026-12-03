import PageSeo from "@/components/seo/PageSeo";
import CommentCard from "@/components/commentCard";
import { baseUrl } from "@/components/lib/api";
import MainLayout from "@/components/mainLayout";
import { useUser } from "@/context/UserContext";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Center,
  Collapse,
  Divider,
  Flex,
  Grid,
  GridItem,
  HStack,
  Icon,
  IconButton,
  Input,
  Spinner,
  Stack,
  Text,
  Textarea,
  useBreakpointValue,
  useToast,
  VStack,
  Wrap,
  WrapItem,
} from "@chakra-ui/react";
import { yupResolver } from "@hookform/resolvers/yup";
import axios from "axios";
import moment from "moment-jalaali";
import Head from "next/head";
import NextLink from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  IoIosAlert,
  IoIosArrowBack,
  IoIosArrowForward,
  IoMdCheckmarkCircleOutline,
} from "react-icons/io";
import { TbBookmark } from "react-icons/tb";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import * as Yup from "yup";
import DontLogin from "../../../components/dontLogin";
// buildQuestionAnswerServerProps is referenced ONLY inside
// getServerSideProps, so Next's next_ssg transform drops it from the client
// bundle. questionRevalidateOnMount is used in the component below, so it
// must come from the client-safe module (questionAnswerSsr.cjs pulls
// node:fs/node:path into the client bundle via ssrTranslations.cjs and
// would fail the web compilation).
import { buildQuestionAnswerServerProps } from "@/components/seo/questionAnswerSsr.cjs";
import { questionRevalidateOnMount } from "@/components/seo/questionRevalidate.cjs";
import { useCustomToast } from "@/components/toast";

const postRequest = (url, { arg: { id, ...data } }) => {
  return axios.post(baseUrl + url + `?question_id=${id}`, data, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};
const postActionRequest = (
  url,
  { arg: { table_id, table_type, type_param, content, ...data } },
) => {
  return axios.post(
    baseUrl +
      url +
      `?table_type=${table_type}&table_id=${table_id}&type_param=${type_param}`,
    content,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    },
  );
};

const patchRequest = (url, { arg: { action_id, ...data } }) => {
  return axios.patch(baseUrl + url + `?action_id=${action_id}`, data, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// SSR: the page seeds exactly the three SWR keys the client queries (see
// components/seo/questionAnswerSsr.cjs). getServerSideProps returns
// { notFound: true } for unknown ids and sets res.statusCode = 502 (the
// documented Pages Router mechanism for a custom status code) when the
// question API fails, so the upstream error is visible instead of rendering
// a broken question page.
export async function getServerSideProps(context) {
  const result = await buildQuestionAnswerServerProps(context);
  return result;
}

const Index = ({ seo, hasSsrQuestion }) => {
  const { t } = useTranslation();

  const router = useRouter();

    const showToast = useCustomToast();
  

  const { locale, asPath } = router;

  const toast = useToast();

  const [isInputOpen, setIsInputOpen] = useState(false);
  const [comment, setComment] = useState("");

  const [showMore, setShowMore] = useState(true);
  const [like, setLike] = useState(false);
  const [answerPage, setAnswerPage] = useState(0);

  const [summerize, setSummerize] = useState("");
  const [loadingSummerize, setLoadingSummerize] = useState(false);

  const [translate, setTranslate] = useState("");
  const [loadingTranslate, setLoadingTranslate] = useState(false);

  const [translateType, setTranslateType] = useState(false);

  const { dataMe, isLoadingMe } = useUser();

  const [isUserLogin, setIsUserLogin] = useState("");

  const slidesToShow = useBreakpointValue({ base: 1, md: 2, lg: 4 }); // responsive value

  const { query } = router;


  // validation of the answer form : the answer content and the "topic of the
  // question" input are required, the marja/source input is optional
  const answerValidationSchema = Yup.object({
    content: Yup.string().trim().required(t("answer_text_required")),
    subject: Yup.string().trim().required(t("question_subject_required")),
    reference: Yup.string().trim(),
  });

  const {
    register: registerAnswer,
    setValue: setValueAnswer,
    getValues: getValuesAnswer,
    reset: resetAnswer,
    handleSubmit: handleSubmitAnswer,
    formState: { errors: errorsAnswer },
  } = useForm({
    resolver: yupResolver(answerValidationSchema),
  });
  const {
    register: registerComment,
    setValue: setValueComment,
    getValues: getValuesComment,
    reset: resetComment,
    handleSubmit: handleSubmitComment,
  } = useForm();

  const {
    register: registerSearch,
    getValues: getValuesSearch,
    setValue: setValueSearch,
    handleSubmit: handleSubmitSearch,
    watch: watchSearch,
    reset: resetSearch,
  } = useForm();

  // revalidateOnMount is conditional on whether getServerSideProps seeded
  // the question (hasSsrQuestion prop):
  // - seeded (normal SSR): the server already fetched this question, and the
  //   GET endpoint increments view_count on every call (verified: a single
  //   anonymous GET raised view_count by 1), so the client must NOT fetch
  //   again on mount — revalidating would double every page view.
  // - not seeded (GSSP 502 → empty props): there is no question data at all,
  //   so the client must fetch normally on mount. A fixed `false` here would
  //   be worse than useless: SWR 2.3.3 lets an explicit revalidateOnMount
  //   override its "no stale data → fetch on mount" default, and the SSR
  //   fallback is initial data only (never written to the cache) — the
  //   question would never be fetched and the page would stay empty.
  // Personalization on the seeded path is preserved because the like/bookmark
  // state is re-fetched by the existing user/action queries and by the
  // mutation onSuccess handlers (mutateQuestion) below; the only per-user
  // field served from the question body itself (is_user_saved) refreshes on
  // those same mutations.
  const {
    data: dataQuestion,
    isLoading: isLoadingQuestion,
    mutate: mutateQuestion,
  } = useSWR(query?.id && `user/question?id=${query?.id}`, null, {
    revalidateOnMount: questionRevalidateOnMount(hasSsrQuestion),
  });

  const {
    data: dataQuestionAnswer,
    isLoading: isLoadingQuestionAnswer,
    mutate: muatteAnswer,
  } = useSWR(
    query?.id && `user/question/answer?question_id=${query?.id}`,
    null,
    {
      onSuccess: async (data) => {
        if (data?.data?.[answerPage]?.lang != locale) {
          setLoadingTranslate(true);

          const resTranslate = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/user/general/translate`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`,
              },
              body: JSON.stringify({
                text: data?.data?.[answerPage]?.content,
                input_lang: data?.data?.[answerPage]?.lang,
                output_lang: locale,
              }),
            },
          );

          if (!resTranslate.body) {
            console.error("No streaming body in response");
            return;
          }
          let botMessageTranslate = "";
          const readerTranslate = resTranslate.body.getReader();
          const decoder = new TextDecoder("utf-8");
          let bufferTranslate = "";
          let doneTranslate = false;

          while (!doneTranslate) {
            const { value: valueTranslate, done: doneReadingTranslate } =
              await readerTranslate.read();
            setLoadingTranslate(false);
            doneTranslate = !!doneReadingTranslate;
            if (valueTranslate)
              bufferTranslate += decoder.decode(valueTranslate, {
                stream: true,
              });

            const linesTranslate = bufferTranslate.split(/\r?\n/);
            bufferTranslate = linesTranslate.pop() ?? "";

            for (const rawLine of linesTranslate) {
              const line = rawLine.trim();
              if (!line.startsWith("data:")) continue;

              const jsonStr = line.replace(/^data:\s*/, "");
              if (jsonStr === "[DONE]") {
                doneTranslate = true;
                break;
              }

              try {
                const parsed = JSON.parse(jsonStr);
                if (parsed.error) {
                  console.error("Stream error:", parsed.error);
                  doneTranslate = true;
                  break;
                }

                if (!parsed?.chunk) {
                  // setConditionStream(parsed?.state);
                }

                if (parsed.token) {
                  setLoadingTranslate(false);
                  botMessageTranslate += parsed.token;
                  setTranslate(botMessageTranslate);
                }

                if (parsed.done) {
                  setLoadingTranslate(false);
                  // setChatDone(true);
                  doneTranslate = true;
                  break;
                }
              } catch (err) {
                console.error("Could not parse stream JSON:", jsonStr, err);
              }
            }
          }
        }

        if (data?.data?.[0]?.content?.length < 700) return;
     
      },
      refreshInterval: false,
      revalidateOnFocus: false,
    },
  );

  // Comments belong to the answer that is currently shown (not to the question),
  // so the table_id must be the id of the selected answer.
  const {
    data: dataQuestionComment,
    isLoading: isLoadingComment,
    mutate: mutateComment,
  } = useSWR(
    dataQuestionAnswer?.data?.[answerPage]?.id &&
      `user/action?table_id=${dataQuestionAnswer?.data?.[answerPage]?.id}&table_type=answer&type_param=comment`,
  );
  const {
    data: dataQuestionLike,
    isLoading: isLoadingLike,
    mutate: mutateLike,
  } = useSWR(
    query?.id &&
      `user/action?table_id=${query?.id}&table_type=question&type_param=like`,
  );

  const { data: dataAnswerLike, mutate: mutateAnswerLike } = useSWR(
    dataQuestionAnswer?.data &&
      `user/action?table_id=${dataQuestionAnswer?.data?.[0]?.id}&table_type=answer&type_param=like`,
  );

  // const { data: dataQuestionSave, isLoading: isLoadingSave } = useSWR(
  //   query?.id &&
  //   `user/action?table_id=${query?.id}&table_type=question&type_param=save_message`
  // );

  const { data: dataQuestionSimilar, isLoading: isLoadingSimilar } = useSWR(
    dataQuestion?.data &&
      `user/question/similar-questions?id=${dataQuestion?.data?.result?.[0]?.id}`,
  );

  const is_like = dataAnswerLike?.data?.result?.find(
    (like) => like?.user__username == dataMe?.data?.data?.username,
  )?.id;


  const {
    trigger: triggerAnswer,
    isLoading: isLoadingAnswer,
    isMutating: isMutatingQuestionAnswer,
  } = useSWRMutation(`user/question/answer`, postRequest, {
    onSuccess: () => {
      resetAnswer();
      toast({
        position: "top",
        duration: 6000,
        isClosable: true,
        render: () => (
          <Box
            bg="#2EB8B8"
            color="white"
            p={4}
            borderRadius="50px"
            height={"52px"}
            width={"250px"}
          >
            <HStack alignItems={"center"} justifyContent={"center"}>
              <svg
                width="27"
                height="26"
                viewBox="0 0 27 26"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M21.1614 18V11.3333C21.1614 7.24 18.9748 3.81333 15.1614 2.90667V2C15.1614 0.893333 14.2548 0 13.1481 0C12.0414 0 11.1614 0.893333 11.1614 2V2.90667C7.33476 3.81333 5.16143 7.22667 5.16143 11.3333V18L3.42809 19.72C2.58809 20.56 3.17476 22 4.36143 22H21.9214C23.1081 22 23.7081 20.56 22.8681 19.72L21.1614 18ZM13.1481 26C14.6148 26 15.8148 24.8 15.8148 23.3333H10.4814C10.4814 24.0406 10.7624 24.7189 11.2625 25.219C11.7626 25.719 12.4409 26 13.1481 26ZM6.18809 2.97333C6.74809 2.46667 6.76143 1.6 6.2281 1.06667C5.98295 0.822738 5.65261 0.683601 5.30682 0.678626C4.96102 0.67365 4.62682 0.803225 4.37476 1.04C2.04777 3.16142 0.510454 6.0104 0.0147613 9.12C-0.105239 9.93333 0.521428 10.6667 1.34809 10.6667C1.98809 10.6667 2.54809 10.2 2.65476 9.56C3.04769 7.026 4.29427 4.7022 6.18809 2.97333ZM21.9614 1.04C21.4281 0.546667 20.6014 0.56 20.0948 1.06667C19.5614 1.6 19.5881 2.45333 20.1348 2.96C21.9748 4.65333 23.2681 6.96 23.6681 9.54667C23.7614 10.1867 24.3214 10.6533 24.9748 10.6533C25.7881 10.6533 26.4281 9.92 26.2948 9.10667C25.7881 5.94667 24.2281 3.13333 21.9614 1.04Z"
                  fill="white"
                />
              </svg>
              <Text
                textShadow="
            0px 1px 3px #00000026,
            0px 5px 5px #00000021,
            0px 11px 7px #00000014,
            0px 20px 8px #00000005,
            0px 31px 9px #00000000
          "
                fontSize={"17px"}
                fontWeight={"800"}
              >
                {t("answer_submitted")}
              </Text>
            </HStack>
          </Box>
        ),
      });
    },
  });

  const { trigger: triggerUpdateLike, isLoading: isLoadingUpdateLike } =
    useSWRMutation(`user/action`, patchRequest, {
      onSuccess: () => {
        mutateQuestion();
        muatteAnswer();
        mutateAnswerLike();
        mutateLike();
      },
    });

  const {
    trigger: triggerAddLike,
    isLoading: isLoadingAddLike,
    isMutating: isMutatingAddAction,
  } = useSWRMutation(`user/action`, postActionRequest, {
    onSuccess: () => {
      mutateQuestion();
      muatteAnswer();
      mutateAnswerLike();
      mutateLike();
      // refresh the comments of the current answer so the new comment shows
      // in the SliderCommnet component right away
      mutateComment();
      resetComment();
       

    },
  });

  const handleTranslate = async (content) => {
    setTranslateType(!translateType);
  };

  const handleClickSearch = () => {
    router.push(
      `/result_search?search=${watchSearch("search")}&search_type=search`,
    );
  };

  const handleAddAnswer = (e) => {
    // the subject/reference inputs are only used for the form validation,
    // the api payload stays the same as before (answer content + lang)
    triggerAnswer({ content: e?.content, id: query?.id, lang: "fa" });
  };

  const handleAddAction = async (type, action, id, content = false) => {
    if (!isUserLogin) return router.push(`/login?redirect=${router.asPath}`);
    setLike(true);

    const result = await triggerAddLike({
      table_id: id || query?.id,
      table_type: type,
      type_param: action,
      content: content || {},
    }).catch(() => null);
    if (action === "comment" && result) {
      toast({ status: "success", title: t("comment_submitted") });
    }
      if(action =='like' || action == 'save_message') showToast({ status: "success", message: action == 'like' ? 'پسند افزوده شد' : action == 'save_message' && t('add_bookmark') });
  };

  const handleUpdateAction = (action_id) => {
    setLike(!like);
    triggerUpdateLike({
      action_id,
    });
  };

  const handleNewQuestionButton = () => {
    router.push("/new_question");
  };

  const { data: dataSource, error: errorSource } = useSWR(
    "user/source?size=10",
  );

  const handleClickSource = (source) => {
    router.replace(
      `/questions?source=${
        dataSource?.data?.find((it) => it?.fa_source_name == source)?.id
      }`,
    );
  };

  const handleToggleInput = () => {
    setIsInputOpen((prev) => !prev);
  };

  const handleChange = (e) => {
    setComment(e.target.value);
  };

  const handleSendComment = (type, action) => {
    triggerAddLike({
      table_id: dataQuestionAnswer?.data?.[answerPage]?.id,
      table_type: type,
      type_param: action,
      content: getValuesComment("content"),
    });
    setIsInputOpen(false);
  };

  const handleUserProfileLink = (username) => {
    router.push(`/users/${username}`);
  };

  useEffect(() => {
    setIsUserLogin(!!localStorage.getItem("token"));
  }, []);

  useEffect(() => {
    // console.log(
    //   dataAnswerLike?.data?.result?.find(
    //     (like) => like?.user__username == dataMe?.data?.[0]?.username,
    //   )?.id,
    // );
  }, [dataMe, dataAnswerLike]);

  const handleLikeQuestion = () => {
    setLike(!like);
  };

  const handleCatClick = (item)=>{
     router.push({
      pathname: "/questions_filter",
      query: { tags__id: item?.id, tags_name: item?.name, filter: "tag" },
    });
  }

  return (
    <MainLayout
      menuDefault={true}
      register={registerSearch}
      watchSearch={watchSearch}
      setIsUserLogin={setIsUserLogin}
      isUserLogin={isUserLogin}
    >
      <PageSeo seo={seo} />
      <Head>
        <link rel="icon" href="/headerparsalogo2.png" />
      </Head>
      <Box
        marginTop={{ base: "0px", md: "10px" }}
        w="100%"
        alignItems={"center"}
        justifyContent={"center"}
        maxW="container.xl"
        mx="auto"
        p={"20px"}
        scrollSnapAlign="start"
      >
        <HStack w={"100%"} alignItems={"start"} gap={"20px"}>
          <VStack w={"100%"}>
            <Grid
              templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(3, 1fr)" }}
              gap={{ base: "10px", md: "20px" }}
              w={"100%"}
              mt={"80px"}
            >
              <GridItem
                as={Stack}
                position={"relative"}
                direction={{ base: "row", md: "column" }}
                colSpan={"3"}
                w={"100%"}
              >
                {/* Data-aware gate: with the SWR fallback from
                    getServerSideProps the question data exists on the very
                    first render, but isLoadingQuestion stays true until the
                    initial revalidation settles — gating on it alone would
                    flash a full-page spinner over content that is already
                    available. Without a fallback this is exactly the old
                    behavior (spinner while loading, same render on error). */}
                {isLoadingQuestion && !dataQuestion?.data?.result?.[0] ? (
                  <Center h={"calc( 100vh - 80px )"}>
                    <Spinner boxSize={"60px"} />
                  </Center>
                ) : (
                  <VStack w={"100%"} alignItems={"start"}>
                    <HStack alignItems={"start"} w={"100%"}>
                      <HStack
                        alignItems={"start"}
                        bgColor={"#EBEDF8"}
                        padding={"8px"}
                        borderRadius={"10px"}
                        w={"100%"}
                      >
                        <IoIosArrowForward
                          cursor={"pointer"}
                          style={{ marginRight: "10px", marginTop: "15px" }}
                          onClick={(e) => router.back()}
                        />

                        <VStack
                          w={"100%"}
                          alignItems={"start"}
                          mr={"10px"}
                          mt={{ base: "8px", md: "5px" }}
                        >
                          {/* Title */}
                          <Text
                            as="h1"
                            lineHeight={"taller"}
                            textAlign={"justify"}
                            fontSize={{ base: "14px", md: "16px" }}
                            fontWeight={"700"}
                          >
                            {dataQuestion?.data?.result?.[0]?.other_contents?.find((it)=>it?.lang__name == locale )?.text}
                          </Text>
                        </VStack>
                        <Text
                          whiteSpace={"nowrap"}
                          fontWeight={"400"}
                          color={"#999999"}
                          fontSize={"16px"}
                          display={{ base: "none", md: "block" }}
                          mt={"10px"}
                        >
                          {dataQuestionAnswer?.data &&
                            dataQuestionAnswer?.data?.length}{" "}
                          {t("answer")}
                        </Text>

                        <IconButton
                          minWidth={"none"}
                          icon={
                            dataQuestion?.data?.result?.[0]?.is_user_saved ? (
                              <TbBookmark
                                color="orange"
                                fontSize={"20px"}
                                strokeWidth={2}
                                onClick={(e) => {
                                  if (
                                    dataQuestion?.data?.result?.[0]
                                      ?.is_user_saved
                                  ) {
                                    // handleUpdateAction("question", "save_message", dataQuestionLike?.data?.result?.find((user) => (user?.user__username == dataMe?.data?.[0]?.username))?.id)
                                  } else {
                                    handleAddAction("question", "save_message");
                                  }
                                }}
                              />
                            ) : (
                              <TbBookmark
                                fontSize={"20px"}
                                strokeWidth={2}
                                color="black"
                                onClick={(e) => {
                                  if (
                                    dataQuestion?.data?.result?.[0]
                                      ?.is_user_saved
                                  ) {
                                    // handleUpdateAction("question", "save_message", dataQuestionLike?.data?.result?.find((user) => (user?.user__username == dataMe?.data?.[0]?.username))?.id)
                                  } else {
                                    handleAddAction("question", "save_message");
                                  }
                                }}
                              />
                            )
                          }
                          size={"lg"}
                        />
                      </HStack>
                    </HStack>

                    {loadingSummerize ? (
                      <Spinner />
                    ) : (
                      summerize && (
                        <VStack
                          alignItems={"start"}
                          bgColor={"#EBEDF8"}
                          padding={"20px"}
                          borderRadius={"10px"}
                          w={"100%"}
                        >
                          <Badge
                            bgColor={"white"}
                            color={"#3646B3"}
                            borderRadius={"5px"}
                            mb={"20px"}
                          >
                            <HStack padding={"5px"}>
                              <svg
                                width="13"
                                height="14"
                                viewBox="0 0 13 14"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  d="M6.5 0L7.09264 2.68791C7.49455 4.5087 8.81335 5.92895 10.5041 6.36177L13 7L10.5041 7.63823C8.81335 8.07105 7.49455 9.4913 7.09264 11.3121L6.5 14L5.90736 11.3121C5.50545 9.4913 4.18665 8.07105 2.49591 7.63823L0 7L2.49591 6.36177C4.18665 5.92895 5.50545 4.5087 5.90736 2.68791L6.5 0Z"
                                  fill="#3646B3"
                                />
                              </svg>
                              <Text fontSize={"16px"}>{t("summarized_answer")}</Text>
                            </HStack>
                          </Badge>
                          <Text
                            fontSize={{ base: "12px", md: "18px" }}
                            fontWeight={"600"}
                            align={"justify"}
                          >
                            {summerize}
                          </Text>
                        </VStack>
                      )
                    )}

                    <Box
                      w={{ base: "100%", md: "100%" }}
                      padding={{ base: "none", md: "0px" }}
                      px={{ base: "5px", md: "20px" }}
                      bgColor={"#F7F7F7"}
                      borderRadius={"10px"}
                      mb={"10px"}
                      mr={{ base: "0px", md: "0px" }}
                    >
                      <HStack alignItems={"start"} gap={"10px"} w={"100%"}>
                        <VStack
                          w={"100%"}
                          alignItems={"start"}
                          px={"2px"}
                          pt={"25px"}
                        >
                          <Box position="relative" w="100%">
                            <HStack
                              w="100%"
                              justifyContent="space-between"
                              position="relative"
                            >
                              {/* Left section */}
                              {dataQuestionAnswer?.data?.[answerPage]
                                ?.source && (
                                <HStack
                                  cursor={"pointer"}
                                  onClick={(e) =>
                                    window.open(
                                      `http://${dataQuestionAnswer?.data?.[answerPage]?.source_link}`,
                                      "_blank",
                                    )
                                  }
                                >
                                  <Avatar w="28px" h="28px" alt="" aria-hidden={true} />
                                  <Text
                                    fontSize={{ base: "14px", md: "16px" }}
                                    color="#999999"
                                  >
                                    {
                                      dataQuestionAnswer?.data?.[answerPage]
                                        ?.source
                                    }
                                  </Text>
                                </HStack>
                              )}
                              {/* Center section */}
                              {dataQuestionAnswer?.data?.length > 1 && (
                                <Box
                                  as={HStack}
                                  bgColor="white"
                                  borderRadius="30px"
                                  position="absolute"
                                  left="50%"
                                  transform="translateX(-50%)"
                                >
                                  <IconButton
                                    isDisabled={answerPage == 0}
                                    icon={<IoIosArrowForward />}
                                    color="#3646B3"
                                    onClick={(e) =>
                                      setAnswerPage(answerPage - 1)
                                    }
                                  />
                                  <Text
                                    color="#3646B3"
                                    fontWeight={"600"}
                                    fontSize={"16px"}
                                  >
                                    {t("answer_no")} {answerPage + 1}
                                  </Text>
                                  <IconButton
                                    isDisabled={
                                      answerPage ==
                                      dataQuestionAnswer?.data?.length - 1
                                    }
                                    icon={<IoIosArrowBack />}
                                    color="#3646B3"
                                    onClick={(e) =>
                                      setAnswerPage(answerPage + 1)
                                    }
                                  />
                                </Box>
                              )}
                              {/* Optional right filler (for symmetry) */}
                              <Box w="28px" />{" "}
                              {dataQuestion?.data?.result?.[0]?.categories?.map(
                                (cat) => (
                                  <Text
                                  cursor={'pointer'}
                                    color={"#999999"}
                                    fontSize={{ base: "14px", md: "16px" }}
                                    fontWeight={"400"}
                                    
                                  >
                                    {cat?.name}
                                  </Text>
                                ),
                              )}
                              {/* empty box to balance layout if needed */}
                            </HStack>
                          </Box>

                          {/* {dataQuestionAnswer?.data?.[answerPage]?.lang !=
                            locale && (
                            <HStack>
                              <svg
                                width="18"
                                height="18"
                                viewBox="0 0 18 18"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  d="M6.79545 4L7.41504 6.68791C7.83521 8.5087 9.21396 9.92895 10.9815 10.3618L13.5909 11L10.9815 11.6382C9.21396 12.0711 7.83521 13.4913 7.41504 15.3121L6.79545 18L6.17587 15.3121C5.7557 13.4913 4.37695 12.0711 2.60936 11.6382L0 11L2.60936 10.3618C4.37695 9.92895 5.7557 8.5087 6.17587 6.68791L6.79545 4Z"
                                  fill="#3646B3"
                                />
                                <path
                                  d="M14.1142 0L14.4478 1.34395C14.674 2.25435 15.4164 2.96447 16.3682 3.18088L17.7733 3.5L16.3682 3.81912C15.4164 4.03553 14.674 4.74565 14.4478 5.65605L14.1142 7L13.7805 5.65605C13.5543 4.74565 12.8119 4.03553 11.8601 3.81912L10.4551 3.5L11.8601 3.18088C12.8119 2.96447 13.5543 2.25435 13.7805 1.34395L14.1142 0Z"
                                  fill="#3646B3"
                                />
                              </svg>
                              <Text
                                fontWeight={"600"}
                                fontSize={"8px"}
                                color={"#3646B3"}
                              >
                                {t("artificial_intelligence_translation")}
                              </Text>
                              <Button
                                bgColor={"white"}
                                color={"#3646B3"}
                                fontSize={"12px"}
                                height={"32px"}
                                borderRadius={"15px"}
                                leftIcon={<BsArrowRepeat />}
                                onClick={(e) => handleTranslate()}
                              >
                                {translateType
                                  ? t("text_translation")
                                  : t("original_translation")}
                              </Button>
                            </HStack>
                          )} */}

                          <Collapse startingHeight={80} in={showMore}>
                            <Text
                              lineHeight="190%"
                              w="fit-content"
                              textAlign="justify"
                              fontSize={{ base: "14px", md: "16px" }}
                              fontWeight="400"
                              whiteSpace="pre-wrap"
                              mt="20px"
                              color="#333333"
                            >
                              {/* {dataQuestionAnswer?.data?.[answerPage]?.content} */}
                              {isLoadingQuestionAnswer &&
                              !dataQuestionAnswer?.data?.[answerPage] ? (
                                <Spinner />
                              ) : !translateType ? (
                                dataQuestionAnswer?.data?.[answerPage]?.lang !=
                                locale ? (
                                  loadingTranslate ? (
                                    <HStack>
                                      <Spinner />
                                      <Text>{t("translating")}</Text>
                                    </HStack>
                                  ) : (
                                    // The AI translation streams in after
                                    // hydration; until the first token arrives
                                    // `translate` is "" — show the origin
                                    // content instead so the server HTML and
                                    // the first client render are never empty.
                                    translate ||
                                    dataQuestionAnswer?.data?.[answerPage]
                                      ?.content
                                  )
                                ) : (
                                  dataQuestionAnswer?.data?.[answerPage]
                                    ?.content
                                )
                              ) : (
                                dataQuestionAnswer?.data?.[answerPage]?.content
                              )}
                            </Text>
                          </Collapse>
                          <HStack
                            w={"100%"}
                            justifyContent={{
                              base: "start",
                              md: "space-between",
                            }}
                            mt={"10px"}
                          >
                            {(showMore ||
                              dataQuestionAnswer?.data?.[answerPage]?.content
                                ?.length < 200) && (
                              <HStack
                                order={{ base: 1 }}
                                w={"100%"}
                                justifyContent={"space-between"}
                              >
                                <VStack
                                  w={{ base: "100%", md: "100%" }}
                                  justifyContent={{ base: "start" }}
                                  alignItems={"start"}
                                  flexWrap="wrap"
                                >
                                  <Button
                                    bgColor={is_like ? "#29CCCC" : "white"}
                                    color={is_like ? "white" : "#CCCCCC"}
                                    fontWeight={"500"}
                                    fontSize={"16px"}
                                    borderRadius={"8px"}
                                    h={"37px"}
                                    leftIcon={
                                      <IoMdCheckmarkCircleOutline
                                        fontSize={"25px"}
                                      />
                                    }
                                    onClick={(e) => {
                                      is_like
                                        ? handleUpdateAction(is_like)
                                        : handleAddAction(
                                            "answer",
                                            "like",
                                            dataQuestionAnswer?.data?.[
                                              answerPage
                                            ]?.id,
                                          );
                                    }}
                                  >
                                    {t("like")}
                                  </Button>
                                  <Wrap>
                                    {dataQuestion?.data?.result?.[0]?.tags
                                      ?.slice(0, 5)
                                      ?.map((tag) => (
                                        <Badge
                                          as={WrapItem}
                                          bgColor={"#29CCCC2B"}
                                          color={"#16A6A6"}
                                          padding={"15px"}
                                          borderRadius={"8px"}
                                          w={{ base: "min-content" }}
                                          textAlign={"center"}
                                          fontWeight={"400"}
                                          fontSize={{
                                            base: "14px",
                                            md: "17px",
                                          }}
                                          height={{ base: "26px", md: "37px" }}
                                          display="flex"
                                          alignItems="center"
                                          justifyContent="center"
                                          cursor={'pointer'}
                                          onClick={e=>handleCatClick(tag)}
                                        >
                                          {tag?.name}
                                        </Badge>
                                      ))}
                                  </Wrap>
                                </VStack>

                                <Flex
                                  flexDir={{ base: "column", md: "row" }}
                                  justifyContent={"space-between"}
                                >
                                  <Text
                                    mt={{ base: "15px", md: "0px" }}
                                    fontSize={"16px"}
                                    color={"#999999"}
                                    fontWeight={"100"}
                                  >
                                    {moment(
                                      dataQuestionAnswer?.data?.[answerPage]
                                        ?.created_at,
                                    ).format("jYYYY/jMM/jDD")}
                                  </Text>
                                </Flex>
                              </HStack>
                            )}
                          </HStack>
                          {!showMore &&
                            dataQuestionAnswer?.data?.[answerPage]?.content
                              ?.length > 200 && (
                              <Stack
                                flexDir={"row"}
                                color={"#3646B3"}
                                alignItems={"center"}
                                cursor={"pointer"}
                                onClick={(e) => setShowMore(true)}
                                mt={"13px"}
                              >
                                <Text
                                  fontWeight={"500"}
                                  fontSize={"14px"}
                                  lineHeight={"176%"}
                                >
                                  {t("view_full")}
                                </Text>
                                <IoIosArrowBack />
                              </Stack>
                            )}
                        </VStack>
                      </HStack>
                      {/* ))} */}

                      <Divider mt={"20px"} borderColor={"gray.200"} />
                    </Box>
                    <HStack w={"100%"} justifyContent={"space-between"}>
                      <Text
                        fontSize={{ base: "20px", md: "33px" }}
                        fontWeight={"800"}
                        color={"#333333"}
                        fontFamily={"morabba"}
                      >
                        {t("views")}
                      </Text>
                      <Text
                        fontWeight={"700"}
                        fontSize={"12px"}
                        color="#3646B3"
                        cursor={"pointer"}
                        onClick={(e) => router.push("/references")}
                      >
                        {/* {t("show_all")} */}
                      </Text>
                    </HStack>
                    <CommentCard
                      t={t}
                      handleAddAction={handleAddAction}
                      id={dataQuestionAnswer?.data?.[answerPage]?.id}
                      comments={dataQuestionComment?.data?.result}
                      isLoadingComment={isLoadingComment}
                    />

                    <Grid
                      templateColumns={{
                        base: "repeat(1, 1fr)",
                        md: "repeat(5, 1fr)",
                      }}
                      mt={{ base: "20px", md: "30px" }}
                      gap={"25px"}
                      w={"100%"}
                    >
                      <GridItem
                        colSpan={"3"}
                        height={{ base: "auto", md: "456px" }}
                      >
                        <VStack
                          w={"100%"}
                          alignItems={"start"}
                          mt={"0px"}
                          h={"100%"}
                        >
                          <Text
                            fontSize={{ base: "16px", md: "28px" }}
                            fontWeight={"800"}
                            fontFamily={"morabba"}
                            mb={"10px"}
                          >
                            {t("you_can_answer_this_question")}
                          </Text>
                          {!isUserLogin ? (
                            <DontLogin
                              redirectPath={router.asPath}
                              title={t("login_to_answer")}
                            />
                          ) : (
                            <VStack
                              w={"100%"}
                              h={"fit-content"}
                              as="form"
                              onSubmit={handleSubmitAnswer(handleAddAnswer)}
                              bgColor={"#EBEDF8"}
                              borderRadius={"10px"}
                              p={"12px"}
                            >
                              <Textarea
                                w={"100%"}
                                borderRadius={"10px"}
                                height={{ base: "35px", md: "61px" }}
                                placeholder={t("writing_text")}
                                border={"1px"}
                                borderColor={
                                  errorsAnswer?.content ? "red.500" : "#A3A3A3"
                                }
                                bgColor={"#FBFBFB"}
                                {...registerAnswer("content")}
                                minH={"136px"}
                              />
                              {errorsAnswer?.content && (
                                <Text
                                  color={"red.500"}
                                  fontWeight={"500"}
                                  fontSize={"12px"}
                                  alignSelf={"start"}
                                >
                                  {errorsAnswer?.content?.message}
                                </Text>
                              )}
                              <HStack
                                w={"100%"}
                                alignItems={"start"}
                                mt={"10px"}
                                gap={"35px"}
                              >
                                <VStack alignItems={"start"} w={"100%"}>
                                  <Text fontSize={"14px"} fontWeight={"700"}>
                                    {t("enter_question_subject")}
                                  </Text>
                                  <Input
                                    bgColor={"white"}
                                    h={"40px"}
                                    placeholder={t("write_subject")}
                                    borderColor={
                                      errorsAnswer?.subject
                                        ? "red.500"
                                        : undefined
                                    }
                                    {...registerAnswer("subject")}
                                  />
                                  {errorsAnswer?.subject && (
                                    <Text
                                      color={"red.500"}
                                      fontWeight={"500"}
                                      fontSize={"12px"}
                                    >
                                      {errorsAnswer?.subject?.message}
                                    </Text>
                                  )}
                                </VStack>
                                <VStack alignItems={"start"} w={"100%"}>
                                  <Text fontSize={"14px"} fontWeight={"700"}>
                                    {t("select_reference_optional")}
                                  </Text>
                                  <Input
                                    bgColor={"white"}
                                    h={"40px"}
                                    placeholder={t("select_reference")}
                                    {...registerAnswer("reference")}
                                  />
                                </VStack>
                              </HStack>
                              <HStack w={"100%"} mt={"12px"}>
                                <VStack w={"100%"} gap={"5px"}>
                                  <HStack w={"100%"}>
                                    {errorsAnswer?.subject ? (
                                      <IoIosAlert color={"#E53E3E"} size={16} />
                                    ) : (
                                      <Box
                                        bgColor={"#3646B3"}
                                        w={"16px"}
                                        h={"16px"}
                                        as={Stack}
                                        alignItems={"center"}
                                        justifyContent={"center"}
                                        borderRadius={"50%"}
                                      >
                                        <svg
                                          width="2"
                                          height="9"
                                          viewBox="0 0 2 9"
                                          fill="none"
                                          xmlns="http://www.w3.org/2000/svg"
                                        >
                                          <path
                                            d="M0.833333 0C0.999094 0 1.15806 0.0658479 1.27527 0.183058C1.39249 0.300268 1.45833 0.45924 1.45833 0.625V5.625C1.45833 5.79076 1.39249 5.94973 1.27527 6.06694C1.15806 6.18415 0.999094 6.25 0.833333 6.25C0.667573 6.25 0.508602 6.18415 0.391392 6.06694C0.274182 5.94973 0.208333 5.79076 0.208333 5.625V0.625C0.208333 0.45924 0.274182 0.300268 0.391392 0.183058C0.508602 0.0658479 0.667573 0 0.833333 0ZM0.833333 8.95833C1.05435 8.95833 1.26631 8.87054 1.42259 8.71426C1.57887 8.55798 1.66667 8.34601 1.66667 8.125C1.66667 7.90399 1.57887 7.69203 1.42259 7.53574C1.26631 7.37946 1.05435 7.29167 0.833333 7.29167C0.61232 7.29167 0.400358 7.37946 0.244078 7.53574C0.0877975 7.69203 0 7.90399 0 8.125C0 8.34601 0.0877975 8.55798 0.244078 8.71426C0.400358 8.87054 0.61232 8.95833 0.833333 8.95833Z"
                                            fill="white"
                                          />
                                        </svg>
                                      </Box>
                                    )}
                                    <Text
                                      color={
                                        errorsAnswer?.subject
                                          ? "red.500"
                                          : "#3646B3"
                                      }
                                      fontWeight={"500"}
                                      fontSize={"12px"}
                                    >
                                      {t("select_1_to_4_subjects")}
                                    </Text>
                                  </HStack>
                                  <HStack w={"100%"}>
                                    <Box
                                      bgColor={"#3646B3"}
                                      w={"16px"}
                                      h={"16px"}
                                      as={Stack}
                                      alignItems={"center"}
                                      justifyContent={"center"}
                                      borderRadius={"50%"}
                                    >
                                      <svg
                                        width="2"
                                        height="9"
                                        viewBox="0 0 2 9"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                      >
                                        <path
                                          d="M0.833333 0C0.999094 0 1.15806 0.0658479 1.27527 0.183058C1.39249 0.300268 1.45833 0.45924 1.45833 0.625V5.625C1.45833 5.79076 1.39249 5.94973 1.27527 6.06694C1.15806 6.18415 0.999094 6.25 0.833333 6.25C0.667573 6.25 0.508602 6.18415 0.391392 6.06694C0.274182 5.94973 0.208333 5.79076 0.208333 5.625V0.625C0.208333 0.45924 0.274182 0.300268 0.391392 0.183058C0.508602 0.0658479 0.667573 0 0.833333 0ZM0.833333 8.95833C1.05435 8.95833 1.26631 8.87054 1.42259 8.71426C1.57887 8.55798 1.66667 8.34601 1.66667 8.125C1.66667 7.90399 1.57887 7.69203 1.42259 7.53574C1.26631 7.37946 1.05435 7.29167 0.833333 7.29167C0.61232 7.29167 0.400358 7.37946 0.244078 7.53574C0.0877975 7.69203 0 7.90399 0 8.125C0 8.34601 0.0877975 8.55798 0.244078 8.71426C0.400358 8.87054 0.61232 8.95833 0.833333 8.95833Z"
                                          fill="white"
                                        />
                                      </svg>
                                    </Box>
                                    <Text
                                      color={"#3646B3"}
                                      fontWeight={"500"}
                                      fontSize={"12px"}
                                    >
                                      {t("select_specific_reference")}
                                    </Text>
                                  </HStack>
                                </VStack>
                                <Button
                                  isLoading={isMutatingQuestionAnswer}
                                  bgColor={"#F9C96D"}
                                  borderRadius={"10px"}
                                  color={"black"}
                                  width={{ base: "72px", md: "220px" }}
                                  height={{ base: "32px", md: "36px" }}
                                  fontWeight={"700"}
                                  fontSize={{ base: "10px", md: "18px" }}
                                  type="submit"
                                >
                                  {" "}
                                  {t("submit_answer")}
                                </Button>
                              </HStack>
                            </VStack>
                          )}
                          {/* <QuestionAnswerCard handleSubmitAnswer={handleSubmitAnswer} handleAddAnswer={handleAddAnswer} isMutatingQuestionAnswer={isMutatingQuestionAnswer} registerAnswer={registerAnswer} t={t} /> */}
                        </VStack>
                      </GridItem>
                      <GridItem
                        colSpan={{ base: 3, md: 2 }}
                        height={{ base: "auto", md: "456px" }}
                      >
                        <VStack w="100%" h="100%" spacing="0" align="stretch">
                          {/* Header */}
                          <HStack
                            w="100%"
                            justifyContent="space-between"
                            id="answers-header"
                          >
                            <HStack>
                              <Text
                                as="h2"
                                fontSize={{ base: "20px", md: "33px" }}
                                fontWeight="800"
                                color="#333333"
                                fontFamily="morabba"
                              >
                                {t("related_questions1")}
                              </Text>
                            </HStack>
                            <Text
                              fontWeight="700"
                              fontSize="12px"
                              color="#3646B3"
                              cursor="pointer"
                              onClick={() => router.push("/references")}
                            >
                              {/* {t("show_all")} */}
                            </Text>
                          </HStack>

                          {/* Box with scrollable answers */}
                          <Box
                            w="100%"
                            h="fit-content"
                            p="20px"
                            bgColor="#F7F7F7"
                            borderRadius="10px"
                            as="form"
                            display="flex"
                            flexDirection="column"
                            overflowY="auto"
                            onSubmit={handleSubmitAnswer(handleAddAnswer)}
                            mt={"10px"}
                          >
                            {/* Scrollable area: calculate height dynamically */}
                            <VStack
                              w="100%"
                              gap="10px"
                              flex="1"
                              minH="0" // important for scroll inside flex container
                              pb="10px"
                            >
                              {isLoadingSimilar && !dataQuestionSimilar?.data ? (
                                <Center w="100%" py="3">
                                  <Spinner size="sm" />
                                </Center>
                              ) : (
                                dataQuestionSimilar?.data
                                  ?.slice(5, 10)
                                  ?.map((item, idx) => (
                                    <NextLink
                                      key={idx}
                                      href={`/question_answer/${item?.id}`}
                                      style={{ width: "100%" }}
                                    >
                                      <HStack
                                        as="a"
                                        cursor={"pointer"}
                                        bgColor="white"
                                        padding="10px"
                                        borderRadius="7px"
                                        w="100%"
                                      >
                                        <HStack w="100%" alignItems="start">
                                          <Text
                                            fontSize={{ base: "10px", md: "14px" }}
                                            fontWeight={"400"}
                                          >
                                            {item?.content}
                                          </Text>
                                        </HStack>
                                      </HStack>
                                    </NextLink>
                                  ))
                              )}
                            </VStack>
                          </Box>
                        </VStack>
                      </GridItem>
                    </Grid>
                  </VStack>
                )}
              </GridItem>
            </Grid>
          </VStack>
        </HStack>
      </Box>
    </MainLayout>
  );
};

export default Index;
