import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const COLORS = ['#ffb703', '#2ec4b6', '#ff7a59', '#8ecae6', '#f4d35e', '#90be6d'];

const EmotionDistributionChart = ({ distribution }) => {
  const labels = distribution ? Object.keys(distribution) : [];
  const values = distribution ? Object.values(distribution) : [];

  const data = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: COLORS,
        borderWidth: 0
      }
    ]
  };

  const options = {
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: '#f6f2e9' }
      }
    }
  };

  return labels.length ? <Pie data={data} options={options} /> : <p>No data yet.</p>;
};

export default EmotionDistributionChart;
