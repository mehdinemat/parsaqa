import PageSeo from "@/components/seo/PageSeo";
import { buildPublicPageSeo } from "@/components/seo/publicPageMetadata";
import IsLogin from "@/components/base/isLogin";
import MultiSelectComboBox from "@/components/base/multiSelectComboBox";
import { baseUrl } from "@/components/lib/api";
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  getLocaleTranslations,
} from "@/components/lib/ssrTranslations.cjs";
import { fetchPublicApi } from "@/components/lib/serverApi.cjs";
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
          alt={title}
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
          alt={title}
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
        <Text color="#999999" fontWeight="400" fontSize="12px" flexShrink={0}>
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
const GroupBox = ({
  title,
  isLoading,
  borderColor,
  bgColor,
  children,
  position = "relative",
  textBgColor = "none",
}) => (
  <Box
    flex="1"
    w="100%"
    border={borderColor ? `1px solid ${borderColor}` : "none"}
    borderRadius="20px"
    p={{ base: "15px", md: "25px" }}
    bgColor={bgColor}
    position={"relative"}
  >
    <Text
      as="h2"
      fontWeight="700"
      color="#3646B3"
      fontSize="22px"
      fontFamily="morabba"
      mt={"15px"}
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

// Shape guards: a fulfilled HTTP request is not necessarily valid data.
// A response is only seeded into the SWR fallback when its structure matches
// what the page renders. Anything else is omitted (never fabricated), so the
// client simply performs its normal SWR fetch — the pre-migration behavior.
const isValidPublicFigure = (body) =>
  body && typeof body === "object" && Array.isArray(body.data?.result);
const isValidSource = (body) =>
  body && typeof body === "object" && Array.isArray(body.data);

export async function getStaticProps({ locale }) {
  const selectedLocale = SUPPORTED_LOCALES.includes(locale)
    ? locale
    : DEFAULT_LOCALE;

  // Translation loading is deliberately OUTSIDE the API guard below: a
  // missing or invalid locale file is a real deployment defect and must fail
  // the generation visibly, not be silently swallowed.
  const ssrTranslations = getLocaleTranslations(selectedLocale);

  // The two lists are the page's only indexable content. Both endpoints are
  // public and take no locale parameter, so each locale variant fetches the
  // same data without any `lang` query string.
  //
  // These are build-time (not user-facing) fetches, and the API has been
  // measured to take up to ~10s under the concurrent per-locale load a build
  // produces (4 locales × 2 endpoints). The helper's 8s default would abort
  // them, so a generous 30s budget is used: a slow-but-valid response must
  // not be dropped in favor of a client-only fallback.
  const [refs, sources] = await Promise.allSettled([
    fetchPublicApi("user/public-figure", { timeoutMs: 30000 }),
    fetchPublicApi("user/source", { timeoutMs: 30000 }),
  ]);

  // A failed or malformed request must not fail page generation: the affected
  // key is simply omitted from ssrFallback and the client falls back to its
  // normal SWR fetch (current behavior). The SWR keys below must stay
  // byte-identical to the client `useSWR` keys.
  const ssrFallback = {};
  if (refs.status === "fulfilled" && isValidPublicFigure(refs.value)) {
    ssrFallback["user/public-figure"] = refs.value;
  }
  if (sources.status === "fulfilled" && isValidSource(sources.value)) {
    ssrFallback["user/source"] = sources.value;
  }

  return {
    props: {
      ssrLocale: selectedLocale,
      ssrTranslations,
      ssrFallback,
    },
    // Lists change rarely; refresh hourly (same cadence as /aboutus).
    revalidate: 3600,
  };
}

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
  const { data: dataSource, isLoading: isLoadingSource } =
    useSWR("user/source");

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
      <PageSeo seo={buildPublicPageSeo(locale, "/source_reference", t)} />
      <Head>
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
            as="h1"
            color={"#333333"}
            fontWeight={"800"}
            fontSize={"33px"}
            fontFamily={"morabba"}
          >
            {t("menu_resources")}
          </Text>
          <HStack w={"100%"} justifyContent={"center"}>
            <Text color={"#979797"} fontWeight={"500"} fontSize={"18px"}>
             {t("Linking_based_on")}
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
          <VStack
            spacing={"25px"}
            w="100%"
            mt={"60px"}
            alignItems="stretch"
            position="relative"
          >
            {/* Data-based loading condition: with SSR fallback, SWR 2.3.3
                reports isLoading=true on the initial render even when
                fallback data is present (revalidateIfStale default). Keying
                off the data guarantees the list — not a skeleton — in the
                initial HTML, and keeps the skeleton for the genuine
                no-data case (omitted ssrFallback). */}
            <GroupBox
              title={t("sources")}
              isLoading={!dataReferences?.data?.result}
              borderColor="#3646B3"
              bgColor="none"
              position="absolute"
              textBgColor="#fbf7f3"
            >
              <Flex flexWrap="wrap" gap="50px" w="100%" justifyContent="center">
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

            {/* Data-based loading condition — same rationale as above. */}
            <GroupBox
              title={t("sources_title")}
              isLoading={!dataSource?.data}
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
