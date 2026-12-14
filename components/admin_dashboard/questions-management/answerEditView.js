import {
  Box,
  HStack,
  Text,
  Textarea,
  VStack,
  useDisclosure,
} from "@chakra-ui/react";
import {
  getReferences,
  pickAdminText,
  pickLocalizedField,
} from "@/components/lib/localize";
import { useTranslation } from "react-i18next";
import moment from "moment-jalaali";
import { useMemo, useState } from "react";
import useSWR from "swr";
import { fetcher } from "@/components/lib/api";
import ActionButtons from "./actionButtons";
import ChipPicker from "./chipPicker";
import ConfirmDeleteModal from "./confirmDeleteModal";
import ReferenceChip from "./referenceChip";
import TagChip from "./tagChip";
import UserBox from "./userBox";
import { AddBox, BackIcon } from "./shared";
import { CommentTabIcon } from "./tabIcons";

const DETAIL_SHADOW = `
  0px 1px 2px 0px #0000000D,
  0px 3px 3px 0px #0000000A,
  0px 6px 4px 0px #00000008,
  0px 11px 4px 0px #00000003,
  0px 17px 5px 0px #00000000
`;

const AnswerEditView = ({
  answer,
  locale,
  onBack,
  onAddReference,
  onRemoveReference,
  onDeleteAnswer,
  isDeleting,
  onApproveAnswer,
  isApproving,
  isSaving,
}) => {
  const { t } = useTranslation();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const [content, setContent] = useState(() => pickAdminText(answer, locale));
  const [tags, setTags] = useState(() => answer?.tags || []);
  const [references, setReferences] = useState(() => getReferences(answer));
  const [tagPickerOpen, setTagPickerOpen] = useState(false);
  const [tagQuery, setTagQuery] = useState("");
  const [refPickerOpen, setRefPickerOpen] = useState(false);
  const [refQuery, setRefQuery] = useState("");

  const initialContent = useMemo(
    () => pickAdminText(answer, locale),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const initialTagIds = useMemo(
    () => (answer?.tags || []).map((tag) => tag?.id),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const isDirty =
    content !== initialContent ||
    tags.map((tag) => tag?.id).join(",") !== initialTagIds.join(",");

  const tagPickerKey = tagPickerOpen
    ? `user/category/tag?name__icontains=${encodeURIComponent(tagQuery)}`
    : null;
  const { data: tagData, isLoading: tagLoading } = useSWR(
    tagPickerKey,
    fetcher,
  );
  const tagOptions = useMemo(() => {
    const d = tagData?.data ?? tagData;
    const list = Array.isArray(d?.result)
      ? d.result
      : Array.isArray(d?.tags)
        ? d.tags
        : Array.isArray(d?.results)
          ? d.results
          : Array.isArray(d)
            ? d
            : [];
    return list.map((item) => ({
      id: item?.id,
      label:
        pickLocalizedField(item, "name", locale) ||
        item?.name ||
        String(item?.id ?? ""),
    }));
  }, [tagData, locale]);

  const { data: sourceData, isLoading: sourceLoading } = useSWR(
    refPickerOpen ? `user/source?size=10` : null,
    fetcher,
  );
  const sourceOptions = useMemo(() => {
    const d = sourceData?.data ?? sourceData;
    const list = Array.isArray(d?.result)
      ? d.result
      : Array.isArray(d?.sources)
        ? d.sources
        : Array.isArray(d?.results)
          ? d.results
          : Array.isArray(d)
            ? d
            : [];
    const q = refQuery.trim().toLowerCase();
    return list
      .filter(
        (item) =>
          !q ||
          pickLocalizedField(item, "source_name", locale)
            .toLowerCase()
            .includes(q),
      )
      .map((item) => ({
        id: item?.id,
        label:
          pickLocalizedField(item, "source_name", locale) ||
          item?.source_name ||
          String(item?.id ?? ""),
      }));
  }, [sourceData, refQuery, locale]);

  const addTag = (opt) =>
    setTags((prev) => {
      const idx = prev.findIndex((tag) => tag?.id === opt.id);
      if (idx === -1) return [...prev, { id: opt.id, name: opt.label }];
      const existing = prev[idx];
      const hasLabel =
        pickLocalizedField(existing, "name", locale) || existing?.name;
      if (hasLabel) return prev;
      const next = [...prev];
      next[idx] = { ...existing, name: opt.label };
      return next;
    });

  const removeTag = (tag) =>
    setTags((prev) =>
      prev.filter((item) => (item?.id ?? item) !== (tag?.id ?? tag)),
    );

  const handleBack = () => {
    onBack?.(isDirty ? { content, tagIds: tags.map((tag) => tag?.id) } : null);
  };

  const textareaRows = Math.max(8, Math.ceil(content.length / 50));

  return (
    <VStack
      as={Box}
      w="100%"
      maxW="789px"
      h={{ base: "auto", xl: "100%" }}
      minH={{ xl: "100%" }}
      bgColor="white"
      borderRadius="20px"
      p="23.63px"
      pb="90px"
      gap="20px"
      position="relative"
      alignItems="stretch"
      overflow="hidden"
      boxShadow={DETAIL_SHADOW}
    >
      <Box
        w="100%"
        maxW="742px"
        mx="auto"
        bgColor="#FAFAFA"
        borderRadius="10px"
        py="10px"
        px="10px"
        display="flex"
        flexDirection="column"
        gap="23px"
        flex="1"
        minH="0"
      >
        <HStack
          w="100%"
          alignItems="center"
          justifyContent="space-between"
          gap="10px"
          flexShrink={0}
        >
          <HStack gap="10px" alignItems="center">
            <Box
              as="button"
              type="button"
              display="flex"
              alignItems="center"
              cursor="pointer"
              onClick={handleBack}
            >
              <BackIcon />
            </Box>
            <Text
              fontWeight="700"
              fontSize={{ base: "18px", lg: "25px" }}
              color="#3646B3"
              fontFamily="iransans"
              noOfLines={1}
            >
              {t("answer_label")}
            </Text>
            <UserBox user={answer?.user} variant="large" />
          </HStack>
          <HStack gap="5px" alignItems="center" color="#3646B3">
            <CommentTabIcon />
            <Text fontSize="13px" fontWeight="500" fontFamily="iransans">
              {answer?.comment_count ?? 0}
            </Text>
            <Text fontSize="13px" fontWeight="500" fontFamily="iransans">
              {t("comments")}
            </Text>
          </HStack>
          {/* <TabPill
          icon={
            <CommentTabIcon />
          }
          count={commentCount}
          label={t("comments")}
        /> */}
        </HStack>

        <Box
          w="100%"
          maxW="718px"
          flex="4"
          minH={{ base: "142px", xl: "0" }}
          border="1px solid #3646B3"
          borderRadius="10px"
          p="15px"
          overflowY="auto"
          className="thin-scrollbar"
        >
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={textareaRows}
            minW="100%"
            borderWidth="0"
            p="0"
            bg="transparent"
            fontSize="16px"
            fontWeight="400"
            lineHeight="180%"
            fontFamily="iransans"
            resize="none"
            sx={{ boxShadow: "none" }}
            _focus={{ boxShadow: "none" }}
          />
        </Box>

        <Box
          position="relative"
          w="100%"
          maxW="718px"
          flex="1"
          minH={{ base: "142px", xl: "0" }}
          border="1px solid #3646B3"
          borderRadius="10px"
          p="12px"
          overflow={tagPickerOpen || refPickerOpen ? "visible" : "auto"}
          className="thin-scrollbar"
          display={"flex"}
          flexDir={"column"}
          justifyContent={"space-between"}
        >
          <HStack w="100%" gap="8px" flexWrap="wrap" alignContent="start">
            {tags.map((tag) => (
              <TagChip
                key={tag?.id ?? tag?.name}
                label={pickLocalizedField(tag, "name", locale) || tag?.name}
                onRemove={() => removeTag(tag)}
              />
            ))}
            <Box position="relative">
              <ChipPicker
                open={tagPickerOpen}
                onClose={() => setTagPickerOpen(false)}
                onSearch={setTagQuery}
                inputValue={tagQuery}
                options={tagOptions}
                loading={tagLoading}
                onPick={(opt) => {
                  addTag(opt);
                  setTagPickerOpen(false);
                  setTagQuery("");
                }}
              />
              <AddBox
                bgColor="#29CCCC2B"
                color="#16A6A6"
                onClick={() => {
                  setTagQuery("");
                  setTagPickerOpen(true);
                }}
              />
            </Box>
          </HStack>

          <HStack w="100%" gap="8px" flexWrap="wrap" alignContent="start">
            {references.map((ref) => (
              <ReferenceChip
                key={ref?.id ?? ref?.source_name}
                label={
                  pickLocalizedField(ref, "source_name", locale) ||
                  ref?.source_name
                }
                onRemove={onRemoveReference}
              />
            ))}
            <Box position="relative">
              <ChipPicker
                open={refPickerOpen}
                onClose={() => setRefPickerOpen(false)}
                onSearch={setRefQuery}
                inputValue={refQuery}
                options={sourceOptions}
                loading={sourceLoading}
                onPick={(opt) => {
                  if (!references.some((r) => r?.id === opt.id)) {
                    setReferences((prev) => [
                      ...prev,
                      { id: opt.id, source_name: opt.label },
                    ]);
                  }
                  onAddReference?.(opt.id);
                  setRefPickerOpen(false);
                  setRefQuery("");
                }}
              />
              <AddBox
                bgColor="#EBEDF8"
                color="#3646B3"
                onClick={() => {
                  setRefQuery("");
                  setRefPickerOpen(true);
                }}
              />
            </Box>
          </HStack>

          <Text
            w="100%"
            textAlign="start"
            fontSize="13px"
            fontWeight="400"
            fontFamily="iransans"
            color="#3646B3"
          >
            {moment(answer?.created_at).format("jYYYY/jMM/jDD")}
          </Text>
        </Box>

        {/* <Box
        position="relative"
        w="100%"
        maxW="718px"
        h="142px"
        border="1px solid #3646B3"
        borderRadius="10px"
        p="12px"
        overflow={refPickerOpen ? "visible" : "auto"}
        className="thin-scrollbar"
      ></Box> */}
      </Box>

      <Box
        position="absolute"
        bottom="15px"
        left="23px"
        right="23px"
        zIndex={10}
      >
        <ActionButtons
          onDelete={onOpen}
          onEdit={handleBack}
          onApprove={onApproveAnswer}
          isDeleting={isDeleting}
          isEditing={isSaving}
          isApproving={isApproving}
        />
      </Box>

      <ConfirmDeleteModal
        isOpen={isOpen}
        onClose={onClose}
        isLoading={isDeleting}
        onConfirm={async () => {
          onClose();
          await onDeleteAnswer?.();
        }}
      />
    </VStack>
  );
};

export default AnswerEditView;
