import MainLayout from "@/components/mainLayout";
import QuestionMCard from "@/components/home/mobile/questionMCard";
import Pagination from "@/components/pagination";
import QuestionCard from "@/components/questionCars";
import {
  Avatar,
  Box,
  HStack,
  Input,
  Link,
  Select,
  Skeleton,
  Spinner,
  Stack,
  Text,
  VStack,
} from "@chakra-ui/react";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import useSWR from "swr";

// Groups of filters that can be displayed on this page. The `filter` query
// param decides which group(s) are visible for the user:
//   /questions_filter?public_figure_id=1&filter=reference -> only مرجع filter
//   /questions_filter?source_id=2&filter=source           -> only منابع filter
//   /questions_filter?tags__id=3&filter=tag               -> منبع + مرجع + تگ
// The tag click case shows every filter as a plain select and never the source
// / reference info card. When `filter` is not present every filter is displayed
// as well (default behavior).
const FILTER_GROUPS = ["source", "public_figure", "tag"];

const normalizeFilterGroup = (value) => {
  const group = Array.isArray(value) ? value[0] : value;

  switch (group) {
    case "source":
      return "source";
    case "reference":
    case "public_figure":
      return "public_figure";
    case "tag":
    case "tags":
      return "tag";
    default:
      return "";
  }
};

// Read the preselected filters from the url query so the page can be opened
// with a filter already applied (from the home sliders or a question card tag).
const getFiltersFromQuery = (query = {}) => ({
  source_id: query?.source_id ? String(query.source_id) : "",
  public_figure_id: query?.public_figure_id
    ? String(query.public_figure_id)
    : "",
  tags__id: query?.tags__id ? String(query.tags__id) : "",
});

// When the page is opened from a tag click every filter (منبع / مرجع / تگ) is
// displayed as a plain select — the source / reference info card is never shown
// in that condition. The home sliders still show only their own filter group.
const getVisibleFilters = (filterParam) => {
  const group = normalizeFilterGroup(filterParam);
  return group && group !== "tag" ? [group] : FILTER_GROUPS;
};

// The tag name is passed in the url as well, so the selected tag can be shown in
// the select even when it is not part of the loaded list of tags.
const getTagNameFromQuery = (query = {}) =>
  query?.tags_name ? String(query.tags_name) : "";

// External url of a منبع / مرجع. Source links are stored without a protocol
// (e.g. "hawzah.net") while the website of a مرجع already contains one.
const getExternalUrl = (link) => {
  const value = (link || "").trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  return `https://${value}`;
};

// Displayed instead of the منبع / مرجع select when the page is opened from the
// home page sliders: the image and the name of the preselected item and, at the
// end of the line, its website url (clicking on it opens the website).
const PreselectedItem = ({ image, title, link, url }) => {
  const { t } = useTranslation();
  return (
    <HStack
      flex={"1"}
      w="100%"
      borderRadius={"15px"}
      minH={"45px"}
      px={"12px"}
      py={"5px"}
      spacing={"10px"}
      justifyContent={"space-between"}
    >
      <HStack spacing={"10px"} minW={0}>
        <Avatar
          alt=""
          aria-hidden={true}
          src={image}
          w={{ base: "28px", md: "89px" }}
          h={{ base: "28px", md: "107px" }}
          borderRadius={"8px"}
          objectFit={"contain"}
          flexShrink={0}
        />
        <Text
          color={"#000000"}
          fontWeight={"400"}
          fontSize={{ base: "13px", md: "27px" }}
          noOfLines={1}
        >
          {title}
        </Text>
      </HStack>

      {url && (
        <HStack gap={"5px"} flexShrink={0}>
          <Text
            color={"#000000"}
            fontFamily={"iransans"}
            fontWeight={"400"}
            fontSize={"22px"}
          >
            {t("official_site")}:
          </Text>
          <Link href={url} isExternal flexShrink={0} title={link || url}>
            <Text
              color={"#3646B3"}
              fontWeight={"400"}
              fontSize={{ base: "11px", md: "27px" }}
              noOfLines={1}
              dir="ltr"
            >
              {link || url}
            </Text>
          </Link>
        </HStack>
      )}
    </HStack>
  );
};

