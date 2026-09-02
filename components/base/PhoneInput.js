// components/PhoneInput.tsx
import { HStack, Input, Select } from "@chakra-ui/react";
import { t } from "i18next";
import { useState } from "react";

const countries = [
  {
    code: "US",
    dialCode: "+1",
    label: "United States",
    // icon: "/public/iran-flag.png",
  },
  { code: "GB", dialCode: "+44", label: "United Kingdom" },
  { code: "FR", dialCode: "+33", label: "France" },
  { code: "IR", dialCode: "+98", label: "Iran" },
];

export default function PhoneInput({ fullNumber, setFullNumber }) {
  const [country, setCountry] = useState(countries[3]);
  const [number, setNumber] = useState("");

  const handleCountryChange = (e) => {
    const selected = countries.find((c) => c.code === e.target.value);
    if (selected) setCountry(selected);
  };

  const handleNumberChange = (e) => {
    const rawNumber = e.target.value;
    setNumber(rawNumber);
    setFullNumber(country.dialCode + rawNumber);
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
      <Select
        border={"1px"}
        borderColor={"#B7B7B7"}
        borderRadius={"10px"}
        w={"150px"}
        value={country.code}
        onChange={handleCountryChange}
        fontSize="sm"
        bg="#F7F7F7"
        h={"40px"}
        pl={0}
        // _hover={{ border: "none" }}
        // _focusVisible={{ border: "none" }}
      >
        {countries.map((c) => (
          <option key={c.code} value={c.code}>
            {c.label} ({c.dialCode})
          </option>
        ))}
      </Select>
    </HStack>
  );
}
