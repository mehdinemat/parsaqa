import React from "react";
import ReactECharts from "echarts-for-react";
import { Box, Flex, HStack, Text, VStack, useBreakpointValue } from "@chakra-ui/react";

const colors = ["#5470c6", "#91cc75", "#fac858", "#ee6666", "#73c0de"];

const DoughnutChart = ({
  col = true,
  height = '270px',
  width = '290px',
  widthCenter = "110px",
  heightBox = '270px',
  heightCenter = "110px",
  title,
  chartData = [] // Accept chart data as prop
}) => {
  // Calculate total from chartData
  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  const legendHeight = useBreakpointValue({ base: "auto", md: heightBox || height });

  const option = {
    textStyle: { fontFamily: "iransans" },
    tooltip: {
      trigger: "item",
      renderMode: "richText",
      formatter: (params) => {
        return `${params.name}: ${params.value} (${Math.round(params.percent)}%)`;
      },
    },
    color: colors,
    series: [
      {
        type: "pie",
        stillShowZeroSum: false,
        radius: ["40%", "70%"],
        label: {
          show: true,
          formatter: (p) => p.value > 0 ? `${Math.round(p.percent)}%` : "",
          position: "inside",
        },
        data: chartData,
      },
    ],
  };

  return (
    <Flex
      flexDirection={col ? "row" : "column"}
      gap={col ? 2 : 0}
      align="center"
      justifyContent={"end"}
      w={"100%"}
      dir={"ltr"}
    >
      <Box position="relative" dir="rtl">
        <ReactECharts
          option={option}
          style={{ height: height, width: width }}
        />
        <Box
          position="absolute"
          left="50%"
          top="50%"
          transform="translate(-50%, -50%)"
          bgColor="#EBEDF8B2"
          boxShadow="0px -4.34px 14.8px 0px #FFFFFF66, 0px 10.63px 8.86px 0px #00000026"
          borderRadius="full"
          w={widthCenter}
          h={heightCenter}
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          <Text
            fontFamily="iransans"
            fontWeight="bold"
            fontSize={{ base: "14px", md: "18px" }}
            color="#000"
          >
            {total}
          </Text>
        </Box>
      </Box>

      <VStack
        justifyContent={"start"}
        alignItems={col ? "end" : "center"}
        w={"100%"}
        h={legendHeight}
        gap={col ? "25px" : { base: "10px", md: "0px" }}
      >
        <Text
          fontWeight={"900"}
          fontSize={{ base: "16px", md: "22px" }}
          fontFamily={"iransans"}
          mr={col ? "25px" : "0px"}
          mt={col ? "25px" : "0px"}
        >
          {title}
        </Text>

        <Box
          height={"fit-content"}
          width={{ base: "100%", md: "277px" }}
          maxW={"100%"}
          bgColor={"white"}
          mr={{ base: "0px", md: "20px" }}
          borderRadius={{ base: "14px", md: "20px" }}
          p={{ base: "12px", md: "20px" }}
          dir="rtl"
        >
          <VStack align="start" spacing={{ base: 2, md: 4 }}>
            {chartData.map((item, index) => (
              <Flex key={index} justify="space-between" w="100%">
                <HStack>
                  <Box
                    w="10px"
                    h="10px"
                    borderRadius="full"
                    bgColor={colors[index % colors.length]}
                  />
                  <Text
                    fontFamily="iransans"
                    fontWeight="medium"
                    fontSize={{ base: "12px", md: "14px" }}
                  >
                    {item.name}
                  </Text>
                </HStack>
                <Text
                  fontFamily="iransans"
                  color="gray.500"
                  fontSize={{ base: "12px", md: "14px" }}
                >
                  {item.value}
                </Text>
              </Flex>
            ))}
          </VStack>
        </Box>
      </VStack>
    </Flex>
  );
};

export default DoughnutChart;
