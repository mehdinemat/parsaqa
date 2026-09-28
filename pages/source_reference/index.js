import IsLogin from "@/components/base/isLogin";
import MultiSelectComboBox from "@/components/base/multiSelectComboBox";
import { baseUrl } from "@/components/lib/api";
import MainLayout from "@/components/mainLayout";
import {
  Avatar,
  Box,
  Center,
  Container,
  Flex,
  HStack,
  Select,
  Skeleton,
  Stack,
  Text,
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

const postRequest = (url, { arg }) => {
  return axios.post(`${baseUrl}${url}`, arg, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Shadow of the منابع items (same layered shadow as the old source slider).
const SOURCE_ITEM_SHADOW = `
  0px 0px 1px 0px #0000000D,
  0px 2px 2px 0px #0000000A,
  0px 4px 3px 0px #00000008,
  0px 8px 3px 0px #00000003,
  0px 12px 3px 0px #00000000
`;

// One item of the مرجع / منابع lists (displayed instead of the sliders):
// - مرجع item is a VStack: the (100px) image on top and the name below it,
//   with a 5px padding around the item.
// - منابع item is an HStack: the logo beside the name and the questions count.
// The whole item is clickable and redirects to the questions filter page with
// this item preselected.
const GroupItem = ({
  image,
  title,
  count,
  imageSize = "40px",
  layout = "row",
  flex,
  onClick,
}) => {
  const isColumn = layout === "column";

  const sharedProps = {
    onClick,
    cursor: "pointer",
    _hover: { bgColor: "#29CCCC1A" },
    transition: ".3s",
    flex,
    borderRadius: "13px",
  };

  // مراجع item — VStack with a 5px padding
  if (isColumn) {
    return (
      <VStack
        {...sharedProps}
        bgColor="#F7F7F7"
        p="5px"
        spacing="15px"
        alignItems="center"
        justifyContent="flex-start"
        maxW="fit-content"
      >
        <Avatar
          src={image}
          w={imageSize}
          h={imageSize}
          borderRadius="8px"
          objectFit="contain"
        />
        <Text
          color="#000000"
          fontWeight="600"
          fontSize={{ base: "5px", md: "8px" }}
          textAlign="center"
          noOfLines={2}
          whitespace="nowrap"
          width={{ base: "50px", md: "100px" }}

        >
          {title}
        </Text>
        {count ? (
          <Text color="#999999" fontWeight="400" fontSize="12px">
            پرسش {count}
          </Text>
        ) : null}
      </VStack>
    );
  }

  // منابع item — HStack, white background with the source slider shadow
  return (
    <HStack
      {...sharedProps}
      bgColor="white"
      boxShadow={SOURCE_ITEM_SHADOW}
      minH="56px"
      px="12px"
      py="8px"
      spacing="10px"
      alignItems="center"
      justifyContent="space-between"
    >
      <HStack spacing="10px" minW="0">
        <Avatar
          src={image}
          w={imageSize}
          h={imageSize}
          borderRadius="8px"
          objectFit="contain"
          flexShrink={0}
        />
        <Text
          color="#3646B3"
          fontWeight="600"
          fontSize={{ base: "13px", md: "15px" }}
          noOfLines={1}
        >
          {title}
        </Text>
      </HStack>

      {count ? (
        <Text
          color="#999999"
          fontWeight="400"
          fontSize="12px"
          flexShrink={0}
        >
          پرسش {count}
        </Text>
      ) : null}
    </HStack>
  );
};

// Skeleton cards displayed while the group api is loading.
const GroupSkeleton = () => (
  <Flex flexWrap="wrap" gap="12px">
    {Array.from({ length: 6 }).map((_, index) => (
      <Skeleton
        key={index}
        flex={{ base: "1 1 100%", md: "1 1 240px" }}
        height="56px"
        borderRadius="13px"
      />
    ))}
  </Flex>
);

// Rounded box holding the full list of one group (مرجع / منابع). The مراجع box
// has a #3646B3 border on white; the منابع box has no border on #F7F7F7.
const GroupBox = ({ title, isLoading, borderColor, bgColor, children  , position="relative" , textBgColor='none'}) => (
  <Box
    flex="1"
    w="100%"
    border={borderColor ? `1px solid ${borderColor}` : "none"}
    borderRadius="20px"
    p={{ base: "15px", md: "25px" }}
    bgColor={bgColor}
    position={'relative'}
  >
    <Text
      fontWeight="700"
      color="#3646B3"
      fontSize="22px"
      fontFamily="morabba"
      mt={'15px'}
      position={position}
      top="-25px"
      right="20px"
      bgColor={textBgColor}
      px="10px"
    >
      {title}
    </Text>

    {isLoading ? <GroupSkeleton /> : children}
  </Box>
);

const Index = () => {
  const [inputValue, setInputValue] = useState("");

  const router = useRouter();
  const { locale } = router;

  const [isUserLogin, setIsUserLogin] = useState("");

  const { t } = useTranslation();

  const { data: dataTag, isLoading: isLoadingTag } = useSWR(
    `user/category/tag?name__icontains=${inputValue}`,
  );

  const { data: dataReferences, isLoading: isLoadingReferences } =
    useSWR("user/public-figure");
  const { data: dataSource, isLoading: isLoadingSource } = useSWR("user/source");

  // Redirect to the questions filter page with the clicked "مرجع" preselected
  // and only the reference filter displayed for the user (same rule as the
  // home page slider).
  const handleClickReference = (item) => {
    if (!item?.id) return;
    router.push({
      pathname: "/questions_filter",
      query: { public_figure_id: item.id, filter: "reference" },
    });
  };

  // Redirect to the questions filter page with the clicked "منبع" preselected
  // and only the source filter displayed for the user (same rule as the
  // home page slider).
  const handleClickSource = (item) => {
    if (!item?.id) return;
    router.push({
      pathname: "/questions_filter",
      query: { source_id: item.id, filter: "source" },
    });
  };

  return (
    <MainLayout menuDefault={true}>
      <Head>
        <title>
          {t("parsa")} | {t("submit_your_question")}
        </title>
        <link rel="icon" href="/question.png" />
      </Head>
      <Box
        scrollSnapAlign="start"
        as={Stack}
        mt={"30px"}
        pb={"100px"}
        w={"100%"}
        bgImage={"/referencebg.jpg"}
        bgSize="cover"
        bgRepeat="no-repeat"
        justifyContent={"center"}
        alignItems={"center"}
        bgPosition="center"
      >
        <VStack w={"100%"} pt={"150px"} maxW="container.xl">
          <Text
            color={"#333333"}
            fontWeight={"800"}
            fontSize={"33px"}
            fontFamily={"morabba"}
          >
            مراجع و منابع
          </Text>
          <HStack w={"100%"} justifyContent={"center"}>
            <Text color={"#979797"} fontWeight={"500"} fontSize={"18px"}>
              مرتبط سازی بر اساس
            </Text>
            <Select
              w={"117px"}
              bgColor={"#F3F3F3"}
              border={"none"}
              color={"#3646B3"}
              borderRadius={"13px"}
            >
              <option>جدیدترین</option>
              <option>جدیدترین</option>
              <option>جدیدترین</option>
            </Select>
          </HStack>
          {/* All مراجع / منابع in two bordered groups, no slider */}
          {/* مراجع on top, منابع at the bottom — the main layout is a VStack */}
          <VStack spacing={"25px"} w="100%" mt={"60px"} alignItems="stretch" position="relative">
            <GroupBox
              title={t("sources")}
              isLoading={isLoadingReferences}
              borderColor="#3646B3"
              bgColor="none"
              position="absolute"
              textBgColor="#fbf7f3"
            >
              <Flex
                flexWrap="wrap"
                gap="50px"
                w="100%"
                justifyContent="center"
              >
                {dataReferences?.data?.result?.map((val) => (
                  <GroupItem
                    key={val?.id}
                    image={val?.image_url}
                    title={val?.full_name}
                    imageSize="100px"
                    layout="column"
                    flex={{ base: "1 1 100%", md: "1 1 320px" }}
                    onClick={() => handleClickReference(val)}
                  />
                ))}
              </Flex>
            </GroupBox>

            <GroupBox
              title={t("sources_title")}
              isLoading={isLoadingSource}
              bgColor="#F7F7F7"
            >
              <HStack flexWrap="wrap" gap="12px" w="100%">
                {dataSource?.data?.map((val) => (
                  <GroupItem
                    key={val?.id}
                    image={val?.logo_link}
                    title={val?.fa_source_name}
                    count={val?.question_count}
                    flex={{ base: "1 1 100%", md: "1 1 240px" }}
                    onClick={() => handleClickSource(val)}
                  />
                ))}
              </HStack>
            </GroupBox>
          </VStack>
        </VStack>
      </Box>
    </MainLayout>
  );
};

export default Index;
