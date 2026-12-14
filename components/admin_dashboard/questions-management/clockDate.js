import { Text, VStack } from "@chakra-ui/react";
import moment from "moment-jalaali";
import { useTranslation } from "react-i18next";

const ClockDate = () => {
  const { t } = useTranslation();

  return (
    <VStack
      w={{ base: "100%", lg: "auto" }}
      flexDirection={{ base: "row", lg: "column" }}
      justifyContent="space-between"
      alignItems={{ base: "center", lg: "start" }}
      px={{ base: "8px", lg: 0 }}
      mb={{ base: "12px", lg: 0 }}
      fontFamily="iransans"
    >
      <Text color={"#3646B3"}>
        {moment().format("h:mm")}{" "}
        {moment().format("A") === "AM" ? t("am_abbr") : t("pm_abbr")}
      </Text>
      <Text color={"#3646B3"}>{moment().format("jYYYY/jMM/jDD")}</Text>
    </VStack>
  );
};

export default ClockDate;
