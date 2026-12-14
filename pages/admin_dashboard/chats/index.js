import {
  Avatar,
  Badge,
  Button,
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
import useSWRInfinite from "swr/infinite";
import ChatUserSearch, { getChatUserName } from "@/components/admin_dashboard/chatUserSearch";
import { adminUrl } from "@/components/lib/api";
import RightSidebar from "../rightSidebar";
import MobileAdminHeader from "@/components/admin_dashboard/dashboardMobileHeader";

const PAGE_SIZE = 10;
const paginationOptions = { revalidateOnFocus: false, revalidateFirstPage: false, shouldRetryOnError: false };

async function fetchPage(url) {
  const { data } = await axios.get(new URL(url, adminUrl).href);
  if (!(data.status ?? data.success) || !data.data) throw new Error("Admin chat request failed");
  return data.data;
}

function pageKey(path, index, previous, itemsKey, filters = {}) {
  if (previous && (!previous[itemsKey].length || index * PAGE_SIZE >= previous.total_count)) return null;
  return `${path}?${new URLSearchParams({ page: index + 1, size: PAGE_SIZE, ...filters })}`;
}

function uniqueItems(pages, key) {
  return [...new Map((pages || []).flatMap((page) => page[key]).map((item) => [item.id, item])).values()];
}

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

const Index = () => {
  const { t } = useTranslation();
  const isMobile = useBreakpointValue({ base: true, lg: false }) ?? true;
  const [selected, setSelected] = useState(null);
  const [user, setUser] = useState(null);
  const messagesRef = useRef(null);
  const archiveRef = useRef(null);
  const sentinelRef = useRef(null);
  const archiveOffset = useRef(0);

  const sessionsRequest = useSWRInfinite(
    (index, previous) => pageKey("api/admin/chat/session", index, previous, "chat_sessions",
      user ? { user_id: user.id } : {}),
    fetchPage,
    paginationOptions,
  );
  const { data: sessionPages, size, setSize, error: archiveError, isLoading: isLoadingSessions } = sessionsRequest;
  const sessions = useMemo(() => uniqueItems(sessionPages, "chat_sessions"), [sessionPages]);
  const groups = useMemo(() => {
    const byUser = new Map();
    for (const session of sessions) {
      const id = session.user?.id;
      if (!byUser.has(id)) byUser.set(id, { user: session.user, sessions: [] });
      byUser.get(id).sessions.push(session);
    }
    return [...byUser.values()];
  }, [sessions]);
  const lastPage = sessionPages?.at(-1);
  const hasMore = Boolean(lastPage?.chat_sessions.length && sessionPages.length * PAGE_SIZE < lastPage.total_count);
  const loadingMore = Boolean(sessionPages && sessionPages.length < size && !archiveError);

  useEffect(() => {
    const root = archiveRef.current;
    const target = sentinelRef.current;
    if (!root || !target || !hasMore || loadingMore || archiveError || (isMobile && selected)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setSize((count) => count + 1);
    }, { root, rootMargin: "0px 0px 160px" });
    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, archiveError, isMobile, selected, sessionPages, setSize]);

  const messagesRequest = useSWRInfinite(
    (index, previous) => selected ? pageKey(`api/admin/chat/${selected.id}`, index, previous, "chats") : null,
    fetchPage,
    paginationOptions,
  );
  const { data: messagePages, isLoading: isLoadingChat } = messagesRequest;
  const chats = useMemo(() => uniqueItems(messagePages, "chats")
    .sort((a, b) => (a.level ?? a.id) - (b.level ?? b.id)), [messagePages]);
  const firstMessagePage = messagePages?.[0];
  const lastMessagePage = messagePages?.at(-1);
  const hasMoreMessages = Boolean(lastMessagePage?.chats.length && messagePages.length * PAGE_SIZE < lastMessagePage.total_count);
  const selectedId = selected?.id;

  useEffect(() => {
    const panel = messagesRef.current;
    if (panel && firstMessagePage) panel.scrollTop = panel.scrollHeight;
  }, [selectedId, firstMessagePage]);

  useEffect(() => {
    if (!selected && archiveRef.current) archiveRef.current.scrollTop = archiveOffset.current;
  }, [selected, user]);

  function selectUser(candidate) {
    archiveOffset.current = 0;
    setUser(candidate);
    setSelected(null);
  }

  return (
    <Box
      w="100%"
      maxW="100%"
      mx={{ base: "0", lg: "24px" }}
      h={{ base: "100dvh", lg: "100vh" }}
      overflow="hidden"
      display={{ base: "flex", lg: "block" }}
      flexDirection="column"
    >
      <MobileAdminHeader />
      <Grid
        templateColumns={{ base: "minmax(0, 1fr)", lg: "repeat(6, 1fr)" }}
        templateRows="minmax(0, 1fr)"
        h={{ lg: "100%" }}
        w="100%"
        gap="5px"
        flex={{ base: "1", lg: "unset" }}
        minH={0}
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
          colSpan={{ base: 1, lg: 5 }}
          minW={0}
          minH={0}
          as={Grid}
          templateColumns={{ base: "minmax(0, 1fr)", lg: "minmax(230px, 320px) minmax(0, 1fr)" }}
          gap="15px"
          pl={{ base: "10px", lg: "50px" }}
          pr={{ base: "10px", lg: "0" }}
          mr={{ base: "0", lg: "8px" }}
          pt={{ base: "10px", lg: "20px" }}
          pb={{ base: "10px", lg: 0 }}
          templateRows="minmax(0, 1fr)"
          h={{ base: "100%", lg: "calc(100vh - 10px)" }}
          overflow="hidden"
          alignSelf="start"
        >
          <Box
            as={VStack}
            display={{ base: selected ? "none" : "flex", lg: "flex" }}
            alignItems="start"
            bg="#F3F3F3"
            borderRadius="20px"
            p={{ base: "12px", lg: "18px" }}
            fontFamily="iransans"
            minH={0}
            minW={0}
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
                {lastPage?.total_count ?? 0}
              </Badge>
            </HStack>

            <ChatUserSearch user={user} onSelect={selectUser} fetchPage={fetchPage} />
            <VStack ref={archiveRef} w="100%" flex="1" minH={0} alignItems="stretch"
              gap="12px" overflowY="auto" pb="8px" spacing={0}>
              {isLoadingSessions && <Center py="32px"><Spinner color="#3646B3" /></Center>}
              {!isLoadingSessions && !archiveError && !sessions.length && (
                <Center py="32px"><Text color="gray.600" fontSize="14px">{t("admin_chats_empty")}</Text></Center>
              )}
              {groups.map((group) => (
                <VStack key={group.user?.id ?? "unknown"} alignItems="stretch" gap="6px">
                  <HStack gap="8px" px="4px" pt="6px">
                    <Avatar size="xs" name={getChatUserName(group.user, t("user"))} />
                    <Text as="h3" minW={0} isTruncated color="#3646B3" fontSize="13px" fontWeight="800">
                      {getChatUserName(group.user, t("user"))}
                    </Text>
                  </HStack>
                  {group.sessions.map((session) => (
                    <Box as="button" type="button" key={session.id}
                      aria-pressed={selectedId === session.id} textAlign="start"
                      bg={selectedId === session.id ? "#D2D7FF" : "white"}
                      _hover={{ bg: "#EBEDF8" }} borderRadius="12px" px="12px" py="10px"
                      onClick={() => {
                        archiveOffset.current = archiveRef.current?.scrollTop ?? 0;
                        setSelected(session);
                      }}>
                      <HStack justifyContent="space-between" gap="8px">
                        <Text noOfLines={2} overflowWrap="anywhere" fontSize="14px" fontWeight="700">
                          {session.title || t("admin_chats_untitled")}
                        </Text>
                        {session.is_share && <Icon as={FaRegComments} color="#3646B3" flexShrink={0} title={t("admin_chats_shared")} />}
                      </HStack>
                    </Box>
                  ))}
                </VStack>
              ))}
              {archiveError && (
                <Button size="sm" variant="outline" onClick={() => sessionsRequest.mutate()}>
                  {t("error_fetching_data")} · {t("admin_chats_retry")}
                </Button>
              )}
              {loadingMore && <Center py="8px"><Spinner size="sm" color="#3646B3" /></Center>}
              {hasMore && <Box ref={sentinelRef} minH="1px" aria-hidden="true" />}
            </VStack>
          </Box>

          <Box
            as={VStack}
            display={{ base: selected ? "flex" : "none", lg: "flex" }}
            bg="#F3F3F3"
            borderRadius="20px"
            p={{ base: "12px", lg: "18px" }}
            minH={0}
            minW={0}
            h="100%"
            overflow="hidden"
            gap="12px"
          >
            <HStack w="100%" justifyContent="space-between">
              <HStack gap="8px">
                <IconButton
                  display={{ base: selected ? "flex" : "none", lg: "none" }}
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
                    {selected ? selected.title || t("admin_chats_untitled") : t("admin_chats_select_session")}
                  </Text>
                  {selected && (
                    <HStack
                      gap="4px"
                      fontSize="12px"
                      color="#00000080"
                      fontFamily="iransans"
                    >
                      <Icon as={IoPersonOutline} fontSize="12px" />
                      <Text noOfLines={1}>{getChatUserName(selected.user, t("user"))}</Text>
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
              minH={0}
              overflowWrap="anywhere"
              w="100%"
              flex="1"
              overflowY="auto"
              alignItems="stretch"
              spacing={0}
              gap="12px"
              pb="8px"
            >
              {selected && (hasMoreMessages || messagesRequest.error) && (
                <Button alignSelf="center" size="sm" variant="outline"
                  isLoading={messagesRequest.isValidating && messagesRequest.size > (messagePages?.length ?? 0)}
                  onClick={() => messagesRequest.error ? messagesRequest.mutate() : messagesRequest.setSize((count) => count + 1)}>
                  {t(messagesRequest.error ? "admin_chats_retry" : "admin_chats_more_messages")}
                </Button>
              )}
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
              ) : !chats.length ? (
                <Center flex="1"><Text color="gray.600">{t(messagesRequest.error ? "error_fetching_data" : "admin_chats_empty")}</Text></Center>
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
