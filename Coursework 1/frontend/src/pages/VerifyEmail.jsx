import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';

const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/auth/verifyemail/${token}`);
        setStatus('success');
        setMessage(res.data.message || 'Email verified successfully!');
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.error || 'Verification failed. Link may be invalid or expired.');
      }
    };
    verify();
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white p-4">
      <div className="bg-slate-800 p-10 rounded-2xl shadow-2xl w-full max-w-md border border-slate-700 text-center">
        {status === 'verifying' && (
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-6"></div>
            <h2 className="text-2xl font-bold">Verifying your email...</h2>
          </div>
        )}

        {status === 'success' && (
          <div className="flex flex-col items-center">
            <div className="bg-emerald-500/20 p-4 rounded-full mb-6">
              <CheckCircle className="text-emerald-500 w-12 h-12" />
            </div>
            <h2 className="text-3xl font-bold mb-4">Verified!</h2>
            <p className="text-slate-400 mb-8">{message}</p>
            <Link to="/" className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2">
              Go to Login <ArrowRight size={18} />
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div className="flex flex-col items-center">
            <div className="bg-rose-500/20 p-4 rounded-full mb-6">
              <AlertCircle className="text-rose-500 w-12 h-12" />
            </div>
            <h2 className="text-3xl font-bold mb-4">Oops!</h2>
            <p className="text-slate-400 mb-8">{message}</p>
            <Link to="/" className="text-blue-400 hover:text-blue-300 font-medium">
              Back to registration
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
