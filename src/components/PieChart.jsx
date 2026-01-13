import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Pie } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

export const PieChart = ({ data }) => {
  const labels = Object.keys(data || {});
  const values = Object.values(data || {});

  // Modern, flat, distinct status colors
  const statusColors = {
    success: "#72C27F", // soft green
    initiated: "#6AB7D6", // muted sky blue
    pending: "#E8B679", // soft caramel (tiny gold hint)
    refunded: "#B58BB2", // muted mauve
    failed: "#D96C63", // warm soft red
    other: "#8C6E63", // earthy taupe
  };

  const backgroundColors = labels.map(
    (status) => statusColors[status.toLowerCase()] || "#FFD700"
  );

  const chartData = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: backgroundColors,
        borderColor: "#FFF7EF", // subtle border, keeps slices continuous
        borderWidth: 1, // thin to avoid broken effect
        hoverOffset: 20, // smooth hover pop
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: true,
        position: "bottom",
        labels: {
          color: "#5A3A2A",
          font: { size: 14, family: "Inter, sans-serif" },
        },
      },
      tooltip: {
        enabled: true,
        backgroundColor: "rgba(0,0,0,0.85)",
        titleColor: "#FFD700",
        bodyColor: "#fff",
        titleFont: { family: "Inter, sans-serif", weight: "bold" },
        bodyFont: { family: "Inter, sans-serif" },
      },
    },
    animation: {
      animateRotate: true,
      animateScale: true,
    },
  };

  return <Pie data={chartData} options={options} />;
};
