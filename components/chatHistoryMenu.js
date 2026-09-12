// import {
//   Box,
//   Button,
//   HStack,
//   Modal,
//   ModalBody,
//   ModalContent,
//   ModalOverlay,
//   Text,
//   VStack,
// } from "@chakra-ui/react";
// import { useState } from "react";
// import { useTranslation } from "react-i18next";
// import { IoCreateOutline, IoPin, IoTrashOutline } from "react-icons/io5";
// import { useChat } from "@/context/ChatContext";
// import { RiPushpinFill } from "react-icons/ri";

// const MENU_WIDTH = 176;

// export default function ChatHistoryMenu({ onDeleted }) {
//   const { t } = useTranslation();
//   const {
//     menuChatId,
//     menuPos,
//     closeChatMenu,
//     togglePin,
//     pinnedIds,
//     setRenamingId,
//     deleteChat,
//   } = useChat();

//   const [confirmOpen, setConfirmOpen] = useState(false);
//   const [deleteId, setDeleteId] = useState(null);

//   if (!menuChatId && !confirmOpen) return null;

//   // محاسبه موقعیت منو (داخل صفحه نگه داشته شود)
//   const top =
//     typeof window !== "undefined"
//       ? Math.max(8, Math.min(menuPos.top, window.innerHeight - 200))
//       : menuPos.top;
//   const left =
//     typeof window !== "undefined"
//       ? menuPos.mobile
//         ? 8
//         : Math.max(
//             8,
//             Math.min(menuPos.left, window.innerWidth - MENU_WIDTH - 8),
//           )
//       : 8;

//   return (
//     <>
//       {/* ====== منوی سه گزینه ====== */}
//       {menuChatId && (
//         <Box position="fixed" inset={0} zIndex={9999} onClick={closeChatMenu}>
//           <VStack
//             position="absolute"
//             top={`${top}px`}
//             left={`${left}px`}
//             width={`${MENU_WIDTH}px`}
//             bg="#F9FAFBB2"
//             borderRadius="15px"
//             boxShadow="0px 10px 30px rgba(0,0,0,0.15)"
//             p="8px"
//             spacing="4px"
//             align="stretch"
//             onClick={(e) => e.stopPropagation()}
//           >
//             {/* سنجاق */}
//             <HStack
//               px="12px"
//               py="10px"
//               borderRadius="10px"
//               cursor="pointer"
//               _hover={{ bg: "#F0F0F0" }}
//               spacing="10px"
//               onClick={() => {
//                 togglePin(menuChatId);
//                 closeChatMenu();
//               }}
//             >
//               <RiPushpinFill size="18px" color="#3646B3" />
//               <Text fontSize="14px" color="#333" fontFamily="iransans">
//                 {pinnedIds.includes(menuChatId)
//                   ? t("unpin_chat")
//                   : t("pin_chat")}
//               </Text>
//             </HStack>

//             {/* تغییر نام */}
//             <HStack
//               px="12px"
//               py="10px"
//               borderRadius="10px"
//               cursor="pointer"
//               _hover={{ bg: "#F0F0F0" }}
//               spacing="10px"
//               onClick={() => {
//                 setRenamingId(menuChatId);
//                 closeChatMenu();
//               }}
//             >
//               <svg
//                 width="25"
//                 height="25"
//                 viewBox="0 0 25 25"
//                 fill="none"
//                 xmlns="http://www.w3.org/2000/svg"
//               >
//                 <path
//                   d="M11.932 18.3405L18.9427 11.3298C17.9885 10.9328 16.8584 10.2804 15.7896 9.21162C14.7207 8.14265 14.0682 7.01235 13.6711 6.05811L6.66036 13.0689C6.11329 13.616 5.83971 13.8896 5.60446 14.1911C5.32694 14.547 5.08902 14.9319 4.89489 15.3393C4.73032 15.6846 4.60799 16.0516 4.36332 16.7856L3.0731 20.6563C2.95269 21.0175 3.0467 21.4157 3.31594 21.685C3.58517 21.9542 3.98341 22.0482 4.34462 21.9278L8.21529 20.6375C8.94929 20.3929 9.31631 20.2706 9.66162 20.106C10.069 19.9119 10.4539 19.674 10.8098 19.3964C11.1113 19.1612 11.385 18.8876 11.932 18.3405Z"
//                   fill="black"
//                   fill-opacity="0.5"
//                 />
//                 <path
//                   d="M20.8878 9.38442C22.3436 7.9287 22.3436 5.56851 20.8878 4.11279C19.4321 2.65706 17.0719 2.65706 15.6162 4.11279L14.7754 4.95363C14.787 4.9884 14.7988 5.02364 14.8112 5.05935C15.1194 5.94769 15.7009 7.11222 16.7948 8.20612C17.8887 9.30003 19.0532 9.88154 19.9416 10.1897C19.9772 10.2021 20.0123 10.214 20.0469 10.2254L20.8878 9.38442Z"
//                   fill="black"
//                   fill-opacity="0.5"
//                 />
//               </svg>

//               <Text fontSize="14px" color="#333" fontFamily="iransans">
//                 {t("rename_chat")}
//               </Text>
//             </HStack>

