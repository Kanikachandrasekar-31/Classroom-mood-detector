import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend);

const MOOD_KEYS = ['engaged', 'attentive', 'understood'];

const toLabel = (isoString) => {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const computeEngagement = (bucket) => {
  const total = Object.values(bucket)
    .filter((value) => typeof value === 'number')
    .reduce((sum, value) => sum + value, 0);

  if (!total) return 0;

  const engagedTotal = MOOD_KEYS.reduce((sum, key) => sum + (bucket[key] || 0), 0);
  return Math.round((engagedTotal / total) * 1000) / 10;
};

const EngagementTrendChart = ({ timeline }) => {
  const labels = timeline?.map((bucket) => toLabel(bucket.time)) || [];
  const dataPoints = timeline?.map((bucket) => computeEngagement(bucket)) || [];

  const data = {
    labels,
    datasets: [
      {
        label: 'Engagement %',
        data: dataPoints,
        borderColor: '#2ec4b6',
        backgroundColor: 'rgba(46, 196, 182, 0.3)',
        tension: 0.35,
        fill: true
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

  return labels.length ? <Line data={data} options={options} /> : <p>No timeline data yet.</p>;
};

export default EngagementTrendChart;
