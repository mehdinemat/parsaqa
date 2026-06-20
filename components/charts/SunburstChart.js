import React, { useState, useRef, useMemo } from "react";
import ReactECharts from "echarts-for-react";
import {
  Box,
  Flex,
  Input,
  Text,
  VStack,
  InputGroup,
  InputRightElement,
  Icon,
} from "@chakra-ui/react";
import { useTranslation } from "react-i18next";
import { IoIosArrowBack, IoIosArrowDown } from "react-icons/io";
import { CiSearch } from "react-icons/ci";

const colors = ["#5470c6", "#91cc75", "#fac858", "#ee6666", "#73c0de", "#3ba272"];

const sourceData = [
  {
    name: "موتور جستجو",
    children: [
      { name: "گوگول", value: 600 },
      { name: "بینگ", value: 300 },
      { name: "یاهو", value: 148 },
    ],
  },
  {
    name: "چت",
    children: [
      { name: "بازدید چت", value: 735 },
    ],
  },
  {
    name: "ایمیل",
    children: [
      { name: "جدید", value: 350 },
      { name: "تبلیغات", value: 230 },
    ],
  },
];

const SunburstChart = ({ height = "350px", width = "100%" }) => {
  const chartRef = useRef(null);
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedParent, setSelectedParent] = useState(null);
  const [activeItemName, setActiveItemName] = useState(null);

  const chartData = useMemo(() => {
    if (!selectedParent) {
      return sourceData.map((p) => ({
        name: p.name,
        value: p.children.reduce((s, c) => s + c.value, 0),
      }));
    }
    return [sourceData.find((p) => p.name === selectedParent)];
  }, [selectedParent]);

  const option = {
    tooltip: { trigger: "item", formatter: "{b}: {c}" },
     textStyle: { fontFamily: "iransans" },
    color: colors,
    series: [
      {
        type: "sunburst",
        data: chartData,
        radius: ["0%", "90%"],
        label: {
          rotate: "radial",
          formatter: function (params) {
            var currentValue = params.value;
            var parentValue;
            if (!selectedParent) {
              parentValue = sourceData.reduce(function (sum, p) {
                return sum + p.children.reduce(function (s, c) { return s + c.value; }, 0);
              }, 0);
            } else {
              var parent = sourceData.find(function (p) { return p.name === selectedParent; });
              parentValue = parent
                ? parent.children.reduce(function (s, c) { return s + c.value; }, 0)
                : currentValue;
            }
            if (parentValue > 0) {
              var pct = Math.round(currentValue / parentValue * 100);
              return '{percent|' + pct + '%}\n{name|' + params.name + '}';
            }
            return params.name;
          },
          rich: {
            percent: {
              color: '#16A6A6',
              fontFamily: 'iransans',
              fontWeight: 800,
              fontSize: 7.89,
              backgroundColor: '#FFFFFF',
              borderRadius: 3.49,
              padding: [2.79, 3],
              align: 'center',
              verticalAlign: 'top',
              lineHeight: 15.47,
            },
            name: {
              fontSize: 10,
            },
            name: {
              fontSize: 10,
              padding: [12, 0, 0, 0],
            },
            name: {
              fontSize: 10,
              fontWeight: 800,
              color:'white',
              fontFamily:'iransans',
            },
          },
        },
        emphasis: { focus: "ancestor" },
        nodeClick: false,
      },
    ],
  };

  const onChartReady = (instance) => {
    chartRef.current = instance;
  };

  const handleItemHover = (name) => {
    if (chartRef.current) {
      chartRef.current.dispatchAction({ type: "downplay", seriesIndex: 0 });
      chartRef.current.dispatchAction({ type: "highlight", seriesIndex: 0, name });
    }
  };

  const handleItemLeave = () => {
    if (chartRef.current) {
      chartRef.current.dispatchAction({ type: "downplay", seriesIndex: 0 });
    }
  };

  const categoryCount = selectedParent
    ? sourceData.find((p) => p.name === selectedParent)?.children.length ?? 0
    : sourceData.length;

  const onEvents = {
    click: (params) => {
      if (params.name) {
        const parent = sourceData.find((p) => p.name === params.name);
        if (parent) setSelectedParent(parent.name);
      }
    },
  };

  const handleCenterClick = () => {
    if (selectedParent) {
      setSelectedParent(null);
      setActiveItemName(null);
    }
  };

  const handleListItemClick = (name) => {
    const parent = sourceData.find((p) => p.name === name);
    if (parent) {
      setSelectedParent(selectedParent === parent.name ? null : parent.name);
    }
  };

  const filteredData = searchQuery
    ? sourceData.filter(
        (parent) =>
          parent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          parent.children.some((child) =>
            child.name.toLowerCase().includes(searchQuery.toLowerCase())
          )
      )
    : sourceData;

  return (
    <Flex gap={4} align="flex-start" justifyContent={'space-between'} w="100%" pt={'12px'}>
      <Box bg="white" borderRadius="12px" p="7px" w="222px" minH={height} >
        <InputGroup mb={3} size="sm" height="19px">
          <InputRightElement pointerEvents="none" >
            <Icon as={CiSearch } />
          </InputRightElement>
          <Input
            placeholder="جستجو دسته بندی"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            borderRadius="8px"
            bg="#F3F3F3"
            border="none"
            _focus={{ bg: "white", border: "1px solid", borderColor: "blue.200" }}
          />
        </InputGroup>

        <VStack align="stretch" spacing={0.5} gap="5px" mt="18px">
          {filteredData.map((parent, index) => (
            <Box key={parent.name} bgColor="#EBEDF84D" borderRadius="5px">
              <Flex
                align="center"
                justifyContent="space-between"
                gap={2}
                cursor="pointer"
                p="6px 8px"
                borderRadius="6px"
                _hover={{ bg: "gray.100" }}
                onMouseEnter={() => handleItemHover(parent.name)}
                onMouseLeave={handleItemLeave}
                onClick={() => handleListItemClick(parent.name)}
              >
                <Flex align="center" gap={2}>
                  <Box w="10px" h="10px" borderRadius="full" bgColor={colors[index]} />
                  <Text fontSize="13px" fontWeight="600" color="gray.700">
                    {parent.name}
                  </Text>
                </Flex>
                <Text as="span" fontSize="11px" color="gray.400" lineHeight="1">
                  {selectedParent === parent.name ? <IoIosArrowDown /> : <IoIosArrowBack />}
                </Text>
              </Flex>
              {selectedParent === parent.name && (
                <VStack align="stretch" pl="20px" spacing={0.5} mt={0.5} pb="4px">
                  {parent.children.map((child) => (
                    <Flex
                      key={child.name}
                      align="center"
                      justify="space-between"
                      p="4px 8px"
                      borderRadius="6px"
                      cursor="pointer"
                      _hover={{ bg: "gray.50" }}
                      onMouseEnter={() => handleItemHover(child.name)}
                      onMouseLeave={handleItemLeave}
                    >
                      <Flex align="center" gap={2}>
                        <Box w="8px" h="8px" borderRadius="full" bgColor={colors[index]} />
                        <Text fontSize="12px" color="gray.600">
                          {child.name}
                        </Text>
                      </Flex>
                      <Text fontSize="11px" color="gray.400" fontWeight="500">
                        {child.value}
                      </Text>
                    </Flex>
                  ))}
                </VStack>
              )}
            </Box>
          ))}
        </VStack>
      </Box>
      <Box flex="1" position="relative">
        <ReactECharts
          option={option}
          style={{ height, width: "100%" }}
          onChartReady={onChartReady}
          onEvents={onEvents}
        />
        <Box
          position="absolute"
          left="50%"
          top="50%"
          transform="translate(-50%, -50%)"
          bgColor="#F3F3F3"
          boxShadow="0px -4.34px 14.8px 0px #FFFFFF66, 0px 10.63px 8.86px 0px #00000026"
          borderRadius="full"
          w="80px"
          h="80px"
          display="flex"
          flexDir="column"
          alignItems="center"
          justifyContent="center"
          cursor={selectedParent ? "pointer" : "default"}
          onClick={handleCenterClick}
        >
          <Text fontFamily="iransans" fontWeight="bold" fontSize="18px" color="#000">
           {categoryCount} دسته
          </Text>
        </Box>
      </Box>
    </Flex>
  );
};

export default SunburstChart;