//             {/* حذف */}
//             <HStack
//               px="12px"
//               py="10px"
//               borderRadius="10px"
//               cursor="pointer"
//               _hover={{ bg: "#F0F0F0" }}
//               spacing="10px"
//               onClick={() => {
//                 setDeleteId(menuChatId);
//                 closeChatMenu();
//                 setConfirmOpen(true);
//               }}
//             >
//               <svg
//                 width="25"
//                 height="25"
//                 viewBox="0 0 25 25"
//                 fill="none"
//                 xmlns="http://www.w3.org/2000/svg"
//               >
//                 <path
//                   d="M20.8341 6.25016C21.0996 6.25046 21.355 6.35212 21.5481 6.53438C21.7411 6.71664 21.8573 6.96574 21.8729 7.23078C21.8884 7.49583 21.8022 7.75681 21.6318 7.96041C21.4614 8.164 21.2196 8.29485 20.956 8.3262L20.8341 8.3335H20.7498L19.7925 19.7918C19.7925 20.5889 19.488 21.3559 18.9411 21.9359C18.3943 22.5158 17.6465 22.8649 16.8508 22.9116L16.6675 22.9168H8.33413C6.66955 22.9168 5.30913 21.6158 5.21747 20.0522L5.21226 19.8783L4.2508 8.3335H4.16747C3.90197 8.3332 3.6466 8.23154 3.45354 8.04928C3.26048 7.86702 3.1443 7.61792 3.12874 7.35288C3.11319 7.08783 3.19942 6.82685 3.36983 6.62325C3.54023 6.41966 3.78195 6.28881 4.04559 6.25745L4.16747 6.25016H20.8341ZM10.4175 10.4168C10.1412 10.4168 9.87625 10.5266 9.6809 10.7219C9.48555 10.9173 9.3758 11.1822 9.3758 11.4585V17.7085C9.3758 17.9848 9.48555 18.2497 9.6809 18.4451C9.87625 18.6404 10.1412 18.7502 10.4175 18.7502C10.6937 18.7502 10.9587 18.6404 11.154 18.4451C11.3494 18.2497 11.4591 17.9848 11.4591 17.7085V11.4585C11.4591 11.1822 11.3494 10.9173 11.154 10.7219C10.9587 10.5266 10.6937 10.4168 10.4175 10.4168ZM14.5841 10.4168C14.3079 10.4168 14.0429 10.5266 13.8476 10.7219C13.6522 10.9173 13.5425 11.1822 13.5425 11.4585V17.7085C13.5425 17.9848 13.6522 18.2497 13.8476 18.4451C14.0429 18.6404 14.3079 18.7502 14.5841 18.7502C14.8604 18.7502 15.1254 18.6404 15.3207 18.4451C15.5161 18.2497 15.6258 17.9848 15.6258 17.7085V11.4585C15.6258 11.1822 15.5161 10.9173 15.3207 10.7219C15.1254 10.5266 14.8604 10.4168 14.5841 10.4168ZM14.5841 2.0835C15.1367 2.0835 15.6666 2.30299 16.0573 2.69369C16.448 3.08439 16.6675 3.6143 16.6675 4.16683C16.6672 4.43233 16.5655 4.6877 16.3832 4.88076C16.201 5.07381 15.9519 5.18999 15.6868 5.20555C15.4218 5.22111 15.1608 5.13488 14.9572 4.96447C14.7536 4.79406 14.6228 4.55235 14.5914 4.2887L14.5841 4.16683H10.4175L10.4102 4.2887C10.3788 4.55235 10.248 4.79406 10.0444 4.96447C9.84078 5.13488 9.5798 5.22111 9.31475 5.20555C9.04971 5.18999 8.80061 5.07381 8.61835 4.88076C8.43609 4.6877 8.33443 4.43233 8.33413 4.16683C8.33397 3.64123 8.53247 3.13499 8.88986 2.74959C9.24724 2.36419 9.7371 2.12812 10.2612 2.0887L10.4175 2.0835H14.5841Z"
//                   fill="#AF0101"
//                 />
//               </svg>

//               <Text fontSize="14px" color="#E53E3E" fontFamily="iransans">
//                 {t("delete_chat")}
//               </Text>
//             </HStack>
//           </VStack>
//         </Box>
//       )}

//       {/* ====== مودال تایید حذف ====== */}
//       <Modal
//         isOpen={confirmOpen}
//         onClose={() => setConfirmOpen(false)}
//         isCentered
//       >
//         <ModalOverlay />
//         <ModalContent
//           bg="white"
//           borderRadius="20px"
//           p="24px"
//           w="85%"
//           maxW="340px"
//           mx="auto"
//         >
//           <ModalBody p="0">
//             <VStack spacing="20px">
//               <Text
//                 fontSize="16px"
//                 fontWeight="700"
//                 color="#333"
//                 fontFamily="iransans"
//                 textAlign="center"
//               >
//                 {t("delete_chat_confirm")}
//               </Text>
//               <HStack w="100%" spacing="12px">
//                 <Button
//                   flex="1"
//                   bgColor="#E53E3E"
//                   color="white"
//                   borderRadius="12px"
//                   h="40px"
//                   onClick={() => {
//                     deleteChat(deleteId);
//                     onDeleted?.(deleteId);
//                     setConfirmOpen(false);
//                     setDeleteId(null);
//                   }}
//                 >
//                   {t("confirm_delete")}
//                 </Button>
//                 <Button
//                   flex="1"
//                   bgColor="#EEEEEE"
//                   color="#333"
//                   borderRadius="12px"
//                   h="40px"
//                   onClick={() => {
//                     setConfirmOpen(false);
//                     setDeleteId(null);
//                   }}
//                 >
//                   {t("cancel_delete")}
//                 </Button>
//               </HStack>
//             </VStack>
//           </ModalBody>
//         </ModalContent>
//       </Modal>
//     </>
//   );
// }
