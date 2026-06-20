import React from "react";
import ReactECharts from "echarts-for-react";
import { Box, HStack, Text, VStack } from "@chakra-ui/react";

const legendColors = ["#5470c6", "#91cc75", "#fac858", "#ee6666", "#73c0de"];

const seriesData = [
  { name: "ایمیل", data: [120, 132, 101, 134, 90, 230, 210] },
  { name: "چت", data: [220, 182, 191, 234, 290, 330, 310] },
  { name: "جستجو", data: [150, 232, 201, 154, 190, 330, 410] },
];

const StackedBarChart = ({ title, showLegend = true }) => {
  const option = {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
    },
 textStyle: { fontFamily: "iransans" },
    legend: showLegend ? {
      top: 0,
      left: 0,
      icon: "circle",
      itemWidth: 10,
      itemHeight: 10,
    } : undefined,

    xAxis: {
      type: "category",
      data: ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر"],
    },

    yAxis: {
      type: "value",
    },

    series: seriesData.map((s, i) => ({
      name: s.name,
      type: "bar",
      stack: "total",
      data: s.data,
      itemStyle: { borderRadius: 8, color: legendColors[i] },
    })),
  };

  return (
    <VStack w="100%" align="stretch">
      {title && (
        <HStack justify="space-between" w="100%">
          <HStack>
            <Text fontWeight={900} fontSize="22px" fontFamily="iransans">{title}</Text>
          { title == 'نمودار کاربران' &&<Text pr={'15px'} fontFamily={'iransans'} fontSize={'21px'} fontWeight={'600'} color={'#39C885'}>+0.3</Text>}
          </HStack>
          <HStack gap={'40px'}>
            {seriesData.map((s, i) => (
              <HStack key={s.name}>
                <Box w="10px" h="10px" borderRadius="full" bgColor={legendColors[i]} />
                <Text>{s.name}</Text>
              </HStack>
            ))}
          </HStack>
        </HStack>
      )}
      <ReactECharts option={option} style={{ height: '480px', borderRadius: '10px' }} />
    </VStack>
  );
};

export default StackedBarChart;