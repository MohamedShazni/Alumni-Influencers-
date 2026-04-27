import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';

const ViewAlumni = () => {
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlumni();
  }, []);

  const fetchAlumni = async () => {
    try {
      const token = localStorage.getItem('token');
      // Use the generic profile endpoint
      const res = await axios.get('http://localhost:5000/profile', {
        headers: { Authorization: `Bearer ${token}` }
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
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Alumni Directory</h1>
        <p className="text-slate-500 mt-1">Browse and filter alumni profiles.</p>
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
