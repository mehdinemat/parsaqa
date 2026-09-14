import { Box, HStack, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";

const LoadingDots = ({ conditionStream }) => {
  const [dots, setDots] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev >= 3 ? 0 : prev + 1));
    }, 350);

    return () => clearInterval(interval);
  }, []);

  // If the server already reported a state (thinking / searching / ...)
  // show that text, otherwise show an animated "typing" loader so it is
  // obvious that the request is still waiting for the first response.
  if (conditionStream) {
    return (
      <Text fontSize="14px" fontWeight="400" color="blue.500">
        {conditionStream}
      </Text>
    );
  }

  return (
    <HStack spacing="5px" alignItems="center" minW="32px">
      {[0, 1, 2].map((i) => (
        <Box
          key={i}
          w="7px"
          h="7px"
          borderRadius="50%"
          bgColor="#3646B3"
          opacity={dots >= i + 1 ? 1 : 0.18}
          transition="opacity .25s ease"
        />
      ))}
    </HStack>
  );
};

export default LoadingDots;
