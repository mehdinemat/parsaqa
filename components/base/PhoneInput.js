// components/PhoneInput.tsx
import { Box, Flex, HStack, Input, Text, Select } from "@chakra-ui/react";
import { t } from "i18next";
import { locale } from "moment";
import { useState } from "react";

// const countries = [
//   {
//     code: "US",
//     dialCode: "+1",
//     label: "United States",
//     // icon: "/public/iran-flag.png",
//   },
//   { code: "GB", dialCode: "+44", label: "United Kingdom" },
//   { code: "FR", dialCode: "+33", label: "France" },
//   {
//     code: "IR",
//     dialCode: "+98",
//      label: "Iran"
//   },
// ];

const DIAL_CODE = "+98";

export default function PhoneInput({ fullNumber, setFullNumber }) {
  // const [country, setCountry] = useState(countries[0]);
  const [number, setNumber] = useState("");

  // const handleCountryChange = (e) => {
  //   const selected = countries.find((c) => c.code === e.target.value);
  //   if (selected) {
  //     setCountry(selected);
  //     setFullNumber(selected.dialCode + number);
  //   }
  // };

  // const handleNumberChange = (e) => {
  //   const rawNumber = e.target.value;
  //   setNumber(rawNumber);
  //   const dialCode = country?.dialCode || "+98";
  //   setFullNumber(dialCode + rawNumber);
  // };

  const handleNumberChange = (e) => {
    const rawNumber = e.target.value;
    setNumber(rawNumber);
    setFullNumber(DIAL_CODE + rawNumber);
  };

  return (
    <HStack spacing={2} w={"100%"} height={"46px"}>
      <Input
        border={"1px"}
        borderColor={"#B7B7B7"}
        bg={"#F7F7F7"}
        borderRadius={"10px"}
        width={"100%"}
        dir="ltr"
        h={"40px"}
        value={number}
        onChange={handleNumberChange}
        _placeholder={{ textAlign: "right", color: "#000000", opacity: 0.3 }}
        placeholder={t("phone_number")}
        sx={{
          "::placeholder": {
            textAlign: "right", // this line is also needed to target the placeholder itself
          },
        }}
      />
      {/* <InputRightElement width="8rem" pl={2} top={"5px"}> */}
      {/* </InputRightElement> */}
      {/* <Box
        border={"1px"}
        borderColor={"#B7B7B7"}
        borderRadius={"10px"}
        w={"30%"}
        value={country?.code}
        onChange={handleCountryChange}
        fontSize="sm"
        bg="#F7F7F7"
        h={"40px"}
        pl={0}
        // _hover={{ border: "none" }}
        // _focusVisible={{ border: "none" }}
        onMouseDown={(e) => e.preventDefault()}
        sx={{
          "& + div": {
            display: "none",
          },
        }}
        display={"flex"}
        justifyContent={"center"}
        alignItems={"center"}
      >
        {countries.map((c) => (
          <option key={c.code} value={c.code}>
            {c.label} ({c.dialCode})
          </option>
        ))}
      </Box> */}
      {/* نمایش dial code به صورت وسط‌چین */}
      <Flex
        border={"1px"}
        borderColor={"#B7B7B7"}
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
          dir={locale === "en" ? "rtl" : "ltr"}
        >
          {DIAL_CODE}
        </Text>
      </Flex>
    </HStack>
  );
}
