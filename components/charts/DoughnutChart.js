import React from "react";
import ReactECharts from "echarts-for-react";
import { Box, Flex, Text, VStack } from "@chakra-ui/react";

const data = [
  { value: 1048, name: "Search Engine" },
  { value: 735, name: "Direct" },
  { value: 580, name: "Email" },
];

const DoughnutChart = () => {
  const option = {
    tooltip: { trigger: "item" },
    series: [
      {
        type: "pie",
        radius: ["40%", "70%"],
        label: { show: false },
        data: data,
      },
    ],
  };

  return (
    <Flex gap={10} align="center" w={'100%'}>
      
      {/* LEFT: CHART */}
      

      {/* RIGHT: DETAILS */}
      <Box  height={'150px'} mt={'20px'} width={'100%'} bgColor={'white'} borderRadius={'12px'} p={'20px'}>
        <VStack align="start" spacing={4}>
          {data.map((item, index) => (
            <Flex key={index} justify="space-between" w="100%">
              <Text fontWeight="medium">{item.name}</Text>
              <Text color="gray.500">{item.value}</Text>
            </Flex>
          ))}
        </VStack>
      </Box>

      <Box >
        <ReactECharts option={option} style={{ height: '220px' , width:'250px' }} />
      </Box>

    </Flex>
  );
};

export default DoughnutChart;