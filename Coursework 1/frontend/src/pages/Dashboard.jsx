import { useEffect, useState } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { Users, Briefcase, Award, TrendingUp } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({ alumni: 0, jobs: 0, certifications: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        const profiles = res.data.data;
        
        let totalJobs = 0;
        let totalCerts = 0;

        profiles.forEach(p => {
          if (p.employmentHistory && p.employmentHistory.length > 0) totalJobs++;
          if (p.certifications) totalCerts += p.certifications.length;
        });

        setStats({
          alumni: profiles.length,
          jobs: totalJobs,
          certifications: totalCerts
        });
      } catch (err) {
        console.error('Failed to fetch dashboard stats', err);
      }
    };

    fetchStats();
  }, []);

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Dashboard Overview</h1>
        <p className="text-slate-500 mt-1">Welcome back. Here's what's happening today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* KPI Cards */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Alumni</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.alumni}</h3>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-emerald-100 text-emerald-600 rounded-lg">
            <Briefcase size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Employed Alumni</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.jobs}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
            <Award size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Certifications Earned</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.certifications}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-orange-100 text-orange-600 rounded-lg">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Placement Rate</p>
            <h3 className="text-2xl font-bold text-slate-800">89%</h3>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 mb-4">Recent Activity</h2>
        <div className="text-slate-500 text-sm">
          <p>Go to the Analytics page to view detailed charts and graphs about alumni career paths and skills.</p>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
