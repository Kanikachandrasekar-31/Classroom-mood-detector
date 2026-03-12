import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const COLORS = ['#ffb703', '#2ec4b6', '#ff7a59', '#8ecae6', '#f4d35e', '#90be6d'];

const AnalyticsChart = ({ distribution }) => {
  const labels = distribution ? Object.keys(distribution) : [];
  const values = distribution ? Object.values(distribution) : [];

  const data = {
    labels,
    datasets: [
      {
        label: 'Classroom Mood %',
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
        labels: {
          color: '#f6f2e9'
        }
      }
    }
  };

  return (
    <div className="card">
      <h3 className="section-title">Mood Distribution</h3>
      {labels.length ? <Doughnut data={data} options={options} /> : <p>No data yet.</p>}
    </div>
  );
};

export default AnalyticsChart;
