import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import GraphsPage from './pages/GraphsPage';
import ViewAlumni from './pages/ViewAlumni';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/graphs" element={<GraphsPage />} />
      <Route path="/alumni" element={<ViewAlumni />} />
    </Routes>
  );
}

export default App;
