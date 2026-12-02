import PageSeo from "@/components/seo/PageSeo";
import { buildPublicPageSeo } from "@/components/seo/publicPageMetadata";
import AboutUsCard from "@/components/aboutus/aboutUsCard";
import Header from "@/components/aboutus/header";
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  getLocaleTranslations,
} from "@/components/lib/ssrTranslations.cjs";
import MainLayout from "@/components/mainLayout";
import {
  Box,
  Center,
  Grid,
  HStack,
  Image,
  Stack,
  Text,
  VStack,
} from "@chakra-ui/react";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";

const items = [
  {
    image: "/img1.jpg",
    title: "آیت الله محمدتقی بهجت فومنی",
    button: "اطلاعات بیشتر",
  },
  {
    image: "/img2.jpg",
    title: "آیت الله جعفر سبحانی خیابانی تبریزی",
    button: "اطلاعات بیشتر",
  },
  {
    image: "/img3.jpg",
    title: "آیت الله سید عبدالکریم موسوی اردبیلی",
    button: "اطلاعات بیشتر",
  },
];

export async function getStaticProps({ locale }) {
  const selectedLocale = SUPPORTED_LOCALES.includes(locale)
    ? locale
    : DEFAULT_LOCALE;

  return {
    props: {
      ssrLocale: selectedLocale,
      ssrTranslations: getLocaleTranslations(selectedLocale),
    },
    // Translation bundles change only on content deploys; refresh hourly so
    // static output can pick up new locale files without a full rebuild.
    revalidate: 3600,
  };
}

