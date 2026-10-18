import { Box, Center, Input, Spinner, Text } from "@chakra-ui/react";
import { useTranslation } from "react-i18next";

const ChipPicker = ({
  open,
  onClose,
  onSearch,
  inputValue,
  options,
  loading,
  noOptionsText,
  renderItem,
  onPick,
  anchorSide = "right",
}) => {
  const { t } = useTranslation();

  if (!open) return null;

  return (
    <>
      <Box position={"fixed"} inset={0} zIndex={30} onClick={onClose} />
      <Box
        position={"absolute"}
        bottom="calc(100% + 6px)"
        right={anchorSide === "right" ? "0px" : "auto"}
        left={anchorSide === "left" ? "0px" : "auto"}
        w="260px"
        maxW="80vw"
        bgColor="white"
        borderRadius="10px"
        boxShadow="0px 4px 16px 0px #0000001A, 0px 12px 24px 0px #0000000D"
        zIndex={40}
        overflow={"hidden"}
      >
        <Box p="8px" borderBottom="1px" borderColor="gray.100">
          <Input
            autoFocus
            size="sm"
            h="32px"
            borderRadius="8px"
            border="1px"
            borderColor="#EBEDF8"
            bgColor="#F7F7F7"
            fontSize="12px"
            fontFamily="iransans"
            placeholder={t("search")}
            value={inputValue}
            onChange={(e) => onSearch(e.target.value)}
            onClick={(e) => e.stopPropagation()}
          />
        </Box>
        <Box maxH="200px" overflowY="auto" className="thin-scrollbar">
          {loading ? (
            <Center py="15px">
              <Spinner size="sm" color="#3646B3" />
            </Center>
          ) : options?.length ? (
            options.map((opt) => (
              <Box
                key={opt?.id ?? opt?.label}
                px="12px"
                py="8px"
                cursor="pointer"
                _hover={{ bgColor: "#EBEDF8" }}
                onClick={() => onPick(opt)}
              >
                {renderItem ? (
                  renderItem(opt)
                ) : (
                  <Text fontSize="13px">{opt?.label}</Text>
                )}
              </Box>
            ))
          ) : (
            <Center py="15px">
              <Text fontSize="12px" color="gray.400" fontFamily="iransans">
                {noOptionsText || t("no_data")}
              </Text>
            </Center>
          )}
        </Box>
      </Box>
    </>
  );
};

export default ChipPicker;
