// import React from "react";
// import Chart from "react-apexcharts";

// export const LineChart = ({ data }) => {
//   const labels = data?.map(item => item.month || item.month_name) ?? [];
//   const dataset = data?.map(item => Number(item.count || item.total) || 0) ?? [];

//   const options = {
//     chart: {
//       type: "area",
//       toolbar: { show: false },
//       animations: {
//         enabled: true,
//         easing: "easeinout",
//         speed: 900,
//       },
//       foreColor: "#5A3A2A",
//     },

//     colors: ["#C8A45D"], // Gold line

//     stroke: {
//       curve: "smooth",
//       width: 3,
//     },

//     fill: {
//       type: "gradient",
//       gradient: {
//         shade: "light",
//         type: "vertical",
//         opacityFrom: 0.25,
//         opacityTo: 0,
//         stops: [0, 80, 100],
//         colorStops: [
//           {
//             offset: 0,
//             color: "rgba(200,164,93,0.25)", // soft gold
//             opacity: 0.25,
//           },
//           {
//             offset: 100,
//             color: "rgba(200,164,93,0.05)",
//             opacity: 0,
//           },
//         ],
//       },
//     },

//     xaxis: {
//       categories: labels,
//       labels: {
//         style: {
//           colors: "#5A3A2A",
//           fontSize: "13px",
//         },
//       },
//       axisBorder: { color: "rgba(200,164,93,0.3)" },
//       axisTicks: { color: "rgba(200,164,93,0.3)" },
//     },

//     yaxis: {
//       labels: {
//         style: {
//           colors: "#5A3A2A",
//           fontSize: "13px",
//         },
//       },
//     },

//     grid: {
//       borderColor: "rgba(200,164,93,0.1)",
//     },

//     tooltip: {
//       theme: "light",
//       style: { fontFamily: "Inter, sans-serif" },
//       fillSeriesColor: false,
//       marker: { show: false },
//       x: { show: true },
//     },

//     legend: {
//       show: true,
//       position: "bottom",
//       labels: { colors: "#5A3A2A" },
//     },
//   };

//   const series = [
//     {
//       name: "Monthly Orders",
//       data: dataset,
//     },
//   ];

//   return (
//     <div className="w-full h-[300px] bg-[#FFF7EF] rounded-xl p-4 md:p-6 shadow-md">
//       <Chart options={options} series={series} type="area" height="100%" />
//     </div>
//   );
// };
// import React from "react";
// import Chart from "react-apexcharts";

// export const LineChart = ({ data }) => {
//   if (!data || !data.length) return null;

//   // Extract labels (months) and datasets

//   const labels = data.map(item => item.month);
// const payinData = data.map(item => item.payin);
// const payoutData = data.map(item => item.payout);

// // const series = [
// //   { name: "Payin", data: payinData },
// //   { name: "Payout", data: payoutData },
// // ];

//   // const labels = data.map(item => item.month_name || item.month);

//   // const payinData = data.map(item => Number(item.payin_count || 0));
//   // const payoutData = data.map(item => Number(item.payout_count || 0));

//   const options = {
//     chart: {
//       type: "area",
//       toolbar: { show: false },
//       animations: {
//         enabled: true,
//         easing: "easeinout",
//         speed: 900,
//       },
//       foreColor: "#5A3A2A",
//     },
//     colors: ["#72C27F", "#D96C63"], // Payin: green, Payout: red
//     stroke: {
//       curve: "smooth",
//       width: 3,
//     },
//     fill: {
//       type: "gradient",
//       gradient: {
//         shadeIntensity: 1,
//         type: "vertical",
//         opacityFrom: 0.3,
//         opacityTo: 0,
//         stops: [0, 80, 100],
//       },
//     },
//     xaxis: {
//       categories: labels,
//       labels: {
//         style: { colors: "#5A3A2A", fontSize: "13px" },
//       },
//       axisBorder: { color: "rgba(0,0,0,0.1)" },
//       axisTicks: { color: "rgba(0,0,0,0.1)" },
//     },
//     yaxis: {
//       labels: { style: { colors: "#5A3A2A", fontSize: "13px" } },
//     },
//     grid: {
//       borderColor: "rgba(0,0,0,0.05)",
//       row: { colors: ["transparent"], opacity: 0.5 },
//     },
//     tooltip: {
//       theme: "light",
//       style: { fontFamily: "Inter, sans-serif" },
//       x: { show: true },
//     },
//     legend: {
//       show: true,
//       position: "bottom",
//       labels: { colors: "#5A3A2A" },
//     },
//     markers: {
//       size: 5,
//       hover: { size: 7 },
//     },
//   };

