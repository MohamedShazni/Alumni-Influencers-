import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { Gavel, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';

const BiddingPage = () => {
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState('');
  const [currentBid, setCurrentBid] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchBidStatus();
  }, []);

  const fetchBidStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/bid/status', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setCurrentBid(res.data.data);
        setFeedback(res.data.feedback);
      }
    } catch (err) {
      if (err.response && err.response.status !== 404) {
        console.error('Failed to fetch bid status', err);
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceBid = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const url = 'http://localhost:5000/bid';
      const method = currentBid ? 'put' : 'post';

      const res = await axios[method](url, { amount: Number(bidAmount) }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        setCurrentBid(res.data.data);
        setFeedback(res.data.feedback);
        setBidAmount('');
        alert(`Bid ${currentBid ? 'updated' : 'placed'} successfully! You are currently ${res.data.feedback}.`);
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to place bid');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
          Alumni Blind Bidding System
        </h1>
        <p className="text-slate-500 mt-1">Participate in the daily auction to become the "Alumni of the Day."</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Bidding Area */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Place Your Daily Bid</h2>

            {loading ? (
              <div className="py-10 text-center text-slate-400">Loading bidding status...</div>
            ) : (
              <form onSubmit={handlePlaceBid} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    {currentBid ? 'Increase Your Bid Amount ($)' : 'Bid Amount ($)'}
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                    <input
                      type="number"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      placeholder={currentBid ? `Currently bidded: ${currentBid.amount}` : "Enter amount"}
                      className="w-full pl-8 p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-bold text-lg"
                      required
                      min={currentBid ? currentBid.amount + 1 : 1}
                    />
                  </div>
                  {currentBid && (
                    <p className="text-xs text-slate-400 mt-2">
                      Your current bid is <strong>${currentBid.amount}</strong>. You must enter a higher amount to update.
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-lg shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
                >
                  <Gavel size={20} />
                  {submitting ? 'Processing...' : (currentBid ? 'Increase Bid' : 'Place Blind Bid')}
                </button>
              </form>
            )}
          </div>

          {/* Status Indicator */}
          {!loading && currentBid && (
            <div className={`p-6 rounded-2xl border flex items-center justify-between ${feedback === 'Winning'
              ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
              : 'bg-rose-50 border-rose-100 text-rose-800'
              }`}>
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl ${feedback === 'Winning' ? 'bg-emerald-500' : 'bg-rose-500'} text-white shadow-lg`}>
                  {feedback === 'Winning' ? <CheckCircle size={24} /> : <AlertTriangle size={24} />}
                </div>
                <div>
                  <h3 className="text-lg font-bold">You are currently {feedback}!</h3>
                  <p className="text-sm opacity-80">
                    {feedback === 'Winning'
                      ? 'Maintain your lead to become the Alumni of the Day.'
                      : 'Someone has placed a higher bid. Increase yours to win!'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase font-bold tracking-wider opacity-60">Your Bid</p>
                <p className="text-2xl font-black">${currentBid.amount}</p>
              </div>
            </div>
          )}
        </div>

        {/* Info / Rules */}
        <div className="space-y-6">
          <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-xl overflow-hidden relative">
            <TrendingUp className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10 rotate-12" />
            <h3 className="text-lg font-bold mb-4 relative z-10">Bidding Rules</h3>
            <ul className="space-y-4 text-sm text-slate-300 relative z-10">
              <li className="flex gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                <span>Bids are **blind**; you cannot see what others have bidded.</span>
              </li>
              <li className="flex gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                <span>The highest bidder at midnight becomes the "Alumni of the Day."</span>
              </li>
              <li className="flex gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                <span>Maximum 3 wins per month (4 if you attended recent university events).</span>
              </li>
              <li className="flex gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                <span>You can increase your bid at any time before the day ends.</span>
              </li>
            </ul>
          </div>

          <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
            <h3 className="text-sm font-bold text-blue-900 mb-2">Why Bid?</h3>
            <p className="text-xs text-blue-700 leading-relaxed">
              Winning "Alumni of the Day" puts your profile on the main homepage and feature list,
              giving you massive visibility to other alumni, students, and potential employers.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default BiddingPage;
