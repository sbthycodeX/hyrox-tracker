import { useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);
import './App.css';

const STATIONS = [
  'SkiErg',
  'Sled Push',
  'Sled Pull',
  'Burpee Broad Jump',
  'Row',
  'Farmers Carry',
  'Sandbag Lunges',
  'Wall Balls',
];

function App() {
  const [workouts, setWorkouts] = useState([]);
  // Default distances for each station (km)
  const DEFAULT_DISTANCES = {
    'SkiErg': 1,
    'Sled Push': 0.05,
    'Sled Pull': 0.05,
    'Burpee Broad Jump': 0.08,
    'Row': 1,
    'Farmers Carry': 0.2,
    'Sandbag Lunges': 0.1,
    'Wall Balls': 0.1,
  };

  // Which stations should allow distance input (all except Wall Balls by default)
  const DISTANCE_INPUT_STATIONS = [
    'SkiErg', 'Sled Push', 'Sled Pull', 'Burpee Broad Jump', 'Row', 'Farmers Carry', 'Sandbag Lunges'
  ];

  const [form, setForm] = useState({ date: '', station: STATIONS[0], time: '', distance: DEFAULT_DISTANCES[STATIONS[0]], notes: '' });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Update distance when station changes
  const handleStationChange = (e) => {
    const station = e.target.value;
    setForm(f => ({ ...f, station, distance: DEFAULT_DISTANCES[station] }));
    setSelectedStation(station);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Validate mm:ss format (1 or 2 digits for minutes, 2 digits for seconds, seconds < 60)
    const timeMatch = form.time.match(/^([0-9]{1,2}):([0-5][0-9])$/);
    if (!timeMatch) {
      alert('Please enter time as mm:ss (e.g. 3:45 or 12:30, seconds must be 00-59)');
      return;
    }
    // Validate distance if relevant
    if (DISTANCE_INPUT_STATIONS.includes(form.station)) {
      const dist = parseFloat(form.distance);
      if (isNaN(dist) || dist <= 0) {
        alert('Please enter a valid distance in km.');
        return;
      }
    }
    setWorkouts([{ ...form, id: Date.now() }, ...workouts]);
    setForm({ date: '', station: STATIONS[0], time: '', distance: DEFAULT_DISTANCES[STATIONS[0]], notes: '' });
  };

  // State for selected station in progress chart
  const [selectedStation, setSelectedStation] = useState(STATIONS[0]);

  // Filter workouts for selected station
  const stationWorkouts = workouts.filter(w => w.station === selectedStation);


  // Convert mm:ss to seconds and minutes
  const timeToSeconds = (t) => {
    const [m, s] = t.split(':');
    return parseInt(m, 10) * 60 + parseInt(s, 10);
  };
  const timeToMinutes = (t) => {
    const [m, s] = t.split(':');
    return parseInt(m, 10) + parseInt(s, 10) / 60;
  };

  // Calculate pace (min/km)
  const paceForWorkout = (w) => {
    const min = timeToMinutes(w.time);
    // Use user input distance if available, else default
    const dist = DISTANCE_INPUT_STATIONS.includes(w.station) ? parseFloat(w.distance) : DEFAULT_DISTANCES[w.station] || 1;
    return (min / dist).toFixed(2);
  };

  // Prepare chart data for time (minutes)
  const timeChartData = {
    labels: stationWorkouts.map(w => w.date),
    datasets: [
      {
        label: `${selectedStation} Time (minutes)`,
        data: stationWorkouts.map(w => timeToMinutes(w.time)),
        fill: false,
        borderColor: '#d72631',
        backgroundColor: '#d72631',
        tension: 0.2,
      },
    ],
  };
  const timeChartOptions = {
    responsive: true,
    plugins: {
      legend: { display: true, position: 'top' },
      title: { display: true, text: `Time Progress for ${selectedStation}` },
    },
    scales: {
      y: {
        title: { display: true, text: 'Time (minutes)' },
        beginAtZero: true,
      },
    },
  };

  // Prepare chart data for pace (min/km)
  const paceChartData = {
    labels: stationWorkouts.map(w => w.date),
    datasets: [
      {
        label: `${selectedStation} Pace (min/km)`,
        data: stationWorkouts.map(w => paceForWorkout(w)),
        fill: false,
        borderColor: '#1e90ff',
        backgroundColor: '#1e90ff',
        tension: 0.2,
      },
    ],
  };
  const paceChartOptions = {
    responsive: true,
    plugins: {
      legend: { display: true, position: 'top' },
      title: { display: true, text: `Pace Progress for ${selectedStation}` },
    },
    scales: {
      y: {
        title: { display: true, text: 'Pace (min/km)' },
        beginAtZero: true,
      },
    },
  };

  return (
    <div className="hyrox-app">
      <h1>HYROX Progress Tracker</h1>
      <form className="workout-form" onSubmit={handleSubmit}>
        <label>
          Date:
          <input type="date" name="date" value={form.date} onChange={handleChange} required />
        </label>
        <label>
          Station:
          <select name="station" value={form.station} onChange={handleStationChange}>
            {STATIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
        {DISTANCE_INPUT_STATIONS.includes(form.station) && (
          <label>
            Distance (km):
            <input
              type="number"
              name="distance"
              value={form.distance}
              min="0.01"
              step="0.01"
              onChange={handleChange}
              required
            />
          </label>
        )}
        <label>
          Time (mm:ss):
          <input
            type="text"
            name="time"
            value={form.time}
            onChange={handleChange}
            placeholder="e.g. 3:45 or 12:30"
            required
          />
        </label>
        <label>
          Notes:
          <input type="text" name="notes" value={form.notes} onChange={handleChange} placeholder="Optional" />
        </label>
        <button type="submit">Log Workout</button>
      </form>

      <h2>Workout History</h2>
      <table className="workout-history">
        <thead>
          <tr>
            <th>Date</th>
            <th>Station</th>
            <th>Time</th>
            <th>Distance (km)</th>
            <th>Pace (min/km)</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          {workouts.length === 0 ? (
            <tr><td colSpan="5">No workouts logged yet.</td></tr>
          ) : (
            workouts.map(w => (
              <tr key={w.id}>
                <td>{w.date}</td>
                <td>{w.station}</td>
                <td>{w.time}</td>
                <td>{DISTANCE_INPUT_STATIONS.includes(w.station) ? w.distance : DEFAULT_DISTANCES[w.station]}</td>
                <td>{paceForWorkout(w)}</td>
                <td>{w.notes}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>


      <h2>Progress Chart</h2>
      <div className="progress-chart-section">
        <label>
          Select Station:
          <select value={selectedStation} onChange={e => setSelectedStation(e.target.value)}>
            {STATIONS.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
        <div className="chart-placeholder" style={{background: 'white', border: 'none', padding: 0}}>
          {stationWorkouts.length === 0 ? (
            <>No data for <b>{selectedStation}</b> yet.</>
          ) : (
            <>
              <Line data={timeChartData} options={timeChartOptions} />
              <div style={{height: 24}}></div>
              <Line data={paceChartData} options={paceChartOptions} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App
