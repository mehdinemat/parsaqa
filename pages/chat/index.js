import Header from "@/components/home/header";
import MainLayout from "@/components/mainLayout";
import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Box,
  Button,
  Center,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Grid,
  GridItem,
  HStack,
  Icon,
  IconButton,
  Image,
  Input,
  Spinner,
  Stack,
  Text,
  useBreakpointValue,
  useDisclosure,
  VStack,
} from "@chakra-ui/react";
import "slick-carousel/slick/slick-theme.css";
import "slick-carousel/slick/slick.css";

import QuestionMCard from "@/components/home/mobile/questionMCard";
import QuestionCard from "@/components/questionLineCard";
import { useRouter } from "next/router";

import SliderCom from "@/components/slider";
import SliderSource from "@/components/sliderSource";
import dynamic from "next/dynamic";
import Head from "next/head";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import useSWR from "swr";
import useSWRInfinite from "swr/infinite";
import {
  ArrayParam,
  StringParam,
  useQueryParams,
  withDefault,
} from "use-query-params";
import ResultSearch from "../result_search";
import { IoAdd, IoAddCircleOutline, IoArrowBack, IoMenu, IoSearch } from "react-icons/io5";
import HeaderSlider from "@/components/home/headerSlider";
import { FiMinus } from "react-icons/fi";
import { GoHistory } from "react-icons/go";
import { BsLayoutSidebarReverse } from "react-icons/bs";
import { HiOutlineLogin } from "react-icons/hi";
const Lottie = dynamic(() => import("lottie-react"), {
  ssr: false,
});