const QuestionsFilter = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale } = router;

  const isRtl = ["fa", "ar"].includes(locale);

  const filterSelectStyles = {
    direction: isRtl ? "rtl" : "ltr",
    textAlign: isRtl ? "right" : "left",

    // RTL: فلش سمت چپ نیست، سمت راست است.
    // LTR: فلش به سمت چپ منتقل می‌شود.
    backgroundPosition: isRtl ? "right 0.75rem center" : "left 0.75rem center",

    // فاصله متن از فلش تا متن و فلش روی هم نیفتند.
    paddingInlineStart: isRtl ? "0.75rem" : "2.5rem",
    paddingInlineEnd: isRtl ? "2.5rem" : "0.75rem",
  };

  const [page, setPage] = useState(1);

  const [isUserLogin, setIsUserLogin] = useState("");

  // Every change on a select is applied to the api immediately
  const [filters, setFilters] = useState(() =>
    getFiltersFromQuery(router.query),
  );
  const [tagName, setTagName] = useState(() =>
    getTagNameFromQuery(router.query),
  );
  const [visibleFilters, setVisibleFilters] = useState(() =>
    getVisibleFilters(router.query?.filter),
  );
  // The filter group the user came from (home page sliders). For that group the
  // select is replaced by a card of the preselected item. A tag click clears it,
  // so the source / reference info card is never shown in that condition.
  const [arrivalGroup, setArrivalGroup] = useState(() =>
    normalizeFilterGroup(router.query?.filter),
  );

  const queryKey = [
    router.query?.source_id ?? "",
    router.query?.public_figure_id ?? "",
    router.query?.tags__id ?? "",
    router.query?.tags_name ?? "",
    router.query?.filter ?? "",
  ].join("|");

  // On a hard refresh `router.query` is only filled once the router is ready,
  // so the state is synced with the query as soon as that happens.
  useEffect(() => {
    if (!router.isReady) return;

    const nextFilters = getFiltersFromQuery(router.query);
    const nextTagName = getTagNameFromQuery(router.query);
    const nextVisibleFilters = getVisibleFilters(router.query?.filter);
    const nextArrivalGroup = normalizeFilterGroup(router.query?.filter);

    setFilters((prev) =>
      prev.source_id === nextFilters.source_id &&
      prev.public_figure_id === nextFilters.public_figure_id &&
      prev.tags__id === nextFilters.tags__id
        ? prev
        : nextFilters,
    );
    setTagName((prev) => (prev === nextTagName ? prev : nextTagName));
    setVisibleFilters((prev) =>
      prev.join("|") === nextVisibleFilters.join("|")
        ? prev
        : nextVisibleFilters,
    );
    setArrivalGroup((prev) =>
      prev === nextArrivalGroup ? prev : nextArrivalGroup,
    );
  }, [router.isReady, queryKey]);

  const { data: dataSource, isLoading: isLoadingSource } = useSWR(
    "user/source?size=100",
  );
  const { data: dataReferences, isLoading: isLoadingReferences } =
    useSWR("user/public-figure");
  const [tagSearch, setTagSearch] = useState("");
  const { data: dataTags, isLoading: isLoadingTags } = useSWR(
    `user/category/tag?name__icontains=${tagSearch}&size=50`,
  );

  const questionQuery = `user/question?lang=${locale}&page=${page}${
    filters.source_id ? `&source_id=${filters.source_id}` : ""
  }${filters.public_figure_id ? `&public_figure_id=${filters.public_figure_id}` : ""}${
    filters.tags__id ? `&tags__id=${filters.tags__id}` : ""
  }`;

  const { data: dataQuestion, isLoading: isLoadingQuestion } = useSWR(
    questionQuery,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      revalidateIfStale: false,
    },
  );

  useEffect(() => {
    setIsUserLogin(!!localStorage.getItem("token"));
  }, []);

  const handleChangeFilter = (key) => (e) => {
    const value = e?.target?.value || "";
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));

    // keep the name of the selected tag so it can be displayed even when it is
    // not part of the loaded tag list
    if (key === "tags__id") {
      const selectedTag = dataTags?.data?.result?.find(
        (tag) => String(tag?.id) === String(value),
      );
      setTagName(selectedTag?.name || "");
    }
  };

  const tagOptions = dataTags?.data?.result || [];
  const hasSelectedTagOption = tagOptions.some(
    (tag) => String(tag?.id) === String(filters.tags__id),
  );

  const selectedSource = dataSource?.data?.find(
    (item) => String(item?.id) === String(filters.source_id),
  );

  console.log(selectedSource)
  const selectedReference = dataReferences?.data?.result?.find(
    (item) => String(item?.id) === String(filters.public_figure_id),
  );

  // Which select(s) are displayed for the user. When the page is opened from the
  // home page sliders only the related filter is shown; a tag click shows every
  // filter (منبع / مرجع / تگ) as a plain select.
  const showSourceFilter = visibleFilters.includes("source");
  const showReferenceFilter = visibleFilters.includes("public_figure");
  const showTagFilter = visibleFilters.includes("tag");

  // The منبع / مرجع the user clicked on the home page is shown as a card with its
  // image, its name and its website url instead of the filter select. Never shown
  // when the user came from / clicked a tag.
  const showSourceCard = arrivalGroup === "source" && !!filters.source_id;
  const showReferenceCard =
    arrivalGroup === "public_figure" && !!filters.public_figure_id;

  // Called by QuestionCard when the user clicks on a tag badge. Every filter is
  // then displayed as a plain select: the source / reference info card of the
  // group the user arrived with is hidden and the تگ filter is shown selected.
  const handleCardFilters = (updates = {}) => {
    if (!updates?.tag) return;
    setPage(1);
    setFilters((prev) => ({ ...prev, tags__id: String(updates.tag) }));
    setTagName(updates?.tagName || "");
    setArrivalGroup("");
    setVisibleFilters(FILTER_GROUPS);
  };

  // QuestionMCard calls this with the clicked tag object
  const handleCardTagClick = (tag) =>
    handleCardFilters({ tag: tag?.id, tagName: tag?.name });

  return (
    <MainLayout
      menuDefault={true}
      setIsUserLogin={setIsUserLogin}
      isUserLogin={isUserLogin}
    >
      <Head>
        {locale === "fr" && <title>{`${t("parsa")} | ${t("questions")}`}</title>}
        <link rel="icon" href="/question.png" />
      </Head>
      {/* Page heading: single semantic H1 for this client-rendered route. It is
          present after hydration; the initial response is the app shell, so
          crawlers see it only after JS execution (documented in Step 3). */}
      <Text
        as="h1"
        alignSelf="center"
        fontFamily="morabba"
        fontWeight="800"
        fontSize={{ base: "25px", md: "33px" }}
        color="#333333"
        mb="4px"
      >
        {t("filter_questions")}
      </Text>
      {/* Full width background image, blurred so the content stays readable.
          flexShrink must be 0: MainLayout puts pages in a fixed 100vh flex
          column, and because this box is overflow hidden it could otherwise be
          shrunk (which clipped the question list and broke the page scroll). */}
      <Box
        scrollSnapAlign="start"
        w="100%"
        position="relative"
        overflow="hidden"
        flexShrink={0}
        marginTop={{ base: "0px", md: "0px" }}
        pt={{ base: "60px", md: "80px" }}
      >
        <Box
          aria-hidden={true}
          position="absolute"
          top="0"
          left="0"
          w="100%"
          h="100%"
          transform="scale(1.1)"
          bgImage="url('/referencebg.jpg')"
          bgSize="cover"
          bgRepeat="no-repeat"
          bgPosition="center"
          filter="blur(10px)"
          zIndex="0"
        />
        <Box
          position="relative"
          zIndex="1"
          w="100%"
          maxW="container.xl"
          mx="auto"
          p={"20px"}
        >
          {/* Filters */}
          <Box
            w="100%"
            bgColor="#3646B31A"
            borderRadius="15px"
            p={{ base: "15px", md: "25px" }}
            mb={"20px"}
          >
            <VStack alignItems={"start"} spacing={"15px"} w="100%">
              <Stack
                direction={{ base: "column", md: "row" }}
                spacing={"15px"}
                w="100%"
                alignItems="stretch"
              >
                {showSourceFilter && showSourceCard && (
                  <>
                    {selectedSource ? (
                      <PreselectedItem
                        image={selectedSource?.logo_link}
                        title={selectedSource?.fa_source_name}
                        link={selectedSource?.source_link}
                        url={getExternalUrl(selectedSource?.source_link)}
                      />
                    ) : (
                      isLoadingSource && (
                        <Skeleton
                          flex={"1"}
                          w="100%"
                          height={"45px"}
                          borderRadius={"15px"}
                        />
                      )
                    )}
                  </>
                )}

                {showSourceFilter && !showSourceCard && (
                  <Select
                    flex={"1"}
                    bgColor="white"
                    border={"none"}
                    borderRadius={"15px"}
                    placeholder={t("select_source")}
                    height={"45px"}
                    color={"#3646B3"}
                    fontWeight={"600"}
                    fontSize={"20px"}
                    value={filters.source_id}
                    onChange={handleChangeFilter("source_id")}
                    isDisabled={isLoadingSource}
                    sx={filterSelectStyles}
                  >
                    {dataSource?.data?.map((item) => (
                      <option key={item?.id} value={item?.id}>
                        {item?.fa_source_name}
                      </option>
                    ))}
                  </Select>
                )}

                {showReferenceFilter && showReferenceCard && (
                  <>
                    {selectedReference ? (
                      <PreselectedItem
                        image={selectedReference?.image_url}
                        title={selectedReference?.full_name}
                        link={selectedReference?.website}
                        url={getExternalUrl(selectedReference?.website)}
                      />
                    ) : (
                      isLoadingReferences && (
                        <Skeleton
                          flex={"1"}
                          w="100%"
                          height={"45px"}
                          borderRadius={"15px"}
                        />
                      )
                    )}
                  </>
                )}

                {showReferenceFilter && !showReferenceCard && (
                  <Select
                    flex={"1"}
                    bgColor="white"
                    border={"none"}
                    borderRadius={"15px"}
                    placeholder={t("select_reference")}
                    height={"45px"}
                    color={"#3646B3"}
                    fontWeight={"600"}
                    fontSize={"20px"}
                    value={filters.public_figure_id}
                    onChange={handleChangeFilter("public_figure_id")}
                    isDisabled={isLoadingReferences}
                    sx={filterSelectStyles}
                  >
                    {dataReferences?.data?.result?.map((item) => (
                      <option key={item?.id} value={item?.id}>
                        {item?.full_name}
                      </option>
                    ))}
                  </Select>
                )}

                {showTagFilter && (
                  <VStack flex={"1"} spacing={"8px"} alignItems="stretch">
                    {/* <Input
                  bgColor="white"
                  border={"none"}
                  borderRadius={"10px"}
                  size={"sm"}
                  placeholder={t("search")}
                  value={tagSearch}
                  onChange={(e) => setTagSearch(e.target.value)}
                /> */}
                    <Select
                      bgColor="white"
                      border={"none"}
                      borderRadius={"15px"}
                      height={"45px"}
                      color={"#3646B3"}
                      fontWeight={"600"}
                      fontSize={"20px"}
                      placeholder={t("select_tag")}
                      value={filters.tags__id}
                      onChange={handleChangeFilter("tags__id")}
                      isDisabled={isLoadingTags}
                      sx={filterSelectStyles}
                    >
                      {filters.tags__id && !hasSelectedTagOption && (
                        <option value={filters.tags__id}>
                          {tagName || filters.tags__id}
                        </option>
                      )}
                      {tagOptions?.map((item) => (
                        <option key={item?.id} value={item?.id}>
                          {item?.name}
                        </option>
                      ))}
                    </Select>
                  </VStack>
                )}
              </Stack>
            </VStack>
          </Box>

          {/* Questions List */}
          {isLoadingQuestion ? (
            <HStack
              w={"100%"}
              alignItems={"center"}
              justifyContent={"center"}
              minH={"200px"}
            >
              <Spinner />
            </HStack>
          ) : (
            <>
              <VStack
                display={{ base: "none", md: "flex" }}
                w="100%"
                gap={"15px"}
              >
                {dataQuestion?.data?.result?.length ? (
                  dataQuestion?.data?.result?.map((item, index) => (
                    <QuestionCard
                      key={index}
                      data={item}
                      t={t}
                      onTagClick={handleCardTagClick}
                    />
                  ))
                ) : (
                  <Text color={"#999999"} py={"40px"}>
                    {t("no_question_found")}
                  </Text>
                )}
              </VStack>

              <VStack display={{ base: "flex", md: "none" }} w="100%">
                {dataQuestion?.data?.result?.length ? (
                  dataQuestion?.data?.result?.map((item, index) => (
                    <QuestionMCard
                      key={index}
                      data={item}
                      t={t}
                      onTagClick={handleCardTagClick}
                    />
                  ))
                ) : (
                  <Text color={"#999999"} py={"40px"}>
                    {t("no_question_found")}
                  </Text>
                )}
              </VStack>

              <Stack w={"100%"} justifyContent={"center"} alignItems={"center"}>
                <Pagination
                  totalPages={Math.ceil(dataQuestion?.data?.total_count / 10)}
                  currentPage={page}
                  onPageChange={setPage}
                  t={t}
                />
              </Stack>
            </>
          )}
        </Box>
      </Box>
    </MainLayout>
  );
};

export default QuestionsFilter;
