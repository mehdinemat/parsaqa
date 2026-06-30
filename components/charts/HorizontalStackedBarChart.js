import React from "react";
import { Box, Flex, Text, VStack } from "@chakra-ui/react";

const HorizontalStackedBarList = ({
  color = "#29CCCC4D",
  chartData = [],
  barWidth = 38,
}) => {
  // Process data for the list
  const processData = () => {
    if (!chartData || chartData.length === 0) {
      return [];
    }

    // Sort data by question_count (descending) and take top 10
    const sortedData = [...chartData]
      .sort((a, b) => b.question_count - a.question_count)
      .slice(0, 10);

    return sortedData;
  };

  const data = processData();

  // If no data, show empty state
  if (!data || data.length === 0) {
    return (
      <Box 
        height="310px" 
        display="flex" 
        alignItems="center" 
        justifyContent="center"
        bg="gray.50"
        borderRadius="xl"
      >
        <Text color="gray.500">داده‌ای برای نمایش وجود ندارد</Text>
      </Box>
    );
  }

  // Find max value for bar width calculation
  const maxValue = Math.max(...data.map(item => item.question_count), 1);

  return (
    <Box height="100%" overflowY="auto" borderRadius="10px" p={2}>
      <VStack spacing={4} align="stretch" w="100%">
        {data.map((item, index) => {
          const percentage = (item.question_count / maxValue) * 100;
          
          return (
<VStack w={'100%'} alignItems={'start'} gap={'2px'}>
  <Text fontSize={'8px'} fontWeight={'700'} color={'#1E1B39'}>{item?.fa_source_name}</Text>
            <Flex 
              key={item.id || index}
              align="center"
              gap={3}
              w="100%"
              position="relative"
            >
              {/* Tag Name - at the start */}
            
              {/* Bar */}
              <Box
                flex="1"
                position="relative"
                height={`${barWidth}px`}
                bg="#FFFFFF40"
                borderRadius="8px"
                overflow="hidden"
              >
                <Box
                  height="100%"
                  width={`${percentage}%`}
                  bg={color}
                  borderRadius="16px"
                  transition="width 0.3s ease"
                  position="relative"
                  display="flex"
                  alignItems="center"
                  justifyContent="flex-start"
                >
                  {/* Label inside bar at start */}
                  <Text
                    position="absolute"
                    right="10px"
                    fontFamily="iransans"
                    fontWeight="bold"
                    fontSize="10px"
                    color="#16A6A6"
                    zIndex={1}
                    whiteSpace={'nowrap'}
                  >
                    {item.name}
                  </Text>
                </Box>

                {/* Value at the end of bar */}
                <Text
                  position="absolute"
                  right="-40px"
                  top="50%"
                  transform="translateY(-50%)"
                  fontFamily="iransans"
                  fontWeight="bold"
                  fontSize="10px"
                  color="#16A6A6"
                >
                  {item.question_count}
                </Text>
              </Box>

                <Text
                fontFamily="iransans"
                fontWeight={600}
                fontSize="10.1px"
                color="#0000004D"
                minW="60px"
                textAlign="center"
              >
                {item.question_count}
              </Text>
            </Flex>
            </VStack>
          );
        })}
      </VStack>
    </Box>
  );
};

export default HorizontalStackedBarList;