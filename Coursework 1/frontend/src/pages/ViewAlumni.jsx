import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';

const ViewAlumni = () => {
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filter States
  const [programme, setProgramme] = useState('');
  const [graduationDate, setGraduationDate] = useState('');
  const [industrySector, setIndustrySector] = useState('');

  useEffect(() => {
    fetchAlumni();
  }, [programme, graduationDate, industrySector]);

  const fetchAlumni = async () => {
    try {
      const token = localStorage.getItem('token');
      // Use the generic profile endpoint with query params
      const res = await axios.get('http://localhost:5000/profile', {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          programme: programme || undefined,
          graduationDate: graduationDate || undefined,
          industrySector: industrySector || undefined
        }
      });
      setAlumni(res.data.data);
    } catch (err) {
      console.error('Failed to fetch alumni', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Alumni Directory</h1>
          <p className="text-slate-500 mt-1">Browse and filter alumni profiles.</p>
        </div>
      </div>

      {/* Filters Section */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-6 flex space-x-4">
        <div className="flex-1">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Programme</label>
          <input 
            type="text" 
            placeholder="e.g. Computer Science" 
            className="w-full p-2 border border-slate-200 rounded outline-none focus:border-blue-500"
            value={programme}
            onChange={(e) => setProgramme(e.target.value)}
          />
        </div>
        <div className="flex-1">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Graduation Year</label>
          <input 
            type="number" 
            placeholder="e.g. 2023" 
            className="w-full p-2 border border-slate-200 rounded outline-none focus:border-blue-500"
            value={graduationDate}
            onChange={(e) => setGraduationDate(e.target.value)}
          />
        </div>
        <div className="flex-1">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Industry Sector</label>
          <select 
            className="w-full p-2 border border-slate-200 rounded outline-none focus:border-blue-500 bg-white"
            value={industrySector}
            onChange={(e) => setIndustrySector(e.target.value)}
          >
            <option value="">All Sectors</option>
            <option value="Technology">Technology</option>
            <option value="Finance">Finance</option>
            <option value="Healthcare">Healthcare</option>
            <option value="Education">Education</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading alumni data...</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-100">
                <th className="p-4 font-medium">Name</th>
                <th className="p-4 font-medium">Industry Sector</th>
                <th className="p-4 font-medium">Location</th>
                <th className="p-4 font-medium">Degree</th>
              </tr>
            </thead>
            <tbody>
              {alumni.map((profile) => (
                <tr key={profile._id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="p-4 font-medium text-slate-800">{profile.user?.name || 'Unknown User'}</td>
                  <td className="p-4 text-slate-600">{profile.industrySector || 'N/A'}</td>
                  <td className="p-4 text-slate-600">{profile.location || 'N/A'}</td>
                  <td className="p-4 text-slate-600">
                    {profile.degrees?.length > 0 ? profile.degrees[0].title : 'N/A'}
                  </td>
                </tr>
              ))}
              {alumni.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-slate-500">No alumni found.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
};

export default ViewAlumni;
