import React from "react";
import Chart from "react-apexcharts";

export const LineChart = ({ data }) => {
  const labels = data?.map(item => item.month || item.month_name) ?? [];
  const dataset = data?.map(item => Number(item.count || item.total) || 0) ?? [];

  const options = {
    chart: {
      type: "area",
      toolbar: { show: false },
      animations: {
        enabled: true,
        easing: "easeinout",
        speed: 900,
      },
      foreColor: "#5A3A2A",
    },

    colors: ["#C8A45D"], // Gold line

    stroke: {
      curve: "smooth",
      width: 3,
    },

    fill: {
      type: "gradient",
      gradient: {
        shade: "light",
        type: "vertical",
        opacityFrom: 0.25,
        opacityTo: 0,
        stops: [0, 80, 100],
        colorStops: [
          {
            offset: 0,
            color: "rgba(200,164,93,0.25)", // soft gold
            opacity: 0.25,
          },
          {
            offset: 100,
            color: "rgba(200,164,93,0.05)",
            opacity: 0,
          },
        ],
      },
    },

    xaxis: {
      categories: labels,
      labels: {
        style: {
          colors: "#5A3A2A",
          fontSize: "13px",
        },
      },
      axisBorder: { color: "rgba(200,164,93,0.3)" },
      axisTicks: { color: "rgba(200,164,93,0.3)" },
    },

    yaxis: {
      labels: {
        style: {
          colors: "#5A3A2A",
          fontSize: "13px",
        },
      },
    },

    grid: {
      borderColor: "rgba(200,164,93,0.1)",
    },

    tooltip: {
      theme: "light",
      style: { fontFamily: "Inter, sans-serif" },
      fillSeriesColor: false,
      marker: { show: false },
      x: { show: true },
    },

    legend: {
      show: true,
      position: "bottom",
      labels: { colors: "#5A3A2A" },
    },
  };

  const series = [
    {
      name: "Monthly Orders",
      data: dataset,
    },
  ];

  return (
    <div className="w-full h-[300px] bg-[#FFF7EF] rounded-xl p-4 md:p-6 shadow-md">
      <Chart options={options} series={series} type="area" height="100%" />
    </div>
  );
};
