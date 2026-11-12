import React, { useState, useRef, useMemo, useEffect } from "react";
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
  Spinner,
} from "@chakra-ui/react";
import { useTranslation } from "react-i18next";
import { IoIosArrowBack, IoIosArrowDown } from "react-icons/io";
import { CiSearch } from "react-icons/ci";
import useSWR from "swr";

const colors = [
  "#5470c6",
  "#91cc75",
  "#fac858",
  "#ee6666",
  "#73c0de",
  "#3ba272",
];

const SunburstChart = ({
  height = "350px",
  width = "100%",
  apiEndpoint = "admin/log/category",
}) => {
  const chartRef = useRef(null);
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedParent, setSelectedParent] = useState(null);
  const [selectedParentId, setSelectedParentId] = useState(null);
  const [activeItemName, setActiveItemName] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [originalData, setOriginalData] = useState([]);
  const [parentHistory, setParentHistory] = useState([]); // Track parent history for back navigation

  // Build API URL with query parameters
  const buildApiUrl = () => {
    let url = apiEndpoint;
    const params = [];

    // Only add search param if there's a search query
    if (searchQuery && searchQuery.trim() !== "") {
      params.push(`name__icontains=${encodeURIComponent(searchQuery.trim())}`);
    }

    // Add parent_id filter if a parent is selected
    if (selectedParentId) {
      params.push(`parent_id=${selectedParentId}`);
    }

    if (params.length > 0) {
      url += `?${params.join("&")}`;
    }

    return url;
  };

  // Fetch data from API - this will fetch children when parent_id is provided
  const {
    data: apiData,
    isLoading,
    error,
  } = useSWR(buildApiUrl(), {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    keepPreviousData: true,
  });

  // Store all data when first loaded (no parent selected)
  useEffect(() => {
    if (apiData?.data && !selectedParentId && originalData.length === 0) {
      const rawData = apiData.data;
      const dataArray = Array.isArray(rawData)
        ? rawData
        : Object.values(rawData);
      setOriginalData(dataArray);
      setAllCategories(dataArray);

      // Build initial chart data (top level items)
      buildChartData(dataArray);
    }
  }, [apiData]);

  // Build chart data from categories
  const buildChartData = (dataArray) => {
    if (!dataArray || dataArray.length === 0) {
      setChartData([]);
      return;
    }

    // If no parent selected, show all items as top-level (flat structure)
    if (!selectedParentId) {
      // Show all items as top-level with no children (since API doesn't send children)
      const chartItems = dataArray.map((item) => ({
        name: item.name || item.title || "بدون نام",
        id: item.id || Math.random(),
        value: item.count || item.value || item.total || 1,
        // No children because API doesn't send them
        children: [],
      }));
      setChartData(chartItems);
    } else {
      // Show children of selected parent (these are the items returned by API with parent_id)
      const children = dataArray.filter(
        (item) => item.parent_id === selectedParentId,
      );
      const parent = allCategories.find((item) => item.id === selectedParentId);

      if (parent) {
        const chartItem = {
          name: parent.name || parent.title || "بدون نام",
          id: parent.id,
          value: parent.count || parent.value || parent.total || 0,
          children: children.map((child) => ({
            name: child.name || child.title || "بدون نام",
            id: child.id,
            value: child.count || child.value || child.total || 0,
          })),
        };
        setChartData([chartItem]);
      } else {
        // If parent not found, show all items as top-level
        const chartItems = dataArray.map((item) => ({
          name: item.name || item.title || "بدون نام",
          id: item.id || Math.random(),
          value: item.count || item.value || item.total || 1,
          children: [],
        }));
        setChartData(chartItems);
      }
    }
  };

  // Update when data changes
  useEffect(() => {
    if (apiData?.data) {
      const rawData = apiData.data;
      const dataArray = Array.isArray(rawData)
        ? rawData
        : Object.values(rawData);
      setAllCategories(dataArray);
      buildChartData(dataArray);
    }
  }, [apiData, selectedParentId]);

  // Handle search change
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);

    // If search is cleared, reset to show all data
    if (value.trim() === "") {
      setAllCategories(originalData);
      buildChartData(originalData);
    }
  };

  // Prepare data for ECharts
  const echartsData = useMemo(() => {
    if (!chartData || chartData.length === 0) {
      return [{ name: "داده‌ای وجود ندارد", value: 1 }];
    }

    // Check if all values are 0
    const hasValues = chartData.some((item) => {
      if (item.children && item.children.length > 0) {
        return item.children.some((child) => child.value > 0);
      }
      return item.value > 0;
    });

    if (!hasValues) {
      // If all values are 0, show all categories with equal size
      return chartData.slice(0, 15).map((item) => ({
        name: item.name,
        value: 1,
        children:
          item.children?.map((child) => ({
            name: child.name,
            value: 1,
          })) || [],
      }));
    }

    // Process data normally
    const processedData = chartData.map((item) => {
      const children = item.children || [];
      const totalValue = children.reduce((sum, child) => sum + child.value, 0);

      return {
        name: item.name,
        value: totalValue > 0 ? totalValue : item.value || 1,
        children: children.map((child) => ({
          name: child.name,
          value: child.value || 1,
        })),
      };
    });

    return processedData;
  }, [chartData]);

  // Get filtered data for sidebar
  const filteredData = useMemo(() => {
    if (!allCategories || allCategories.length === 0) return [];

    let items = allCategories;

    // Apply search filter to list
    if (searchQuery && searchQuery.trim() !== "") {
      const searchLower = searchQuery.toLowerCase().trim();
      items = items.filter((item) => {
        const name = (item.name || item.title || "").toLowerCase();
        return name.includes(searchLower);
      });
    }

    // If no parent selected, show items without parent
    if (!selectedParentId) {
      items = items.filter((item) => !item.parent_id);
    } else {
      // Show children of selected parent
      items = items.filter((item) => item.parent_id === selectedParentId);
    }

    return items;
  }, [allCategories, selectedParentId, searchQuery]);

  // Get parent name for breadcrumb
  const getParentName = () => {
    if (!selectedParentId) return null;
    // Find parent in allCategories
    const parent = allCategories.find((item) => item.id === selectedParentId);
    return parent?.name || parent?.title || null;
  };

  // Chart option
  const option = {
    tooltip: {
      trigger: "item",
      formatter: (params) => {
        if (params.name === "داده‌ای وجود ندارد")
          return "داده‌ای برای نمایش وجود ندارد";
        return `${params.name}: ${params.value}`;
      },
    },
    textStyle: { fontFamily: "iransans" },
    color: colors,
    series: [
      {
        type: "sunburst",
        data: echartsData,
        radius: ["0%", "90%"],
        label: {
          rotate: "radial",
          formatter: function (params) {
            if (params.name === "داده‌ای وجود ندارد")
              return "داده‌ای وجود ندارد";

            var currentValue = params.value;
            var parentValue;

            if (!selectedParentId) {
              parentValue = echartsData.reduce(function (sum, p) {
                return (
                  sum +
                  (p.children
                    ? p.children.reduce(function (s, c) {
                        return s + c.value;
                      }, 0)
                    : p.value)
                );
              }, 0);
            } else {
              var parent = echartsData[0];
              parentValue = parent
                ? parent.children
                  ? parent.children.reduce(function (s, c) {
                      return s + c.value;
                    }, 0)
                  : parent.value
                : currentValue;
            }

            if (parentValue > 0 && currentValue > 0) {
              var pct = Math.round((currentValue / parentValue) * 100);
              return "{percent|" + pct + "%}\n{name|" + params.name + "}";
            }
            return params.name;
          },
          rich: {
            percent: {
              color: "#16A6A6",
              fontFamily: "iransans",
              fontWeight: 800,
              fontSize: 7.89,
              backgroundColor: "#FFFFFF",
              borderRadius: 3.49,
              padding: [2.79, 3],
              align: "center",
              verticalAlign: "top",
              lineHeight: 15.47,
            },
            name: {
              fontSize: 10,
              padding: [12, 0, 0, 0],
              fontWeight: 800,
              color: "white",
              fontFamily: "iransans",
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
      chartRef.current.dispatchAction({
        type: "highlight",
        seriesIndex: 0,
        name,
      });
    }
  };

  const handleItemLeave = () => {
    if (chartRef.current) {
      chartRef.current.dispatchAction({ type: "downplay", seriesIndex: 0 });
    }
  };

  // Handle click on chart item - THIS WILL TRIGGER NEW API CALL WITH parent_id
  const onEvents = {
    click: (params) => {
      console.log("Chart clicked:", params);
      if (params.name && params.name !== "داده‌ای وجود ندارد") {
        // Find the clicked item in allCategories
        const clickedItem = allCategories.find(
          (item) => item.name === params.name || item.title === params.name,
        );

        if (clickedItem) {
          // Save current parent to history for back navigation
          if (selectedParentId) {
            setParentHistory([...parentHistory, selectedParentId]);
          }

          // Set the parent_id to filter and get children
          console.log(
            "Fetching children for:",
            clickedItem.name,
            "with parent_id:",
            clickedItem.id,
          );
          setSelectedParent(clickedItem.name || clickedItem.title);
          setSelectedParentId(clickedItem.id);
          setSearchQuery(""); // Clear search when drilling down
        } else {
          // If item not found in allCategories, try to find it in chartData
          const chartItem = chartData.find((item) => item.name === params.name);
          if (chartItem) {
            // Save current parent to history
            if (selectedParentId) {
              setParentHistory([...parentHistory, selectedParentId]);
            }

            // Set the parent_id to filter and get children
            console.log(
              "Fetching children for:",
              chartItem.name,
              "with parent_id:",
              chartItem.id,
            );
            setSelectedParent(chartItem.name);
            setSelectedParentId(chartItem.id);
            setSearchQuery("");
          }
        }
      }
    },
  };

  // Handle click on center button (go back to parent)
  const handleCenterClick = () => {
    if (selectedParentId) {
      // Go back to previous parent or root
      const previousParentId =
        parentHistory.length > 0
          ? parentHistory[parentHistory.length - 1]
          : null;

      if (previousParentId) {
        // Go back to previous parent
        const parent = allCategories.find(
          (item) => item.id === previousParentId,
        );
        setSelectedParent(parent?.name || null);
        setSelectedParentId(previousParentId);
        setParentHistory(parentHistory.slice(0, -1));
      } else {
        // Go back to root
        setSelectedParent(null);
        setSelectedParentId(null);
        setParentHistory([]);
      }
      setActiveItemName(null);
      setSearchQuery("");
    }
  };

  // Handle click on list item - THIS WILL TRIGGER NEW API CALL WITH parent_id
  const handleListItemClick = (item) => {
    console.log("List item clicked:", item);

    // Save current parent to history for back navigation
    if (selectedParentId) {
      setParentHistory([...parentHistory, selectedParentId]);
    }

    // Set the parent_id to filter and get children
    console.log(
      "Fetching children for:",
      item.name,
      "with parent_id:",
      item.id,
    );
    setSelectedParent(item.name || item.title);
    setSelectedParentId(item.id);
    setSearchQuery(""); // Clear search when drilling down
  };

  // Handle click on child item in list (just highlight, no API call)
  const handleChildItemClick = (child) => {
    console.log("Child item clicked:", child);
    setActiveItemName(child.name || child.title);
    if (chartRef.current) {
      chartRef.current.dispatchAction({ type: "downplay", seriesIndex: 0 });
      chartRef.current.dispatchAction({
        type: "highlight",
        seriesIndex: 0,
        name: child.name || child.title,
      });
    }
  };

  // Handle back button
  const handleBack = () => {
    if (selectedParentId) {
      const previousParentId =
        parentHistory.length > 0
          ? parentHistory[parentHistory.length - 1]
          : null;

      if (previousParentId) {
        const parent = allCategories.find(
          (item) => item.id === previousParentId,
        );
        setSelectedParent(parent?.name || null);
        setSelectedParentId(previousParentId);
        setParentHistory(parentHistory.slice(0, -1));
      } else {
        setSelectedParent(null);
        setSelectedParentId(null);
        setParentHistory([]);
      }
      setActiveItemName(null);
      setSearchQuery("");
    }
  };

  const categoryCount = filteredData.length;

  // Show loading state when fetching children
  if (isLoading && selectedParentId) {
    return (
      <Flex justify="center" align="center" h={height} w="100%">
        <Spinner size="xl" color="blue.500" />
      </Flex>
    );
  }

  if (isLoading && !originalData.length) {
    return (
      <Flex justify="center" align="center" h={height} w="100%">
        <Spinner size="xl" color="blue.500" />
      </Flex>
    );
  }

  if (error && !originalData.length) {
    return (
      <Flex justify="center" align="center" h={height} w="100%">
        <Text color="red.500">خطا در بارگذاری داده‌ها</Text>
      </Flex>
    );
  }

  if ((!allCategories || allCategories.length === 0) && !isLoading) {
    // return (
    //   <Flex justify="center" align="center" h={height} w="100%" bg="gray.50" borderRadius="xl">
    //     <Text color="gray.500">داده‌ای برای نمایش وجود ندارد</Text>
    //   </Flex>
    // );
  }

  return (
    <Flex
      gap={4}
      align="flex-start"
      flexDirection={{ base: "column", md: "row" }}
      justifyContent={"space-between"}
      w="100%"
      pt={"12px"}
    >
      <Box
        bg="white"
        borderRadius="12px"
        p="7px"
        w={{ base: "100%", md: "222px" }}
        minH={height}
      >
        <InputGroup mb={3} size="md" height="19px">
          <InputRightElement pointerEvents="none">
            <Icon boxSize={"25px"} as={CiSearch} />
          </InputRightElement>
          <Input
            placeholder="جستجو دسته بندی"
            value={searchQuery}
            onChange={handleSearchChange}
            borderRadius="8px"
            bg="#F3F3F3"
            border="none"
            _focus={{
              bg: "white",
              border: "1px solid",
              borderColor: "blue.200",
            }}
          />
        </InputGroup>

        {selectedParentId && (
          <Flex
            align="center"
            gap={2}
            mb={2}
            p="4px 8px"
            bg="blue.50"
            borderRadius="6px"
            cursor="pointer"
            onClick={handleBack}
          >
            <IoIosArrowBack />
            <Text fontSize="12px" color="blue.600" fontWeight="600">
              بازگشت به {getParentName()}
            </Text>
          </Flex>
        )}

        <VStack
          align="stretch"
          spacing={0.5}
          gap="5px"
          mt="18px"
          maxH="400px"
          overflowY="auto"
        >
          {filteredData.length > 0 ? (
            filteredData.map((item, index) => {
              const itemName = item.name || item.title || "بدون نام";
              const isSelected =
                selectedParentId === item.id || activeItemName === itemName;

              return (
                <Box
                  key={item.id || index}
                  bgColor={isSelected ? "#EBEDF84D" : "transparent"}
                  borderRadius="5px"
                >
                  <Flex
                    align="center"
                    justifyContent="space-between"
                    gap={2}
                    cursor="pointer"
                    p="6px 8px"
                    borderRadius="6px"
                    _hover={{ bg: "gray.100" }}
                    onMouseEnter={() => handleItemHover(itemName)}
                    onMouseLeave={handleItemLeave}
                    onClick={() => handleListItemClick(item)}
                    bgColor={isSelected ? "#EBEDF84D" : "transparent"}
                  >
                    <Flex align="center" gap={2}>
                      <Box
                        w="10px"
                        h="10px"
                        borderRadius="full"
                        bgColor={colors[index % colors.length]}
                      />
                      <Text
                        fontSize="13px"
                        fontWeight={isSelected ? "700" : "600"}
                        color="gray.700"
                      >
                        {itemName}
                      </Text>
                    </Flex>
                    <Text
                      as="span"
                      fontSize="11px"
                      color="gray.400"
                      lineHeight="1"
                    >
                      <IoIosArrowBack />
                    </Text>
                  </Flex>

                  {selectedParentId === item.id && (
                    <VStack
                      align="stretch"
                      pl="20px"
                      spacing={0.5}
                      mt={0.5}
                      pb="4px"
                    >
                      {allCategories
                        ?.filter((child) => child.parent_id === item.id)
                        .map((child) => {
                          const childName =
                            child.name || child.title || "بدون نام";
                          return (
                            <Flex
                              key={child.id || Math.random()}
                              align="center"
                              justify="space-between"
                              p="4px 8px"
                              borderRadius="6px"
                              cursor="pointer"
                              _hover={{ bg: "gray.50" }}
                              onMouseEnter={() => handleItemHover(childName)}
                              onMouseLeave={handleItemLeave}
                              onClick={() => handleChildItemClick(child)}
                            >
                              <Flex align="center" gap={2}>
                                <Box
                                  w="8px"
                                  h="8px"
                                  borderRadius="full"
                                  bgColor={colors[index % colors.length]}
                                />
                                <Text fontSize="12px" color="gray.600">
                                  {childName}
                                </Text>
                              </Flex>
                              <Text
                                fontSize="11px"
                                color="gray.400"
                                fontWeight="500"
                              >
                                {child.count || child.value || child.total || 0}
                              </Text>
                            </Flex>
                          );
                        })}
                    </VStack>
                  )}
                </Box>
              );
            })
          ) : (
            <Text textAlign="center" color="gray.500" fontSize="14px" py={4}>
              {searchQuery ? "نتیجه‌ای یافت نشد" : "دسته‌بندی موجود نیست"}
            </Text>
          )}
        </VStack>
      </Box>

      <Box flex="1" position="relative" w={{ base: "100%" }}>
        {echartsData &&
        echartsData.length > 0 &&
        echartsData[0].name !== "داده‌ای وجود ندارد" ? (
          <>
            <ReactECharts
              key={JSON.stringify(echartsData)}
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
              cursor={selectedParentId ? "pointer" : "default"}
              onClick={handleCenterClick}
            >
              <Text
                fontFamily="iransans"
                fontWeight="bold"
                fontSize="18px"
                color="#000"
              >
                {categoryCount}
              </Text>
              <Text fontFamily="iransans" fontSize="10px" color="gray.500">
                {selectedParentId ? "زیردسته" : "دسته"}
              </Text>
            </Box>
          </>
        ) : (
          <Flex
            justify="center"
            align="center"
            h={height}
            w="100%"
            bg="gray.50"
            borderRadius="xl"
          >
            <Text color="gray.500">داده‌ای برای نمایش وجود ندارد</Text>
          </Flex>
        )}
      </Box>
    </Flex>
  );
};

export default SunburstChart;
