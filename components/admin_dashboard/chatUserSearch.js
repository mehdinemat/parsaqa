import {
  Avatar, Box, HStack, Icon, IconButton, Input, InputGroup,
  InputRightElement, Spinner, Text,
} from "@chakra-ui/react";
import { useEffect, useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { CiSearch } from "react-icons/ci";
import { IoClose } from "react-icons/io5";
import useSWR from "swr";

const userFields = ["username__icontains", "first_name__icontains", "last_name__icontains"];

async function searchUsers([, term], fetchPage) {
  const pages = await Promise.all(userFields.map((field) => {
    const params = new URLSearchParams({ page: 1, size: 10, [field]: term });
    return fetchPage(`auth-pkg/v1/admin/client?${params}`);
  }));
  return [...new Map(pages.flatMap((page) => page.users).map((user) => [user.id, user])).values()];
}

export const getChatUserName = (user, fallback) =>
  [user?.first_name, user?.last_name].filter(Boolean).join(" ").trim() ||
  user?.username || user?.email || fallback;

export default function ChatUserSearch({ user, onSelect, fetchPage }) {
  const { t } = useTranslation();
  const id = useId();
  const [value, setValue] = useState("");
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const query = value.trim();

  useEffect(() => {
    const timer = setTimeout(() => setTerm(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const expanded = open && Boolean(query);
  const { data, error, isLoading } = useSWR(
    expanded && term === query ? ["admin-chat-user-search", term] : null,
    (key) => searchUsers(key, fetchPage),
    { revalidateOnFocus: false, shouldRetryOnError: false },
  );
  const users = term === query ? data || [] : [];

  function choose(candidate) {
    onSelect(candidate);
    setValue("");
    setActive(-1);
    setOpen(false);
  }

  return (
    <Box w="100%" position="relative" flexShrink={0}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <InputGroup>
        <Input
          role="combobox"
          aria-label={t("search_user")}
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={expanded ? id : undefined}
          aria-activedescendant={expanded && users[active] ? `${id}-${users[active].id}` : undefined}
          placeholder={t("search_user")}
          value={value || (user && !open ? getChatUserName(user, t("user")) : "")}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setValue(event.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
            if (!expanded || !users.length) return;
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              const step = event.key === "ArrowDown" ? 1 : -1;
              setActive((index) => index < 0 && step < 0 ? users.length - 1 : (index + step + users.length) % users.length);
            }
            if (event.key === "Enter" && users[active]) {
              event.preventDefault();
              choose(users[active]);
            }
          }}
          h="52px" pr="44px" bg="white" borderRadius="15px" border="none"
          boxShadow="1px 5px 13.6px #16192436, -3px -2.72px 6.7px #FFFFFF"
          fontFamily="iransans" fontSize="13px"
        />
        <InputRightElement h="52px" w="44px" pointerEvents={user ? "auto" : "none"}>
          {user ? (
            <IconButton aria-label={t("admin_chats_clear_filter")} icon={<IoClose />}
              variant="ghost" size="sm" onClick={() => choose(null)} />
          ) : <Icon as={CiSearch} boxSize="25px" />}
        </InputRightElement>
      </InputGroup>
      {expanded && (
        <Box position="absolute" top="calc(100% + 6px)" insetInline="0" zIndex="dropdown"
          bg="white" borderRadius="12px" boxShadow="lg" maxH="min(250px, 42dvh)" overflowY="auto">
          <Box px="12px" py="10px" role="status" hidden={term === query && !isLoading && !error && users.length > 0}>
            {term !== query || isLoading ? <Spinner size="sm" color="#3646B3" /> :
              t(error ? "error_fetching_data" : "no_data")}
          </Box>
          <Box id={id} role="listbox" aria-label={t("search_user")}>
            {users.map((candidate, index) => (
              <HStack key={candidate.id} id={`${id}-${candidate.id}`} role="option"
                aria-selected={index === active} cursor="pointer" px="12px" py="8px"
                bg={index === active ? "#EBEDF8" : undefined} _hover={{ bg: "#EBEDF8" }}
                onMouseDown={(event) => event.preventDefault()} onClick={() => choose(candidate)}>
                <Avatar size="xs" name={getChatUserName(candidate, t("user"))} />
                <Box minW={0} fontFamily="iransans">
                  <Text fontSize="13px" fontWeight="bold" isTruncated>{getChatUserName(candidate, t("user"))}</Text>
                  {candidate.username && <Text fontSize="11px" color="gray.600" isTruncated>{candidate.username}</Text>}
                </Box>
              </HStack>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
}
