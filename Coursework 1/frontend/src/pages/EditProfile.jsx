import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { Save, Plus, Trash2, Upload } from 'lucide-react';

const EditProfile = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    bio: '',
    linkedInUrl: '',
    industrySector: '',
    location: '',
    skills: '',
    degrees: [],
    certifications: [],
    licences: [],
    courses: [],
    employmentHistory: []
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/profile/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data && res.data.data) {
        const data = res.data.data;
        setFormData({
          bio: data.bio || '',
          linkedInUrl: data.linkedInUrl || '',
          industrySector: data.industrySector || '',
          location: data.location || '',
          skills: data.skills ? data.skills.join(', ') : '',
          degrees: data.degrees || [],
          certifications: data.certifications || [],
          licences: data.licences || [],
          courses: data.courses || [],
          employmentHistory: data.employmentHistory || []
        });
        if (data.profileImageUrl && data.profileImageUrl !== 'default.jpg') {
          setPreviewImage(`http://localhost:5000${data.profileImageUrl}`);
        }
      }
    } catch (err) {
      console.error('Failed to fetch profile', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleArrayChange = (e, index, arrayName, fieldName) => {
    const newArray = [...formData[arrayName]];
    newArray[index][fieldName] = e.target.value;
    setFormData({ ...formData, [arrayName]: newArray });
  };

  const addArrayItem = (arrayName, emptyObject) => {
    setFormData({ ...formData, [arrayName]: [...formData[arrayName], emptyObject] });
  };

  const removeArrayItem = (index, arrayName) => {
    const newArray = [...formData[arrayName]];
    newArray.splice(index, 1);
    setFormData({ ...formData, [arrayName]: newArray });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = localStorage.getItem('token');

      // Upload image first if exists
      if (imageFile) {
        const imgData = new FormData();
        imgData.append('image', imageFile);
        await axios.post('http://localhost:5000/profile/upload-image', imgData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
      }

      // Format skills back to array
      const skillsArray = formData.skills.split(',').map(s => s.trim()).filter(s => s !== '');

      const payload = {
        ...formData,
        skills: skillsArray
      };

      await axios.post('http://localhost:5000/profile', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert('Profile updated successfully!');
      fetchProfile(); // reload to get updated image url and data
    } catch (err) {
      console.error(err);
      alert('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Layout><div className="p-8 text-slate-500">Loading profile...</div></Layout>;

  return (
    <Layout>
      <div className=" mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Edit Profile</h1>
          <p className="text-slate-500 mt-1">Update your professional information and portfolio.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">

          {/* Basic Info & Image */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-8">
            <div className="flex flex-col items-center space-y-4">
              <div className="w-32 h-32 rounded-full border-4 border-blue-50 overflow-hidden bg-slate-100 flex items-center justify-center">
                {previewImage ? (
                  <img src={previewImage} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-slate-400">No Image</span>
                )}
              </div>
              <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2">
                <Upload size={16} />
                <span>Upload Photo</span>
                <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
              </label>
            </div>

            <div className="flex-1 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Bio</label>
                <textarea name="bio" value={formData.bio} onChange={handleInputChange} rows="3" className="w-full p-3 border border-slate-200 rounded-lg outline-none focus:border-blue-500"></textarea>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">LinkedIn URL</label>
                <input type="url" name="linkedInUrl" value={formData.linkedInUrl} onChange={handleInputChange} placeholder="https://linkedin.com/in/username" className="w-full p-3 border border-slate-200 rounded-lg outline-none focus:border-blue-500" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Location</label>
                  <input type="text" name="location" value={formData.location} onChange={handleInputChange} className="w-full p-3 border border-slate-200 rounded-lg outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Industry Sector</label>
                  <select name="industrySector" value={formData.industrySector} onChange={handleInputChange} className="w-full p-3 border border-slate-200 rounded-lg outline-none focus:border-blue-500 bg-white">
                    <option value="">Select Industry</option>
                    <option value="Technology">Technology</option>
                    <option value="Finance">Finance</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Education">Education</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Skills (comma separated)</label>
                <input type="text" name="skills" value={formData.skills} onChange={handleInputChange} placeholder="React, Node.js, Project Management" className="w-full p-3 border border-slate-200 rounded-lg outline-none focus:border-blue-500" />
              </div>
            </div>
          </div>

          {/* Degrees Section */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-slate-800">Degrees</h3>
              <button type="button" onClick={() => addArrayItem('degrees', { title: '', institution: '', completionDate: '' })} className="text-blue-600 hover:text-blue-700 flex items-center space-x-1 text-sm font-medium cursor-pointer">
                <Plus size={16} /> <span>Add Degree</span>
              </button>
            </div>
            <div className="space-y-4">
              {formData.degrees.map((deg, index) => (
                <div key={index} className="flex flex-col md:flex-row gap-4 items-start border border-slate-100 p-4 rounded-lg bg-slate-50">
                  <input type="text" placeholder="Degree Title" value={deg.title || ''} onChange={(e) => handleArrayChange(e, index, 'degrees', 'title')} className="flex-1 p-2 border border-slate-200 rounded outline-none focus:border-blue-500" />
                  <input type="text" placeholder="Institution" value={deg.institution || ''} onChange={(e) => handleArrayChange(e, index, 'degrees', 'institution')} className="flex-1 p-2 border border-slate-200 rounded outline-none focus:border-blue-500" />
                  <input type="date" value={deg.completionDate ? deg.completionDate.split('T')[0] : ''} onChange={(e) => handleArrayChange(e, index, 'degrees', 'completionDate')} className="p-2 border border-slate-200 rounded outline-none focus:border-blue-500" />
                  <button type="button" onClick={() => removeArrayItem(index, 'degrees')} className="p-2 text-red-500 hover:bg-red-50 rounded cursor-pointer">
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Certifications Section */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-slate-800">Certifications</h3>
              <button type="button" onClick={() => addArrayItem('certifications', { title: '', issuer: '', completionDate: '' })} className="text-blue-600 hover:text-blue-700 flex items-center space-x-1 text-sm font-medium cursor-pointer">
                <Plus size={16} /> <span>Add Certification</span>
              </button>
            </div>
            <div className="space-y-4">
              {formData.certifications.map((cert, index) => (
                <div key={index} className="flex flex-col md:flex-row gap-4 items-start border border-slate-100 p-4 rounded-lg bg-slate-50">
                  <input type="text" placeholder="Certification Title" value={cert.title || ''} onChange={(e) => handleArrayChange(e, index, 'certifications', 'title')} className="flex-1 p-2 border border-slate-200 rounded outline-none focus:border-blue-500" />
                  <input type="text" placeholder="Issuer" value={cert.issuer || ''} onChange={(e) => handleArrayChange(e, index, 'certifications', 'issuer')} className="flex-1 p-2 border border-slate-200 rounded outline-none focus:border-blue-500" />
                  <input type="date" value={cert.completionDate ? cert.completionDate.split('T')[0] : ''} onChange={(e) => handleArrayChange(e, index, 'certifications', 'completionDate')} className="p-2 border border-slate-200 rounded outline-none focus:border-blue-500" />
                  <button type="button" onClick={() => removeArrayItem(index, 'certifications')} className="p-2 text-red-500 hover:bg-red-50 rounded cursor-pointer">
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Employment History Section */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-slate-800">Employment History</h3>
              <button type="button" onClick={() => addArrayItem('employmentHistory', { company: '', role: '', startDate: '', endDate: '' })} className="text-blue-600 hover:text-blue-700 flex items-center space-x-1 text-sm font-medium cursor-pointer">
                <Plus size={16} /> <span>Add Job</span>
              </button>
            </div>
            <div className="space-y-4">
              {formData.employmentHistory.map((job, index) => (
                <div key={index} className="flex flex-col md:flex-row gap-4 items-start border border-slate-100 p-4 rounded-lg bg-slate-50">
                  <input type="text" placeholder="Company" value={job.company || ''} onChange={(e) => handleArrayChange(e, index, 'employmentHistory', 'company')} className="flex-1 p-2 border border-slate-200 rounded outline-none focus:border-blue-500" />
                  <input type="text" placeholder="Role" value={job.role || ''} onChange={(e) => handleArrayChange(e, index, 'employmentHistory', 'role')} className="flex-1 p-2 border border-slate-200 rounded outline-none focus:border-blue-500" />
                  <button type="button" onClick={() => removeArrayItem(index, 'employmentHistory')} className="p-2 text-red-500 hover:bg-red-50 rounded cursor-pointer">
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-bold flex items-center space-x-2 transition-colors disabled:opacity-70 cursor-pointer">
              <Save size={20} />
              <span>{saving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>

        </form>
      </div>
    </Layout>
  );
};

export default EditProfile;
