import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Home, PieChart, Users, LogOut, UserCircle, Gavel } from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [userData, setUserData] = useState({ name: 'Loading...', role: '' });
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const res = await axios.get('http://localhost:5000/profile/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data && res.data.data && res.data.data.user) {
          setUserData(res.data.data.user);
        }
      } catch (err) {
        console.error('Failed to fetch user data', err);
      }
    };
    fetchProfile();
  }, []);

  const handleLogout = () => {
    setIsLoggingOut(true);
    setTimeout(() => {
      localStorage.removeItem('token');
      navigate('/');
    }, 2000);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {isLoggingOut && (
        <div className="fixed inset-0 bg-slate-900/80 z-50 flex flex-col items-center justify-center backdrop-blur-sm">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <h2 className="text-xl font-bold text-white tracking-wider animate-pulse">LOGGING OUT...</h2>
        </div>
      )}
      <div className="flex h-screen bg-slate-50">
        {/* Sidebar */}
        <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col">
          <div className="p-6">
            <h1 className="text-2xl font-bold text-white tracking-wider">ALUMNI<span className="text-blue-500">PRO</span></h1>
          </div>
          <nav className="flex-1 px-4 space-y-2 mt-4">
            <Link to="/dashboard" className={`flex items-center space-x-3 p-3 rounded-lg hover:bg-slate-800 hover:text-white transition-colors ${isActive('/dashboard') ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}`}>
              <Home size={20} />
              <span>Dashboard</span>
            </Link>
            <Link to="/graphs" className={`flex items-center space-x-3 p-3 rounded-lg hover:bg-slate-800 hover:text-white transition-colors ${isActive('/graphs') ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}`}>
              <PieChart size={20} />
              <span>Analytics</span>
            </Link>
            <Link to="/alumni" className={`flex items-center space-x-3 p-3 rounded-lg hover:bg-slate-800 hover:text-white transition-colors ${isActive('/alumni') ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}`}>
              <Users size={20} />
              <span>Alumni Directory</span>
            </Link>
            <Link to="/bidding" className={`flex items-center space-x-3 p-3 rounded-lg hover:bg-slate-800 hover:text-white transition-colors ${isActive('/bidding') ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}`}>
              <Gavel size={20} />
              <span>Alumni Bidding</span>
            </Link>
            <Link to="/edit-profile" className={`flex items-center space-x-3 p-3 rounded-lg hover:bg-slate-800 hover:text-white transition-colors ${isActive('/edit-profile') ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}`}>
              <UserCircle size={20} />
              <span>Edit Profile</span>
            </Link>
          </nav>
          <div className="p-4 bg-gray-800 border-t border-gray">
            <div className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center space-x-3">
                <UserCircle size={28} className="text-gray-500 hover:animate-pulse" />
                <div className="flex flex-col">
                  <span className="text-sm font-semibold truncate">{userData.name}</span>
                  <span className="text-sm text-gray-400 capitalize">{userData.role}</span>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-gray-800 rounded-lg transition-colors duration-200 cursor-pointer"
                title="Logout"
              >
                <LogOut size={20} className={'hover:text-red-500 hover:animate-pulse'} />
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            {children}
          </div>
        </main>
      </div>
    </>
  );
};

export default Layout;
