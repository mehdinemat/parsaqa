// components/base/PhoneInput.js
import { Box, Flex, HStack, Input, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

const DIAL_CODE = "+98";

export default function PhoneInput({
  fullNumber,
  setFullNumber,
  onValidityChange,
}) {
  const { t } = useTranslation();
  const [number, setNumber] = useState("");

  const digits = number.replace(/\D/g, "");

  const getError = (value) => {
    if (!value) return null;
    if (value[0] === "0") return t("phone_error_leading_zero");
    if (value[0] !== "9") return t("phone_error_start_nine");
    if (value.length !== 10) return t("phone_error_length");
    return null;
  };

  const error = getError(digits);
  const isValid = digits.length === 10 && digits[0] === "9";

  useEffect(() => {
    onValidityChange?.(isValid);
  }, [isValid, onValidityChange]);

  const handleNumberChange = (e) => {
    const raw = e.target.value.replace(/\D/g, "");
    setNumber(raw);
    setFullNumber(DIAL_CODE + raw);
  };

  const errorBorder = error ? "#e4002b" : "#B7B7B7";

  return (
    <Box w={"100%"}>
      <HStack spacing={2} w={"100%"} height={"46px"}>
        <Input
          border={"1px"}
          borderColor={errorBorder}
          focusBorderColor={error ? "#e4002b" : undefined}
          aria-invalid={!!error}
          bg={"#F7F7F7"}
          borderRadius={"10px"}
          width={"100%"}
          dir="ltr"
          h={"40px"}
          value={number}
          onChange={handleNumberChange}
          inputMode="numeric"
          _placeholder={{ textAlign: "right", color: "#000000", opacity: 0.3 }}
          placeholder={t("phone_number")}
          sx={{
            "::placeholder": {
              textAlign: "right",
            },
          }}
        />
        <Flex
          border={"1px"}
          borderColor={errorBorder}
          borderRadius={"10px"}
          w={"20%"}
          bg="#F7F7F7"
          h={"40px"}
          alignItems="center"
          justifyContent="center"
        >
          <Text
            fontSize="sm"
            fontWeight="500"
            color="#333"
            textAlign="center"
            lineHeight="40px"
            dir="ltr"
          >
            {DIAL_CODE}
          </Text>
        </Flex>
      </HStack>
      {error && (
        <Text
          fontSize="10px"
          color="#e4002b"
          width="100%"
          textAlign="start"
          mt="4px"
        >
          {error}
        </Text>
      )}
    </Box>
  );
}
