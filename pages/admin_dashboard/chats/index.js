import {
  Badge,
  Box,
  Center,
  Grid,
  GridItem,
  HStack,
  Icon,
  IconButton,
  Link,
  Spinner,
  Text,
  VStack,
  useBreakpointValue,
} from "@chakra-ui/react";
import { useTranslation } from "react-i18next";
import { FaRegComments, FaRobot } from "react-icons/fa";
import { IoArrowBack, IoArrowForward, IoPersonOutline } from "react-icons/io5";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";
import axios from "axios";
import { useEffect, useMemo, useRef, useState } from "react";
import useSWR from "swr";
import { adminUrl } from "@/components/lib/api";
import RightSidebar from "../rightSidebar";
import MobileAdminHeader from "@/components/admin_dashboard/dashboardMobileHeader";

const urlFetcher = (url) => {
  return axios.get(adminUrl + url);
};

const markdownComponents = {
  h1: (props) => (
    <Text
      as="h1"
      fontSize="20px"
      fontWeight="800"
      mt="16px"
      mb="8px"
      {...props}
    />
  ),
  h2: (props) => (
    <Text
      as="h2"
      fontSize="18px"
      fontWeight="800"
      mt="16px"
      mb="8px"
      {...props}
    />
  ),
  h3: (props) => (
    <Text
      as="h3"
      fontSize="16px"
      fontWeight="700"
      mt="12px"
      mb="6px"
      {...props}
    />
  ),
  p: (props) => (
    <Text
      fontSize="14px"
      fontWeight="400"
      lineHeight="190%"
      my="6px"
      {...props}
    />
  ),
  strong: (props) => <strong {...props} />,
  a: ({ href, children }) => (
    <Link
      href={href}
      isExternal
      color="#3646B3"
      fontWeight="600"
      fontSize="13px"
      wordBreak="break-all"
    >
      {children}
    </Link>
  ),
  ul: (props) => (
    <Box
      as="ul"
      listStyleType="disc"
      listStylePosition="inside"
      ps="12px"
      my="6px"
      {...props}
    />
  ),
  ol: (props) => (
    <Box
      as="ol"
      listStyleType="decimal"
      listStylePosition="inside"
      ps="12px"
      my="6px"
      {...props}
    />
  ),
  li: (props) => (
    <Box
      as="li"
      fontSize="14px"
      lineHeight="190%"
      my="3px"
      overflowWrap="anywhere"
      {...props}
    />
  ),
  blockquote: (props) => (
    <Box
      as="blockquote"
      border="1px solid #D4D9F5"
      borderRight="3px solid #3646B3"
      pr="12px"
      my="10px"
      py="8px"
      px="12px"
      bgColor="#3646B30A"
      borderRadius="10px"
      {...props}
    />
  ),
  hr: (props) => (
    <Box
      as="hr"
      border="none"
      borderTop="1px solid #E5E5E5"
      my="12px"
      {...props}
    />
  ),
  code: (props) => (
    <code
      {...props}
      bgColor="#F0F1F7"
      borderRadius="4px"
      px="4px"
      fontSize="13px"
    />
  ),
  table: (props) => (
    <Box
      as="div"
      overflowX="auto"
      my="12px"
      borderRadius="12px"
      border="1px solid #D4D9F5"
      sx={{
        "& table": {
          width: "100%",
          borderCollapse: "collapse",
          textAlign: "right",
          fontSize: "13px",
          "& th": {
            padding: "8px 12px",
            fontWeight: "700",
            color: "#3646B3",
            background: "#E9ECFF",
            borderBottom: "1px solid #D4D9F5",
            borderLeft: "1px solid #D4D9F5",
          },
          "& td": {
            padding: "8px 12px",
            borderBottom: "1px solid #D4D9F5",
            borderLeft: "1px solid #D4D9F5",
            verticalAlign: "top",
            color: "#333333",
          },
          "& th:last-child, & td:last-child": {
            borderLeft: "none",
          },
        },
      }}
    >
      <table>{props.children}</table>
    </Box>
  ),
};