const Index = () => {
  const { locale } = useRouter();
  const { t } = useTranslation();
  return (
    <MainLayout menuDefault={true}>
      <PageSeo seo={buildPublicPageSeo(locale, "/aboutus", t)} />
      <Header />
      <Box
        scrollSnapAlign="start"
        w="100%"
        alignItems={"center"}
        justifyContent={"center"}
        // maxW="container.xl"
        mx="auto"
        pt={{ base: "80px", md: "60px" }}
        my={"20px"}
      >
        <Center>
          <HStack
            w="100%"
            justifyContent="space-between"
            gap="25px"
            flexDir={{ base: "column-reverse", md: "row" }} // ✅ key change
            maxW="container.lg"
          >
            <Stack w="100%" justifyContent="center" alignItems="center">
              <Image
                alt=""
                aria-hidden={true}
                src="/aboutus1.png" w="445px" h="445px" />
            </Stack>

            <VStack w="100%" alignItems={{ base: "center", md: "start" }}>
              <Text
                as="h2"
                fontSize="33px"
                fontWeight="800"
                color="#3646B3"
                fontFamily="morabba"
              >
                {t("about_parsa_title")}
                {/* {t("about_parsa")} */}
              </Text>

              <Text
                w={{ base: "90%", md: "500px" }} // ✅ optional: better responsiveness
                fontSize="16px"
                textAlign="justify"
                fontWeight="400"
              >
                {t("about_parsa_intro")}
              </Text>
            </VStack>
          </HStack>
        </Center>

        <VStack w={"100%"} alignItems={"center"} mb={"20px"} mt={"100px"}>
          <Text
            as="h2"
            fontFamily={"morabba"}
            fontWeight={"800"}
            fontSize={"33px"}
            color={"#3646B3"}
          >
            {t("Parsa_features")}
          </Text>
          <Text>{t("parsa_features_intro")}</Text>
        </VStack>
        <Box bgColor={"#F7F7F7"}>
          <Grid
            templateColumns={{ base: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }}
            gap={"20px"}
            maxW="container.lg"
            alignItems={"center"}
            justifyContent={"center"}
            // maxW="container.xl"
            placeItems="center"
            mx="auto"
            py={"50px"}
          >
            <VStack
              bgColor={"white"}
              justifyContent={"space-between"}
              p={"20px"}
              borderRadius={"18px"}
              boxShadow="0px 3px 5.5px 0px #00000029"
              w={{ base: "142px", md: "250px" }}
              h={{ base: "122px", md: "216px" }}
            >
              <Box w={"100px"} h={"100px"} bgColor={"white"}>
                <Image
                  alt=""
                  aria-hidden={true}
                  src="/aboutus_list1.png"
                  w={{ base: "50px", md: "121px" }}
                  h={{ base: "50px", md: "121px" }}
                />
              </Box>
              <Text
                textAlign={"center"}
                fontSize={{ base: "10px", md: "16px" }}
              >
                {t("parsa_ai_feature_1")}
              </Text>
            </VStack>
            <VStack
              bgColor={"white"}
              justifyContent={"space-between"}
              p={"20px"}
              borderRadius={"18px"}
              boxShadow="0px 3px 5.5px 0px #00000029"
              w={{ base: "142px", md: "250px" }}
              h={{ base: "122px", md: "216px" }}
            >
              <Box w={"100px"} h={"100px"}>
                <Image
                  alt=""
                  aria-hidden={true}
                  src="/aboutus_list2.png"
                  w={{ base: "50px", md: "121px" }}
                  h={{ base: "50px", md: "121px" }}
                />
              </Box>
              <Text
                textAlign={"center"}
                fontSize={{ base: "10px", md: "16px" }}
              >
                {t("parsa_ai_feature_2")}
              </Text>
            </VStack>
            <VStack
              bgColor={"white"}
              justifyContent={"space-between"}
              p={"20px"}
              borderRadius={"18px"}
              boxShadow="0px 3px 5.5px 0px #00000029"
              w={{ base: "142px", md: "250px" }}
              h={{ base: "122px", md: "216px" }}
            >
              <Box w={"100px"} h={"100px"}>
                <Image
                  alt=""
                  aria-hidden={true}
                  src="/aboutus_list3.png"
                  w={{ base: "50px", md: "121px" }}
                  h={{ base: "50px", md: "121px" }}
                />
              </Box>
              <Text
                textAlign={"center"}
                fontSize={{ base: "10px", md: "16px" }}
              >
                {t("parsa_ai_feature_3")}
              </Text>
            </VStack>
            <VStack
              bgColor={"white"}
              justifyContent={"space-between"}
              p={"20px"}
              borderRadius={"18px"}
              boxShadow="0px 3px 5.5px 0px #00000029"
              w={{ base: "142px", md: "250px" }}
              h={{ base: "122px", md: "216px" }}
            >
              <Box w={"100px"} h={"100px"}>
                <Image
                  alt=""
                  aria-hidden={true}
                  src="/aboutus_list4.png"
                  w={{ base: "50px", md: "121px" }}
                  h={{ base: "50px", md: "121px" }}
                />
              </Box>
              <Text
                textAlign={"center"}
                fontSize={{ base: "10px", md: "16px" }}
              >
                {t("parsa_ai_feature_4")}
              </Text>
            </VStack>
            <VStack
              bgColor={"white"}
              justifyContent={"space-between"}
              p={"20px"}
              borderRadius={"18px"}
              boxShadow="0px 3px 5.5px 0px #00000029"
              w={{ base: "142px", md: "250px" }}
              h={{ base: "122px", md: "216px" }}
            >
              <Box w={"100px"} h={"100px"}>
                <Image
                  alt=""
                  aria-hidden={true}
                  src="/aboutus_list5.png"
                  w={{ base: "50px", md: "121px" }}
                  h={{ base: "50px", md: "121px" }}
                />
              </Box>
              <Text
                textAlign={"center"}
                fontSize={{ base: "10px", md: "16px" }}
              >
                {t("parsa_ai_feature_5")}
              </Text>
            </VStack>
            <VStack
              bgColor={"white"}
              justifyContent={"space-between"}
              p={"20px"}
              borderRadius={"18px"}
              boxShadow="0px 3px 5.5px 0px #00000029"
              w={{ base: "142px", md: "250px" }}
              h={{ base: "122px", md: "216px" }}
            >
              <Box w={"100px"} h={"100px"}>
                <Image
                  alt=""
                  aria-hidden={true}
                  src="/aboutus_list6.png"
                  w={{ base: "50px", md: "121px" }}
                  h={{ base: "50px", md: "121px" }}
                />
              </Box>
              <Text
                textAlign={"center"}
                fontSize={{ base: "10px", md: "16px" }}
              >
                {t("parsa_ai_feature_6")}
              </Text>
            </VStack>
            <VStack
              bgColor={"white"}
              justifyContent={"space-between"}
              p={"20px"}
              borderRadius={"18px"}
              boxShadow="0px 3px 5.5px 0px #00000029"
              w={{ base: "142px", md: "250px" }}
              h={{ base: "122px", md: "216px" }}
            >
              <Box w={"100px"} h={"100px"}>
                <Image
                  alt=""
                  aria-hidden={true}
                  src="/aboutus_list7.png"
                  w={{ base: "50px", md: "121px" }}
                  h={{ base: "50px", md: "121px" }}
                />
              </Box>
              <Text
                textAlign={"center"}
                fontSize={{ base: "10px", md: "16px" }}
              >
                {t("parsa_ai_feature_7")}
              </Text>
            </VStack>
            <VStack
              bgColor={"white"}
              justifyContent={"space-between"}
              p={"20px"}
              borderRadius={"18px"}
              boxShadow="0px 3px 5.5px 0px #00000029"
              w={{ base: "142px", md: "250px" }}
              h={{ base: "122px", md: "216px" }}
            >
              <Box w={"100px"} h={"100px"}>
                <Image
                  alt=""
                  aria-hidden={true}
                  src="/aboutus_list8.png"
                  w={{ base: "50px", md: "121px" }}
                  h={{ base: "50px", md: "121px" }}
                />
              </Box>
              <Text
                textAlign={"center"}
                fontSize={{ base: "10px", md: "16px" }}
              >
                {t("parsa_ai_feature_8")}
              </Text>
            </VStack>
          </Grid>
        </Box>
        <HStack
          w={"100%"}
          justifyContent={"center"}
          my={"40px"}
          position={"relative"}
          mt={"55px"}
        >
          <VStack>
            <Text
              as="h2"
              fontWeight={"800"}
              fontSize={"33px"}
              color={"#3646B3"}
              fontFamily={"morabba"}
            >
              {t("parsa_team")}
            </Text>
            <Text color={"gray"}>{t("parsa_features_intro")}</Text>
          </VStack>
        </HStack>

        <Grid
          templateColumns={{ base: "repeat(2, 1fr)", md: "repeat(5, 1fr)" }}
          gap={"20px"}
          w={"100%"}
          mt={"33px"}
          maxW="container.lg"
          alignItems={"center"}
          justifyContent={"center"}
          placeItems="center"
          // maxW="container.xl"
          mb={"50px"}
          mx="auto"
        >
          <AboutUsCard />
          <AboutUsCard />
          <AboutUsCard />
          <AboutUsCard />
          <AboutUsCard />
        </Grid>
      </Box>
    </MainLayout>
  );
};

export default Index;