export default function Home({ children }) {
  const [hoveredIndex, setHoveredIndex] = useState({ selected: "", val: "" });
  const [isUserLogin, setIsUserLogin] = useState("");

  const [chatType, setChatType] = useState(1);

  const [chatSelected , setChatSelected ] = useState('')
  const [chatSession , setChatSession ] = useState('')
    const [chatHistory, setChatHistory] = useState([]);


  const [showMore, setShowMore] = useState(false);

  const [openSlide , setOpenSlide ] = useState(false)

  const [historySearch , setHistorySearch ] = useState('')

  const [filters, setFilters] = useQueryParams({
    category_id: withDefault(StringParam, "28"),
    search: withDefault(StringParam, ""),
    search_type: withDefault(StringParam, ""),
    type: withDefault(StringParam, ""),
    order_by: withDefault(StringParam, ""),
    model: withDefault(StringParam, "e5"),
    source: withDefault(ArrayParam, []),
    category_id: withDefault(StringParam, "28"),
    tag: withDefault(StringParam, ""),
  });

  const router = useRouter();
  const { locale } = useRouter();
  const slidesToShow = useBreakpointValue({ base: 1, md: 2, lg: 4 }); // responsive value

  const { isOpen, onOpen, onClose } = useDisclosure()

  const [categoryId, setCategoryId] = useState("");

  const panelsRef = useRef(null);

  const loadMoreRef = useRef(null);

  const { t } = useTranslation();

  const questionsRef = useRef(null);

  const {
    register: registerSearch,
    getValues: getValuesSearch,
    setValue: setValueSearch,
    handleSubmit: handleSubmitSearch,
    watch: watchSearch,
    reset: resetSearch,
  } = useForm();

const getKey = (pageIndex, previousPageData) => {
  if (previousPageData && !previousPageData?.data?.result?.length) {
    return null;
  }

  return (
    `user/question/search?page=${pageIndex + 1}` +
    `&type=${
      filters?.search_type === "semantic_search"
        ? "semantic"
        : "lexical"
    }` +
    `&query=${filters?.search || ""}` +
    `&lang=${locale}` +
    `${filters?.order_by ? `&order_by=${filters.order_by}` : ""}` +
    `&model_name=${filters?.model || ""}&page_size=20`
  );
};

  const { data, size, setSize, error, isLoading, isValidating } =
    useSWRInfinite(getKey, null, { keepPreviousData: true });
   const questions = data
    ? data?.flatMap((page) => page?.data?.result)
    : [];
  const { data: dataGeneral, error: errorGeneral } = useSWR("user/general");

  const { data: dataHadith, error: errorHadith } = useSWR("user/general/hadis");
  const { data: dataSource, error: errorSource } = useSWR("user/source");
  const { data: dataReferences, error: errorReferences } =
    useSWR("user/public-figure");

     const { data: dataHistory, isLoading: isLoadingHistory } = useSWR(
    isUserLogin && `user/chat/session?query=${historySearch || ''}`,
  );

  // Helper function to update treeData immutably
  const updateTreeData = (list, key, children) =>
    list.map((node) => {
      if (node.key === key) {
        return { ...node, children };
      } else if (node.children) {
        return {
          ...node,
          children: updateTreeData(node.children, key, children),
        };
      }
      return node;
    });

  const moveToQuestionBox = () => {
    setTimeout(() => {
      const el = document.querySelector(".questions");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }, [500]);
  };

  const handleClickSearch = () => {
    setFilters({
      search_type: "search",
      search: watchSearch("search"),
      type: undefined,
    });
    moveToQuestionBox();
  };
  const handleClickSemanticSearch = () => {
    setFilters({
      search_type: "semantic_search",
      search: watchSearch("search"),
      type: undefined,
    });
    moveToQuestionBox();
  };
  const handleClickAiSearch = (type = 1, search = "") => {
    setChatType(type);
    setFilters({
      search_type: "semantic_search",
      search: search || watchSearch("search"),
      type: "ai",
    });
    moveToQuestionBox();
  };

  const handleVoiceSearch = (text) => {
    setValueSearch("search", text);
  };

  useEffect(() => {
    setIsUserLogin(!!localStorage.getItem("token"));
  }, []);

  useEffect(() => {
    function handleClickOutside(e) {
      if (panelsRef.current && !panelsRef.current.contains(e.target)) {
        setHoveredIndex({ selected: "", val: "" }); // reset on outside click
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [setHoveredIndex]);

    const scrollToSection = (id) => {
    const section = document.getElementById(id);

    if (section) {
      section.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };



  return (
    <MainLayout
      questionsRef={questionsRef}
      register={registerSearch}
      watchSearch={watchSearch}
      setIsUserLogin={setIsUserLogin}
      isUserLogin={isUserLogin}
      scrollToSection={scrollToSection}
      menuDefault={true}
      footer={false}
      // lockScroll={shouldLockScroll}
    >
      <Head>
        <title>
          {t("parsa")} | {t("main_page")}
        </title>
        <link rel="icon" href="/headerparsalogo2.png" />
      </Head>
   
      <Box
        scrollSnapAlign="start"
        w="100%"
        alignItems={"center"}
        justifyContent={"center"}
        maxW={slidesToShow == 1 ?'95%' :"90%"}
        mx="auto"
        p={{ base: "0px", md: "0px" }}
        className="questions"
        ref={questionsRef}
        mt={slidesToShow == 1  ? '90px':'120px'}
      >
        <Grid
  templateColumns={{
    base: "1fr",
    md: openSlide
      ? "1fr 4fr 2fr"
      : "70px 4fr 2fr",
  }}
  gap="10px"
  w="100%"
  h={slidesToShow == 1 ? 'calc( 100vh - 135px )':"calc(100vh - 135px)"}
  overflowY="hidden"
>

<GridItem
  as={VStack}
  alignItems="start"
  h="calc(100vh - 150px)"
  bgColor="#EBEDF8B2"
  borderRadius="30px"
  py="21px"
  px="14px"
  gap="10px"
  overflow="hidden"
  display={slidesToShow == 1 ? 'none':'flex'}
>
           <HStack w={'100%'} justifyContent={'space-between'} px={'10px'}>
             <HStack display={!openSlide ? 'none' : "flex" }>
                <Image src="/aistar.png" width={'20px'}/>
                <Text color={'#3646B3'} fontSize={'16px'} fontWeight={'800'} fontFamily={'iransans'}>چت‌بات پارسا</Text>
            </HStack>
            <Icon fontSize={'20px'} color={'#3646B380'} cursor={'pointer'} onClick={e=>{
              setOpenSlide(!openSlide)
            }}>
            <BsLayoutSidebarReverse/>
            </Icon>
           </HStack>
            {openSlide ? <Button pr={'10px'} mt={'10px'} justifyContent={'start'} alignItems={'center'} leftIcon={<Icon fontSize={'25px'} ml={'20px'}><IoAddCircleOutline/></Icon>} color={'#FFFFFF'} bgColor={'#3646B3'}       
            boxShadow="0px 6.06px 11.36px 0px #0000001C"
      _hover={{
        boxShadow: "0px 8px 16px 0px #0000002A"
      }}
      w={'100%'}
      borderRadius={'20px'}
      minH={'40px'}
      onClick={e=>setChatHistory([])}
>گفتگوی جدید</Button> : <IconButton   boxShadow="0px 6.06px 11.36px 0px #0000001C" fontSize={'30px'} icon={<IoAddCircleOutline/>} bgColor={'#3646B3'} borderRadius={'50%'} minW={'40px'} minH={'40px'} onClick={e=>setChatHistory([])}/>}
        <HStack display={!isUserLogin ? 'none' : 'flex'} justifyContent={'start'} w={'100%'} pr={'10px'} mt={'10px'}>
            <Icon fontSize={'22px'} color={'#3646B3'}>
                <GoHistory/>
            </Icon>
            <Text display={openSlide ? 'flex' : 'none'} color={'#3646B3'} fontWeight={'600'} fontSize={'12px'} fontFamily={'iransans'} lineHeight={'178%'}>تاریخچه گفتگو</Text>
        </HStack>
      { openSlide ?  <Input display={!isUserLogin && 'none'} bgColor={'#5F636826'} placeholder="جستجو" borderRadius={'20px'} opacity={'.5'} minH={'40px'} onChange={e=>setHistorySearch(e.target.value)}/> : <IconButton pr={'10px'} fontSize={'25px'} color={'#000000'} icon={<IoSearch/>}/>}

      {
        dataHistory?.data?.chat_sessions?.map((item)=>(
        <Box as={VStack} display={(!isUserLogin || !openSlide) && 'none'} w={'100%'}> 
            <Button color={'#000000'} bgColor={'white'} boxShadow="
        0px 6.06px 11.36px 0px #0000001C,
        0px 16px 14.7px 0px #0000001A
      "
      _hover={{
        boxShadow: `
          0px 8px 16px 0px #0000002A,
          0px 18px 18px 0px #00000022
        `
      }} borderRadius={'20px'} w={'100%'} justifyContent={'start'}  onClick={(e) => {
                                  setChatSelected(item?.id);
                                  setChatSession(item?.id);
                                }}> {item?.title
                                      ? `${item?.title?.slice(
                                          0, 20,
                                        )}...`
                                      : "بدون نام"}</Button>
        </Box>
        ))
      }

       { !isUserLogin && <VStack w={'100%'} h={'100%'} alignItems={'end'} justifyContent={'end'}>
          { openSlide ?  <Button onClick={e=>router.push('/login')} justifyContent={'start'} leftIcon={<HiOutlineLogin fontSize={'25px'}/>} bgColor={'white'} border={'1px solid #3646B3'} color={'#3646B3'} borderRadius={'20px'} 
           h={'40px'} w={'100%'} fontSize={'17px'} fontWeight={'500'} fontFamily={'iransans'}>ورود به پارسا</Button> : <IconButton color={'#3646B3'} onClick={e=>router.push('/login')} icon={<HiOutlineLogin fontSize={'25px'}/>}/>}
        </VStack>}
        </GridItem>

         <GridItem
  p="0"
  overflowWrap="break-word"
  wordBreak="break-word"
  maxW="100%"
  whiteSpace="normal"
>
           
              <ResultSearch
                filters={filters}
                setFilters={setFilters}
                source={dataSource?.data}
                register={registerSearch}
                handleClickAiSearch={handleClickAiSearch}
                handleClickSearch={handleClickSearch}
                handleClickSemanticSearch={handleClickSemanticSearch}
                isUserLogin={isUserLogin}
                chatType={chatType}
                chatSelected={chatSelected}
                setChatSelected={setChatSelected}
                 setChatSession={setChatSession}
                 chatSession={chatSession}
                 onOpen={onOpen}
                 chatHistory={chatHistory}
                 setChatHistory={setChatHistory}
              />
          </GridItem>

        <GridItem
  bgColor="#F7F7F7"
  borderRadius="30px"
  h="calc(100vh - 150px)"
  overflowY="auto"
  overflowX="hidden"
  display={slidesToShow == 1 ? 'none':'flex'}
         sx={{
    '&::-webkit-scrollbar': {
      display: 'none',
    },
    msOverflowStyle: 'none',  // IE and Edge
    scrollbarWidth: 'none',   // Firefox
  }}
>
 <>
                  <VStack display={{ base: "none", md: "flex" }} mt={"20px"} px={'20px'} gap={'15px'}>
                   <HStack w={'100%'} justifyContent={'space-between'}>
                    <HStack>
                        <Icon fontSize={'25px'} color={'#3646B3'}>
                        <IoMenu/>
                    </Icon>
                     <Text fontSize={'16px'} fontWeight={'800'} fontFamily={'iransans'} lineHeight={'178%'} color={'#3646B3'}>نتایج جستجو</Text>
                    </HStack>
                    <Text fontSize={'14px'} fontWeight={'500'} fontFamily={'iransans'} color={'#C2C2C2'}>{questions?.length} پرسش و پاسخ</Text>
                   </HStack>
                    {questions?.map((item, index) => (
                      <QuestionCard
                        key={index}
                        data={item}
                        bgColor={'#FFFFFFB2'}
                        t={t}
                        setFilters={setFilters}
                        filters={filters}
                      />
                    ))}
                    <Stack
                      w={"100%"}
                      justifyContent={"center"}
                      alignItems={"center"}
                      mt={"5px"}
                    >
                      {isValidating && (
                        <Center>
                          <Spinner />
                        </Center>
                      )}
                 
                    </Stack>
                  </VStack>
                  <VStack
                    display={{ base: "flex", md: "none" }}
                    mt={"50px"}
                    mx={"10px"}
                  >
                    {questions?.map((item, index) => (
                      <QuestionMCard key={index} data={item} t={t} />
                    ))}

                    <Stack
                      w={"100%"}
                      justifyContent={"center"}
                      alignItems={"center"}
                      mt={"5px"}
                    >
                      {isValidating && (
                        <Center>
                          <Spinner />
                        </Center>
                      )}
                      <HStack>
                        <Button
                          height={"32px"}
                          width={"178px"}
                          bgColor={"#3646B3"}
                          borderRadius={"15px"}
                          fontSize={"16px"}
                          onClick={() => setSize(size + 1)}
                        >
                          {t("view_more")}
                        </Button>
                   
                      </HStack>
                    </Stack>
                  </VStack>
                </>
        </GridItem>
       
        </Grid>
      </Box>

<Drawer
        isOpen={isOpen}
        placement='right'
        onClose={onClose}
      >
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton />
          <DrawerHeader>Create your account</DrawerHeader>

          <DrawerBody>
            <Input placeholder='Type here...' />
          </DrawerBody>

        </DrawerContent>
      </Drawer>
      
    </MainLayout>
  );
}
