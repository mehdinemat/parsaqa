import { Avatar, HStack, Text } from "@chakra-ui/react";

const SMALL_SHADOW = `
  0px 0.54px 1.08px 0px #0000000D,
  0px 1.62px 1.62px 0px #0000000A,
  0px 3.25px 2.16px 0px #00000008,
  0px 5.95px 2.16px 0px #00000003,
  0px 9.2px 2.7px 0px #00000000
`;

const LARGE_SHADOW = `
  0px 1px 2px 0px #0000000D,
  0px 3px 3px 0px #0000000A,
  0px 6px 4px 0px #00000008,
  0px 11px 4px 0px #00000003,
  0px 17px 5px 0px #00000000
`;

const StarIcon = ({ size = 15 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 15 15"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ flexShrink: 0 }}
  >
    <path
      d="M14.8438 7.41833L13.1974 5.44673L13.4268 2.83684L10.9911 2.25529L9.71591 0L7.42188 1.03545L5.12784 0L3.85263 2.25529L1.4169 2.82975L1.64631 5.43964L0 7.41833L1.64631 9.38993L1.4169 12.0069L3.85263 12.5885L5.12784 14.8438L7.42188 13.8012L9.71591 14.8367L10.9911 12.5814L13.4268 11.9998L13.1974 9.38993L14.8438 7.41833Z"
      fill="#F96D6F"
    />
  </svg>
);

const UserBox = ({ user, variant = "small", nameColor, bg }) => {
  const src = user?.profile_image_url
    ? `https://minio.aiparsa.ir/parsaqa/${user.profile_image_url}`
    : "/avatar.png";
  const name = user?.username || user?.email || "";

  if (variant === "large") {
    return (
      <HStack
        w={{ base: "150px", md: "192px" }}
        h="47px"
        borderRadius="45.49px"
        pr="3.37px"
        pl="5.62px"
        gap="5.62px"
        alignItems={"center"}
        bgColor={"#3646B3"}
        boxShadow={LARGE_SHADOW}
        flexShrink={0}
      >
        <Avatar w="42px" h="42px" src={src} />
        <StarIcon size={19} />
        <Text
          fontWeight={"800"}
          fontSize="17px"
          lineHeight="17px"
          color="#FFFFFF"
          noOfLines={1}
          fontFamily={"iransans"}
        >
          {name}
        </Text>
      </HStack>
    );
  }

  return (
    <HStack
      w="103px"
      h="25px"
      borderRadius="24px"
      pr="1.82px"
      pl="3.04px"
      gap="3.04px"
      alignItems={"center"}
      bgColor={bg || "#FFFFFF"}
      boxShadow={SMALL_SHADOW}
      flexShrink={0}
    >
      <Avatar w="22px" h="22px" src={src} />
      <StarIcon size={10} />
      <Text
        fontWeight={"800"}
        fontSize="9.2px"
        lineHeight="10px"
        noOfLines={1}
        color={nameColor || "#161A25"}
        fontFamily={"iransans"}
      >
        {name}
      </Text>
    </HStack>
  );
};

export default UserBox;
