import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Pie } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

export const PieChart = ({ data }) => {
  const labels = Object.keys(data || {});
  const values = Object.values(data || {});

  /* Enterprise-grade muted palette */
  const colors = {
    success: "#059669",    // Blue (trust)
    failed: "#DC2626",     // Red (alert)
    pending: "#D97706",    // Amber (waiting)
    refunded: "#6D28D9",   // Violet (neutral)
    completed: "#2563EB",
    reversed: "#6B7280",   // Gray (inactive)
    default: "#94A3B8",
  };

  const backgroundColors = labels.map(
    (label) => colors[label.toLowerCase()] || colors.default
  );

  const chartData = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: backgroundColors,
        borderColor: "#FFFFFF",
        borderWidth: 2,     // subtle separation
        hoverOffset: 10,    // restrained hover
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 700,
      easing: "easeOutCubic",
    },
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: "#374151",
          font: {
            family: "Inter, system-ui, sans-serif",
            size: 12,
            weight: "500",
          },
          padding: 14,
          usePointStyle: true,
          pointStyle: "circle",
        },
      },
      tooltip: {
        backgroundColor: "#111827",
        titleColor: "#F9FAFB",
        bodyColor: "#E5E7EB",
        cornerRadius: 6,
        padding: 10,
        titleFont: {
          size: 13,
          weight: "600",
        },
        bodyFont: {
          size: 12,
        },
        callbacks: {
          label: (ctx) => ` ${ctx.label}: ₹${ctx.raw}`,
        },
      },
    },
  };

  return (
    <div
      style={{
        width: "100%",
        height: "360px",
        padding: "16px",
        background: "#FFF7ED", // matches your dashboard
        borderRadius: "14px",
        border: "1px solid #FED7AA",
        boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
      }}
    >
      <Pie data={chartData} options={options} />
    </div>
  );
};
