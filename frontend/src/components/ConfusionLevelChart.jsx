import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const ConfusionLevelChart = ({ confusionPercent }) => {
  const data = {
    labels: ['Confusion'],
    datasets: [
      {
        label: 'Confusion %',
        data: [confusionPercent ?? 0],
        backgroundColor: '#ff7a59'
      }
    ]
  };

  const options = {
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: { color: '#f6f2e9' },
        grid: { color: 'rgba(255,255,255,0.1)' }
      },
      x: {
        ticks: { color: '#f6f2e9' },
        grid: { color: 'rgba(255,255,255,0.1)' }
      }
    },
    plugins: {
      legend: { labels: { color: '#f6f2e9' } }
    }
  };

  return <Bar data={data} options={options} />;
};

export default ConfusionLevelChart;