const getUserName = (user, t) =>
  [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
  user?.email ||
  user?.username ||
  t("user");

const Index = () => {
  const { t } = useTranslation();
  const isMobile = useBreakpointValue({ base: true, md: false }) ?? true;

  const [selected, setSelected] = useState(null);
  const messagesRef = useRef(null);

  const { data: dataSessions, isLoading: isLoadingSessions } = useSWR(
    "/api/admin/chat/session",
    urlFetcher,
  );

  const { data: dataChat, isLoading: isLoadingChat } = useSWR(
    selected ? `/api/admin/chat/${selected.id}` : null,
    urlFetcher,
  );

  const sessions = dataSessions?.data?.data?.chat_sessions || [];

  const chats = useMemo(
    () =>
      (dataChat?.data?.data?.chats || [])
        .slice()
        .sort((a, b) => (a.level ?? a.id) - (b.level ?? b.id)),
    [dataChat],
  );

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [chats, selected]);

  return (
    <Box
      w="100%"
      m={{ base: "0", md: "17px" }}
      h={isMobile ? "100%" : "calc(100vh - 34px)"}
      // overflow="hidden"
      display={{ base: "flex", md: "block" }}
      flexDirection="column"
    >
      <MobileAdminHeader />
      <Grid
        templateColumns={{ base: "1fr", md: "repeat(6, 1fr)" }}
        templateRows={{ base: "1fr", md: "auto" }}
        w="100%"
        gap="5px"
        flex={{ base: "1", md: "unset" }}
        minH={{ base: "0", md: "unset" }}
      >
        <GridItem
          colSpan={1}
          display={{ base: "none", lg: "flex" }}
          position="sticky"
          top="20px"
          alignSelf="start"
        >
          <RightSidebar />
        </GridItem>

        <GridItem
          colSpan={5}
          as={Grid}
          templateColumns={{ base: "1fr", md: "320px 1fr" }}
          gap="15px"
          pl={{ base: "10px", md: "50px" }}
          pr={{ base: "10px", md: "0" }}
          mr={{ base: "0", md: "8px" }}
          py="10px"
          h={{ base: "100%", md: "calc(100vh - 30px)" }}
          overflow="hidden"
          alignSelf="start"
        >
          <Box
            as={VStack}
            display={{ base: selected ? "none" : "flex", md: "flex" }}
            alignItems="start"
            bg="#F3F3F3"
            borderRadius="20px"
            p="18px"
            h="100%"
            overflow="hidden"
            gap="12px"
          >
            <HStack w="100%" gap="8px">
              <Icon as={FaRegComments} color="#3646B3" fontSize="20px" />
              <Text
                fontFamily="iransans"
                fontWeight="800"
                fontSize="16px"
                color="#1E1B39"
              >
                {t("chat_history")}
              </Text>
              <Badge
                borderRadius="full"
                px="8px"
                bg="#3646B31A"
                color="#3646B3"
                fontWeight="700"
                fontSize="12px"
              >
                {sessions.length}
              </Badge>
            </HStack>

            <VStack
              w="100%"
              flex="1"
              alignItems="start"
              gap="10px"
              overflowY="auto"
              pb="8px"
              spacing={0}
            >
              {isLoadingSessions ? (
                <Center w="100%" py="40px">
                  <Spinner color="#3646B3" />
                </Center>
              ) : sessions.length === 0 ? (
                <Center w="100%" py="40px">
                  <Text fontFamily="iransans" color="#00000073" fontSize="14px">
                    {t("admin_chats_empty")}
                  </Text>
                </Center>
              ) : (
                sessions.map((item) => {
                  const isActive = selected?.id === item.id;
                  return (
                    <Box
                      key={item.id}
                      w="100%"
                      cursor="pointer"
                      bgColor={isActive ? "#D2D7FF" : "white"}
                      borderRadius="14px"
                      p="14px"
                      onClick={() => setSelected(item)}
                    >
                      <HStack w="100%" justifyContent="space-between" gap="8px">
                        <Text
                          fontWeight="800"
                          fontSize="14px"
                          fontFamily="iransans"
                          color="#1E1B39"
                          noOfLines={2}
                          flex="1"
                        >
                          {item.title || "-"}
                        </Text>
                        {item.is_share && (
                          <Icon
                            as={FaRegComments}
                            color="#3646B3"
                            fontSize="14px"
                            flexShrink={0}
                          />
                        )}
                      </HStack>
                      <HStack
                        mt="6px"
                        gap="6px"
                        color="#00000080"
                        fontSize="12px"
                        fontFamily="iransans"
                      >
                        <Icon as={IoPersonOutline} fontSize="13px" />
                        <Text noOfLines={1}>{getUserName(item.user, t)}</Text>
                      </HStack>
                    </Box>
                  );
                })
              )}
            </VStack>
          </Box>

          <Box
            as={VStack}
            display={{ base: selected ? "flex" : "none", md: "flex" }}
            bg="#F3F3F3"
            borderRadius="20px"
            p={{ base: "15px 5px", md: "18px" }}
            h="100%"
            overflow="hidden"
            gap="12px"
          >
            <HStack w="100%" justifyContent="space-between">
              <HStack gap="8px">
                <IconButton
                  display={{ base: selected ? "flex" : "none", md: "none" }}
                  aria-label="back"
                  icon={<IoArrowForward />}
                  variant="ghost"
                  color="#3646B3"
                  onClick={() => setSelected(null)}
                  fontSize={"22px"}
                />
                <VStack alignItems="start" spacing="2px">
                  <Text
                    fontWeight="800"
                    fontSize="15px"
                    fontFamily="iransans"
                    color="#1E1B39"
                    noOfLines={1}
                    maxW="100%"
                  >
                    {selected?.title || t("admin_chats_select_session")}
                  </Text>
                  {selected && (
                    <HStack
                      gap="4px"
                      fontSize="12px"
                      color="#00000080"
                      fontFamily="iransans"
                    >
                      <Icon as={IoPersonOutline} fontSize="12px" />
                      <Text noOfLines={1}>{getUserName(selected.user, t)}</Text>
                    </HStack>
                  )}
                </VStack>
              </HStack>
              {selected?.is_share && (
                <Badge
                  bg="#3646B31A"
                  color="#3646B3"
                  fontWeight="700"
                  fontSize="12px"
                  px="10px"
                  borderRadius="10px"
                >
                  {t("admin_chats_shared")}
                </Badge>
              )}
            </HStack>

            <VStack
              ref={messagesRef}
              w="100%"
              flex="1"
              overflowY="auto"
              alignItems="stretch"
              spacing={0}
              gap="12px"
              pb="8px"
            >
              {!selected ? (
                <Center w="100%" flex="1">
                  <VStack spacing="10px">
                    <Icon as={FaRegComments} color="#3646B3" fontSize="40px" />
                    <Text
                      fontFamily="iransans"
                      color="#00000073"
                      fontSize="14px"
                    >
                      {t("admin_chats_select_session")}
                    </Text>
                  </VStack>
                </Center>
              ) : isLoadingChat ? (
                <Center w="100%" flex="1">
                  <Spinner color="#3646B3" />
                </Center>
              ) : (
                chats.map((chat) =>
                  chat.role === 2 ? (
                    <Box
                      key={chat.id}
                      maxW="75%"
                      alignSelf="start"
                      bgColor="#3646B3"
                      color="white"
                      borderRadius="16px"
                      borderBottomStartRadius="4px"
                      p="12px 16px"
                    >
                      <Text
                        fontFamily="iransans"
                        fontSize="14px"
                        lineHeight="180%"
                        whiteSpace="pre-wrap"
                        overflowWrap="anywhere"
                      >
                        {chat.content}
                      </Text>
                    </Box>
                  ) : (
                    <Box
                      key={chat.id}
                      maxW="92%"
                      alignSelf="end"
                      bg="white"
                      borderRadius="16px"
                      borderBottomEndRadius="4px"
                      p="14px 16px"
                      border="1px solid #E5E7F5"
                    >
                      <HStack mb="8px" gap="6px">
                        <Icon as={FaRobot} color="#3646B3" fontSize="16px" />
                        <Text
                          fontSize="12px"
                          fontWeight="700"
                          color="#3646B3"
                          fontFamily="iransans"
                        >
                          ParsaQA
                        </Text>
                      </HStack>
                      <Box fontFamily="iransans">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm, remarkBreaks]}
                          components={markdownComponents}
                        >
                          {chat.content || ""}
                        </ReactMarkdown>
                      </Box>
                    </Box>
                  ),
                )
              )}
            </VStack>
          </Box>
        </GridItem>
      </Grid>
    </Box>
  );
};

export default Index;
