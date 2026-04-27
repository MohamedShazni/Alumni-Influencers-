import { Link, useNavigate } from 'react-router-dom';
import { Home, PieChart, Users, LogOut } from 'lucide-react';

const Layout = ({ children }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-white tracking-wider">ALUMNI<span className="text-blue-500">PRO</span></h1>
        </div>
        <nav className="flex-1 px-4 space-y-2 mt-4">
          <Link to="/dashboard" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
            <Home size={20} />
            <span>Dashboard</span>
          </Link>
          <Link to="/graphs" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
            <PieChart size={20} />
            <span>Analytics</span>
          </Link>
          <Link to="/alumni" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
            <Users size={20} />
            <span>Alumni Directory</span>
          </Link>
        </nav>
        <div className="p-4">
          <button onClick={handleLogout} className="flex items-center space-x-3 p-3 w-full rounded-lg text-red-400 hover:bg-slate-800 transition-colors cursor-pointer">
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
