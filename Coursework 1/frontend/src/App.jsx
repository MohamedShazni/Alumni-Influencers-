import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import GraphsPage from './pages/GraphsPage';
import ViewAlumni from './pages/ViewAlumni';
import EditProfile from './pages/EditProfile';
import BiddingPage from './pages/BiddingPage';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import VerifyEmail from './pages/VerifyEmail';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/graphs" element={<GraphsPage />} />
      <Route path="/alumni" element={<ViewAlumni />} />
      <Route path="/edit-profile" element={<EditProfile />} />
      <Route path="/bidding" element={<BiddingPage />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="/verify-email/:token" element={<VerifyEmail />} />
    </Routes>
  );
}

export default App;
