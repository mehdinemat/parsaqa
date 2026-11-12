import React from "react";
import ReactECharts from "echarts-for-react";
import { Box, HStack, Text, VStack } from "@chakra-ui/react";

const legendColors = ["#5470c6", "#91cc75", "#fac858", "#ee6666", "#73c0de"];

// Default data structure
const defaultSeriesData = [
  { name: "ایمیل", data: [120, 132, 101, 134, 90, 230, 210] },
  { name: "چت", data: [220, 182, 191, 234, 290, 330, 310] },
  { name: "جستجو", data: [150, 232, 201, 154, 190, 330, 410] },
];

const StackedBarChart = ({
  title,
  showLegend = true,
  chartData = null, // Accept chart data as prop
  dates = [], // Accept dates as prop
  showPercentage = false,
}) => {
  // Use provided data or fallback to default
  const seriesData = chartData || defaultSeriesData;

  // Use provided dates or fallback to default
  const xAxisData =
    dates.length > 0
      ? dates
      : ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر"];

  // Calculate total for percentage display
  const totalPerDay = xAxisData.map((_, index) => {
    return seriesData.reduce(
      (sum, series) => sum + (series.data[index] || 0),
      0,
    );
  });

  const option = {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      formatter: (params) => {
        let tooltipText = `<b>${params[0].axisValue}</b><br/>`;
        let total = 0;
        params.forEach((param) => {
          tooltipText += `${param.marker} ${param.seriesName}: ${param.value}<br/>`;
          total += param.value;
        });
        tooltipText += `<br/><b>مجموع: ${total}</b>`;
        return tooltipText;
      },
    },
    textStyle: { fontFamily: "iransans" },
    legend: showLegend
      ? {
          top: 0,
          left: 0,
          icon: "circle",
          itemWidth: 10,
          itemHeight: 10,
        }
      : undefined,

    xAxis: {
      type: "category",
      data: xAxisData,
    },

    yAxis: {
      type: "value",
    },

    series: seriesData.map((s, i) => ({
      name: s.name,
      type: "bar",
      stack: "total",
      data: s.data,
      itemStyle: {
        borderRadius: 8,
        color: legendColors[i % legendColors.length],
      },
      label: {
        show: totalPerDay.some((total) => total > 0),
        position: "inside",
        formatter: (params) => {
          const total = totalPerDay[params.dataIndex];
          if (total === 0) return "";
          const percentage = ((params.value / total) * 100).toFixed(1);
          return showPercentage ? `${percentage}%` : "";
        },
        color: "#fff",
        fontSize: 12,
        fontWeight: "bold",
      },
    })),
  };

  return (
    <VStack w="100%" align="stretch" h={"100%"}>
      {title && (
        <HStack justify="space-between" w="100%" flexWrap="wrap" gap={4}>
          <HStack>
            <Text
              fontWeight={900}
              fontSize={{ base: "16px", md: "22px" }}
              fontFamily="iransans"
            >
              {title}
            </Text>
            {title === "نمودار کاربران" && (
              <Text
                pr={"15px"}
                fontFamily={"iransans"}
                fontSize={"21px"}
                fontWeight={"600"}
                color={"#39C885"}
              ></Text>
            )}
          </HStack>
          <HStack gap={"40px"} flexWrap="wrap">
            {/* {seriesData.map((s, i) => (
              <HStack key={s.name}>
                <Box w="10px" h="10px" borderRadius="full" bgColor={legendColors[i % legendColors.length]} />
                <Text>{s.name}</Text>
              </HStack>
            ))} */}
          </HStack>
        </HStack>
      )}
      <Box flex="1" minH="0" w="100%">
        <ReactECharts
          option={option}
          style={{ height: "100%", width: "100%", borderRadius: "10px" }}
        />
      </Box>
    </VStack>
  );
};

export default StackedBarChart;
