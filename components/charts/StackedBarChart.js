import React from "react";
import ReactECharts from "echarts-for-react";

const StackedBarChart = () => {
  const option = {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
    },

    legend: {
      top: 0,
    },

    xAxis: {
      type: "category",
      data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    },

    yAxis: {
      type: "value",
    },

    series: [
      {
        name: "Email",
        type: "bar",
        stack: "total",
        data: [120, 132, 101, 134, 90, 230, 210],
          itemStyle: {
      borderRadius: 8,
    },
      },
      {
        name: "Direct",
        type: "bar",
        stack: "total",
        data: [220, 182, 191, 234, 290, 330, 310],
            itemStyle: {
      borderRadius: 8,
    },
      },
      {
        name: "Search",
        type: "bar",
        stack: "total",
        data: [150, 232, 201, 154, 190, 330, 410],
           itemStyle: {
      borderRadius: 8,
    },
      },
    ],
  };

  return <ReactECharts option={option} style={{ height: '550px' , borderRadius:'10px' }} />;
};

export default StackedBarChart;