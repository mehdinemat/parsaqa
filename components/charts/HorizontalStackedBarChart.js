import React from "react";
import ReactECharts from "echarts-for-react";

const HorizontalStackedBarChart = ({color="#29CCCC4D" , barWidth=38 , yAxisColor="#0000004D"}) => {
  const isDefault = color === "#29CCCC4D" && barWidth === 38;
  const labelPosition = isDefault ? "insideRight" : "right";
  const labelColor = isDefault ? "#16A6A6" : "#333";

  const option = {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
    },
 textStyle: { fontFamily: "iransans" },
    grid: {
      top: 0,
      left: 10,
      right: 0,
      bottom: 10,
    },

    legend: {
      show: false,
    },

    xAxis: {
      type: "value",
      inverse: true,
      axisLabel: { show: false },
      splitLine: { show: false },
      axisLine: { show: false },
      axisTick: { show: false },
    },

    yAxis: {
      type: "category",
      data: ["150", "232", "201", "154", "190",  "330", "410"],
      position: "left",
      splitLine: { show: false },
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        fontFamily: "iransans",
        fontWeight: 600,
        fontSize: 10.1,
        align: "center",
        color:yAxisColor
      },
    },

    series: [
      {
        name: "جستجو",
        type: "bar",
        barWidth: barWidth,
        data: [150, 232, 201, 154, 190, 330, 410],
        label: {
          show: true,
          position: labelPosition,
          formatter: "{a}",
          color: labelColor,
          fontWeight: "bold",
          distance: 10,
        },
        itemStyle: {
          borderRadius: 16,
          color: color,
        },
        showBackground: true,
        backgroundStyle: {
          color: "#FFFFFF40",
          borderRadius: 8,
        },
        emphasis: {
          itemStyle: {
            color: color,
          },
        },
      },
    ],
  };

  return <ReactECharts option={option} style={{ height: '310px' , borderRadius:'10px' }} />;
};

export default HorizontalStackedBarChart;