//   const series = [
//     { name: "Payin", data: payinData },
//     { name: "Payout", data: payoutData },
//   ];

//   return (
//     <div className="w-full h-[300px] md:h-[350px] bg-[#FFF7EF] rounded-xl p-4 md:p-6 shadow-md">
//       <Chart options={options} series={series} type="area" height="100%" />
//     </div>
//   );
// };


// import React from "react";
// import Chart from "react-apexcharts";

// export const LineChart = ({ data }) => {
//   if (!data || !data.length) return null;

//   const labels = data.map(item => item.month);
//   const payinData = data.map(item => Number(item.payin) || 0);
//   const payoutData = data.map(item => Number(item.payout) || 0);

//   const options = {
//     chart: { type: "line", toolbar: { show: false }, animations: { enabled: true, easing: "easeinout", speed: 900 }, foreColor: "#5A3A2A" },
//     stroke: { curve: "smooth", width: 3 },
//     colors: ["#72C27F", "#D96C63"],
//     markers: { size: 6, hover: { size: 8 } },
//     tooltip: { shared: true, intersect: false, theme: "light", y: { formatter: val => `${val.toLocaleString()}` } },
//     xaxis: { categories: labels, axisBorder: { color: "rgba(0,0,0,0.1)" }, axisTicks: { color: "rgba(0,0,0,0.1)" }, labels: { style: { colors: "#5A3A2A", fontSize: "13px" } } },
//     yaxis: { labels: { style: { colors: "#5A3A2A", fontSize: "13px" }, formatter: val => `${val.toLocaleString()}` } },
//     grid: { borderColor: "rgba(0,0,0,0.05)", row: { colors: ["transparent", "#FFF7EF"], opacity: 0.3 } },
//     legend: { show: true, position: "bottom", labels: { colors: "#5A3A2A" } },
//   };

//   const series = [
//     { name: "Payin", data: payinData },
//     { name: "Payout", data: payoutData },
//   ];

//   return (
//     <div className="w-full h-[320px] md:h-[380px] bg-[#FFF7EF] rounded-xl p-4 md:p-6 shadow-md">
//       <Chart options={options} series={series} type="line" height="100%" />
//     </div>
//   );
// };

import React from "react";
import Chart from "react-apexcharts";

export const LineChart = ({ data }) => {
  if (!data || !data.length) return null;

  const labels = data.map(item => item.month);
  const payinData = data.map(item => Number(item.payin) || 0);
  const payoutData = data.map(item => Number(item.payout) || 0);

  const options = {
    chart: {
      type: "area",
      background: "#FFF7ED",
      toolbar: { show: false },
      zoom: { enabled: false },
      animations: {
        enabled: true,
        easing: "easeinout",
        speed: 800,
      },
      fontFamily: "Inter, system-ui, sans-serif",
      foreColor: "#6B7280",
    },

    colors: ["#2563EB", "#60A5FA"],

    stroke: {
      curve: "smooth",
      width: 3,
    },

    fill: {
      type: "gradient",
      gradient: {
        shade: "light",
        type: "vertical",
        shadeIntensity: 0.3,
        opacityFrom: 0.3,
        opacityTo: 0.05,
        stops: [0, 90, 100],
      },
    },

    markers: {
      size: 4,
      hover: { size: 6 },
      strokeWidth: 2,
      strokeColors: "#ffffff",
    },

    dataLabels: { enabled: false },

    tooltip: {
      shared: true,
      intersect: false,
      theme: "light",
      y: {
        formatter: val =>
          `₹${val.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`,
      },
    },

    grid: {
      borderColor: "#E8D8B8",
      strokeDashArray: 4,
      padding: { left: 10, right: 10 },
    },

    xaxis: {
      categories: labels,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { fontSize: "12px", colors: "#6B7280" } },
    },

    yaxis: {
      labels: {
        formatter: val =>
          `₹${val.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`,
        style: { fontSize: "12px", colors: "#6B7280" },
      },
    },

    legend: {
      position: "top",
      horizontalAlign: "right",
      markers: { radius: 12 },
      labels: { colors: "#374151" },
    },
  };

  const series = [
    { name: "Payin", data: payinData },
    { name: "Payout", data: payoutData },
  ];

  return (
    <div className="w-full h-[320px] md:h-[380px] bg-[#FFF7ED] rounded-2xl border border-[#F5D9A6] p-4 md:p-6 shadow-sm">
      <Chart options={options} series={series} type="area" height="100%" />
    </div>
  );
};
