import { Badge, Divider, HStack, Text, VStack, Wrap } from "@chakra-ui/react";
import Link from "next/link";
import { useRouter } from "next/router";
import { IoEyeOutline } from "react-icons/io5";

const QuestionCard = ({
  data,
  t,
  type = "question",
  bgColor,
  limit = false,
  filters,
  setFilters,
  onTagClick,
}) => {
  const router = useRouter();

  const handleQuestionRouter = (id) => {
    router.push(`/question_answer/${id}`);
  };

  // Clicking on a tag either lets the host page filter its own list
  // (`onTagClick` / `setFilters`) or redirects the user to the questions filter
  // page with the tag filter selected and displayed.
  const handleClickTags = (item) => {
    const tagId = item?.id;
    if (!tagId) return;

    if (typeof onTagClick === "function") {
      onTagClick(item);
      return;
    }

    if (typeof setFilters === "function") {
      setFilters({ tag: tagId });
      return;
    }

    router.push({
      pathname: "/questions_filter",
      query: { tags__id: tagId, tags_name: item?.name, filter: "tag" },
    });
  };

  return (
    <HStack
      as={Link}
      href={
        type === "question"
          ? `/question_answer/${data?.id}`
          : `/question_answer/${data?.question_id}`
      }
      w="100%"
      _hover={{
        border: "1px",
        boxShadow: `
      0px 8px 17px 0px #0000001A,
      0px 32px 32px 0px #00000017,
      0px 71px 43px 0px #0000000D,
      0px 126px 50px 0px #00000003,
      0px 197px 55px 0px #00000000
    `,
        borderColor: "#29CCCC",
      }}
      alignItems="start"
      mb="0px"
      pb="20px"
      gap="20px"
      cursor="pointer"
      bgColor={bgColor || "#F7F7F7"}
      boxShadow={`
    0px 3px 6px 0px #0000000D,
    0px 11px 11px 0px #0000000A,
    0px 25px 15px 0px #00000008,
    0px 44px 18px 0px #00000003,
    0px 69px 19px 0px #00000000
  `}
      borderRadius="21px"
      padding="10px"
    >
      {/* <Image src="/minquestion.png" w={'23px'} height={'32px'} mt={'10px'} mr={'10px'} /> */}
      <VStack w={"100%"} alignItems={"start"} gap={"15px"}>
        <VStack w={"100%"} alignItems={"start"} gap={"5px"}>
          <Text
            fontSize={"12px"}
            w="full"
            whiteSpace="normal"
            lineHeight={"`184%`"}
            textAlign={"justify"}
            fontWeight={'800'}
          >
            {data?.content?.slice(0, limit ? 150 : data?.content?.length)}
          </Text>

          <Text fontWeight={"300"} fontSize={"12px"} lineHeight={'163%'} fontFamily={'iransans'} align={'justify'}>
            {data?.highlight?.length > 200
              ? `${data?.highlight?.slice(0, 350)}...`
              : data?.highlight}
          </Text>
        </VStack>
        <Divider borderColor={"#00000017"} />
        <HStack w={"100%"} justifyContent={"space-between"}>
          <VStack w={"100%"} justifyContent={"start"} alignItems={'start'}>

               <Wrap spacing="4px" w={"100%"}>
              {data?.tags
                ?.slice(0, limit ? 5 : data?.tags?.length)
                ?.map((item, index) => (
                  <Badge
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      handleClickTags(item);
                    }}
                    _hover={{ bgColor: "#29cccc38", color: "#1a7c7c" }}
                    transition=".3s"
                    key={index}
                    color="#16A6A6"
                    bgColor="#29CCCC1A"
                    height="15px"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    fontSize="8px"
                    fontWeight="300"
                    borderRadius="5px"
                    fontStyle="light"
                    fontFamily={'iransans'}
                    px="8px"
                  >
                    {item?.name}
                  </Badge>
                ))}
            </Wrap>

            <HStack ml={"40px"}>
              {data?.source && (
                <HStack>
                  {/* <Avatar size={"sm"} /> */}
                  <Text
                    color={"#999999"}
                    w={"fit-content"}
                    whiteSpace={"nowrap"}
                    fontWeight={'300'}
                    fontSize={'9px'}
                  >
                    {data?.source}
                  </Text>
                </HStack>
              )}
            </HStack>

           
          </VStack>

          <HStack justifyContent={"end"} w={"fit-content"} gap={"15px"}>
            <HStack color={"#999999"}>
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M9.66981 5.59975C9.30078 7.44494 7.90951 9.18236 5.9573 9.57059C5.00518 9.7602 4.0175 9.64459 3.13491 9.24022C2.25231 8.83585 1.51979 8.16333 1.04165 7.31842C0.563504 6.47351 0.364113 5.49929 0.471866 4.53447C0.579618 3.56965 0.989021 2.66341 1.64178 1.94481C2.98065 0.470133 5.24137 0.0641925 7.08655 0.802267" stroke="#999999" stroke-width="0.885689" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M3.39648 4.86184L5.24167 6.70703L9.67012 1.90955" stroke="#999999" stroke-width="0.885689" stroke-linecap="round" stroke-linejoin="round"/>
</svg>


              <Text fontSize={"8px"} w={"max-content"} fontWeight={'300'} fontFamily={'iransans'}>
                {data?.like_count}
                {t("like")}
              </Text>
            </HStack>

            <HStack color={"#999999"}>
              <IoEyeOutline fontSize={"15px"} />
              <Text fontSize={"8px"} w={"max-content"} fontWeight={'300'} fontFamily={'iransans'}>
                {data?.view_count} {t("view")}
              </Text>
            </HStack>
            <HStack color={"#999999"}>
             <svg width="10" height="9" viewBox="0 0 10 9" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M0.590459 3.1295C0.590459 2.62879 0.590459 2.27038 0.614078 1.98991C0.636515 1.71298 0.679028 1.53762 0.751064 1.3965L0.225555 1.12843C0.103921 1.36638 0.0507794 1.62855 0.0247992 1.94208C-1.07782e-07 2.25207 0 2.63882 0 3.1295H0.590459ZM0.590459 3.83805V3.1295H0L0 3.83805H0.590459ZM0 3.83805L0 6.79034H0.590459V3.83805H0ZM0 6.79034L0 7.92048H0.590459V6.79034H0ZM0 7.92048C0 8.42001 0.60404 8.67037 0.957725 8.31668L0.54027 7.89923C0.545351 7.89583 0.550928 7.89324 0.556803 7.89155L0.572155 7.89273C0.577057 7.89552 0.581221 7.89944 0.584302 7.90417C0.587383 7.90889 0.589292 7.91428 0.589869 7.91989L0 7.92048ZM0.957725 8.31668L2.10263 7.17178L1.68517 6.75433L0.53968 7.89982L0.957725 8.31668ZM6.31792 6.49511H2.31106V7.08557H6.31792V6.49511ZM8.05091 6.33451C7.9098 6.40655 7.73443 6.44906 7.4575 6.47209C7.17644 6.49511 6.81863 6.49511 6.31792 6.49511V7.08557C6.80918 7.08557 7.19534 7.08557 7.50533 7.06018C7.81886 7.03479 8.08103 6.98165 8.31898 6.86061L8.05091 6.33451ZM8.6957 5.68914C8.5542 5.96673 8.3285 6.19302 8.05091 6.33451L8.31898 6.86061C8.70798 6.66245 9.02423 6.3462 9.22239 5.95721L8.6957 5.68914ZM8.85689 3.95614C8.85689 4.45685 8.85689 4.81526 8.83327 5.09573C8.81084 5.37265 8.76832 5.54802 8.6957 5.68914L9.22239 5.95721C9.34343 5.71925 9.39657 5.45709 9.42196 5.14355C9.44735 4.83356 9.44735 4.44681 9.44735 3.95614H8.85689ZM8.85689 3.1295V3.95614H9.44735V3.1295H8.85689ZM8.6957 1.3965C8.76773 1.53762 8.81084 1.71298 8.83386 1.98991C8.85689 2.27038 8.85689 2.62879 8.85689 3.1295H9.44735C9.44735 2.63823 9.44735 2.25207 9.42196 1.94208C9.39657 1.62855 9.34343 1.36638 9.22239 1.12843L8.6957 1.3965ZM8.05091 0.751125C8.32859 0.892774 8.5543 1.11869 8.6957 1.3965L9.22239 1.12843C9.02423 0.739434 8.70798 0.423183 8.31898 0.225026L8.05091 0.751125ZM6.31792 0.59052C6.81863 0.59052 7.17644 0.59052 7.4575 0.614139C7.73443 0.636576 7.9098 0.679089 8.05091 0.751125L8.31898 0.225026C8.08103 0.103391 7.81886 0.0508404 7.50533 0.0248602C7.19534 6.09274e-05 6.80859 6.10352e-05 6.31792 6.10352e-05V0.59052ZM3.12944 0.59052H6.31792V6.10352e-05H3.12944V0.59052ZM1.39644 0.751125C1.53756 0.67968 1.71292 0.636576 1.98985 0.613548C2.27032 0.59052 2.62873 0.59052 3.12944 0.59052V6.10352e-05C2.63817 6.10352e-05 2.25201 6.11649e-05 1.94202 0.0254509C1.62849 0.0508407 1.36632 0.103982 1.12837 0.225026L1.39644 0.751125ZM0.751064 1.3965C0.892612 1.1186 1.11854 0.892673 1.39644 0.751125L1.12837 0.225026C0.739463 0.423029 0.423812 0.739654 0.225555 1.12843L0.751064 1.3965ZM2.10263 7.17178C2.15796 7.11659 2.23291 7.08559 2.31106 7.08557V6.49511C2.07624 6.49532 1.85111 6.58877 1.68517 6.75492L2.10263 7.17178Z" fill="#999999"/>
<path d="M2.6582 2.65717H6.79142M2.6582 4.42854H5.6105" stroke="#999999" stroke-width="0.590459" stroke-linecap="round" stroke-linejoin="round"/>
</svg>

              <Text fontSize={"8px"} w={"max-content"} fontWeight={'300'} fontFamily={'iransans'}>
                {data?.answer_count} {t("answer")}
              </Text>
            </HStack>
          </HStack>

          {/* <HStack w={"100%"} justifyContent={"end"}>
            <Text w={"150px"} color={"gray.400"}>
              {moment(data?.created_at).format("hh:mm:ss jYYYY/jMM/jDD")}
            </Text>
          </HStack> */}
        </HStack>
      </VStack>
    </HStack>
  );
};

export default QuestionCard;
