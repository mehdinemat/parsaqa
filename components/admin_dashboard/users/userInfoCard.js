import { Box, Button, HStack, IconButton, Icon, Image, Input, Text, VStack } from "@chakra-ui/react";
import { BiSolidPencil } from "react-icons/bi";
import { CiUser } from "react-icons/ci";
import { FaBirthdayCake, FaLock, FaMars, FaPhoneAlt } from "react-icons/fa";
import { IoCalendarOutline, IoCheckmarkCircle, IoClose, IoEarthOutline, IoGlobeOutline, IoPerson, IoPersonOutline } from "react-icons/io5";
import { MdOutlineEmail, MdOutlineSubject } from "react-icons/md";
import { RiForbid2Line } from "react-icons/ri";
import { TiInputChecked } from "react-icons/ti";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";

const UserInfoCard = ({ user, onBlock, isBlocking, onUpdateUser, onChangePassword, isUpdating }) => {
  const { i18n } = useTranslation();
  const fa = (key) => i18n.t(key, { lng: "fa" });

  const [editingField, setEditingField] = useState(null);
  const [editValue, setEditValue] = useState("");

  useEffect(() => {
    setEditingField(null);
    setEditValue("");
  }, [user?.id]);

  const detailRows = [
    { icon: FaMars, label: fa("gender"), value: user?.gender },
    { icon: FaBirthdayCake, label: fa("birthday"), value: user?.birthday },
    { icon: IoEarthOutline, label: fa("country"), value: user?.country },
    { icon: IoGlobeOutline, label: fa("website"), value: user?.website },
    { icon: MdOutlineSubject, label: fa("bio"), value: user?.bio },
    { icon: CiUser, label: fa("roles"), value: user?.roles?.length ? user.roles.join("، ") : null },
    { icon: TiInputChecked, label: fa("verify_status"), value: user?.is_verify ? fa("verified") : fa("not_verified") },
    { icon: IoCalendarOutline, label: fa("registered_at"), value: user?.created_at?.split("T")[0] }
  ];

  const editableRows = [
    { key: "first_name", icon: IoPerson, label: fa("first_name"), value: user?.first_name, bold: true },
    { key: "last_name", icon: IoPersonOutline, label: fa("last_name"), value: user?.last_name },
    { key: "email", icon: MdOutlineEmail, label: fa("email"), value: user?.email },
    { key: "phone_number", icon: FaPhoneAlt, label: fa("phone_number"), value: user?.phone_number },
    { key: "password", icon: FaLock, label: fa("password"), value: "••••••" },
  ];

  const buildFullPayload = (overrides) => ({
    username: user?.username || null,
    email: user?.email || null,
    first_name: user?.first_name || null,
    last_name: user?.last_name || null,
    father_name: user?.father_name || null,
    birthday: user?.birthday || null,
    profile_image_url: user?.profile_image_url || null,
    bio: user?.bio || null,
    gender: user?.gender || null,
    country: user?.country || null,
    website: user?.website || null,
    is_verify: !!user?.is_verify,
    phone_number: user?.phone_number || null,
    ...overrides
  });

  const startEditField = (key) => {
    setEditingField(key);
    setEditValue(key === "password" ? "" : user?.[key] || "");
  };

  const cancelEdit = () => {
    setEditingField(null);
    setEditValue("");
  };

  const saveEditedField = () => {
    const value = editValue.trim();
    if (!value) {
      cancelEdit();
      return;
    }
    if (editingField === "password") {
      onChangePassword?.(value);
    } else {
      onUpdateUser?.(buildFullPayload({ [editingField]: value }));
    }
    cancelEdit();
  };

  return (
    <VStack w={'100%'} alignItems={'start'} justifyContent={'space-between'} height={'100%'}>
      <VStack w={'100%'} alignItems={'start'}>
        <Image height={'300px'} width={'100%'} src={user?.profile_image_url || "/avatar.png"} borderRadius={'10px'}/>
        <Box w={'100%'} display={'flex'} p={'10px'} borderRadius={'5px'} position={'relative'} padding={'10px'} gap={'12px'}>
          <VStack w={'100%'} fontFamily={'iransans'}>
            <Box as={VStack} w={'100%'} bgColor={'#F3F3F3'} padding={'14px'} borderRadius={'10px'} alignItems={'start'}>
              {editableRows.map(({ key, icon: RowIcon, label, value, bold, editable = true }) =>
                editingField === key ? (
                  <HStack key={key} gap={'4px'} w={'100%'}>
                    <RowIcon />
                    <Text color="#00000099" fontSize="12px" fontWeight="600" whiteSpace="nowrap">{label}</Text>
                    <Input
                      flex={1}
                      size="sm"
                      bg="#FFFFFF"
                      borderRadius="8px"
                      fontSize="14px"
                      fontFamily="iransans"
                      type={key === "password" ? "password" : "text"}
                      value={editValue}
                      autoFocus
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveEditedField();
                        if (e.key === "Escape") cancelEdit();
                      }}
                    />
                    <IconButton
                      icon={<IoCheckmarkCircle />}
                      variant="ghost"
                      size="sm"
                      color="green.500"
                      isDisabled={isUpdating}
                      onClick={saveEditedField}
                    />
                    <IconButton
                      icon={<IoClose />}
                      variant="ghost"
                      size="sm"
                      color="gray.500"
                      isDisabled={isUpdating}
                      onClick={cancelEdit}
                    />
                  </HStack>
                ) : (
                  <HStack key={key} gap={'4px'} w={'100%'}>
                    <RowIcon />
                    <Text color="#00000099" fontSize="12px" fontWeight="600" whiteSpace="nowrap">{label}</Text>
                    <Text color={'#000000'} fontWeight={bold ? '700' : '400'} fontSize={'14px'}>{value || "-"}</Text>
                    {editable && (
                      <Icon color={'#3646B366'} cursor={'pointer'} onClick={() => startEditField(key)}>
                        <BiSolidPencil/>
                      </Icon>
                    )}
                  </HStack>
                )
              )}
            </Box>
            <Box as={HStack} w={'100%'} bgColor={'#FFEBC5'} height={'31px'} borderRadius={'10px'} px={'10px'} alignItems={'center'}>
              <svg width="14" height="13" viewBox="0 0 14 13" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M14 6.49689L12.4473 4.77019L12.6636 2.48447L10.3664 1.97516L9.16364 0L7 0.906832L4.83636 0L3.63364 1.97516L1.33636 2.47826L1.55273 4.76398L0 6.49689L1.55273 8.2236L1.33636 10.5155L3.63364 11.0248L4.83636 13L7 12.087L9.16364 12.9938L10.3664 11.0186L12.6636 10.5093L12.4473 8.2236L14 6.49689Z" fill="#F9C96D"/>
</svg>
              <Text fontFamily={'iransans'} fontWeight={'400'} fontSize={'14px'} color={'#000000'}>{fa("normal_level")}</Text>
              </Box>
            {detailRows.map(({ icon: RowIcon, label, value }, index) => (
              <Box key={index} display={'flex'} alignItems={'center'} justifyContent={'space-between'} width={'100%'} padding={'10px'} minH={'30px'} bgColor={'#F3F3F3'} borderRadius={'10px'}>
                <HStack>
                  <RowIcon />
                  <Text fontSize={'14px'}>{label}</Text>
                </HStack>
                <Text fontSize={'14px'}>{value || "-"}</Text>
              </Box>
            ))}
          </VStack>
        </Box>
      </VStack>
      <HStack w={'100%'} padding={'14px'} justifyContent={'space-between'} >
        <Button bgColor={'#FF00001A'}  color={'red'} borderRadius={'10px'} fontFamily={'iransans'} fontWeight={'400'} fontSize={'14px'} leftIcon={<RiForbid2Line />} w={'100%'} isLoading={isBlocking} onClick={onBlock} >{fa("block")}</Button>
      </HStack>
    </VStack>
  )
}

export default UserInfoCard
