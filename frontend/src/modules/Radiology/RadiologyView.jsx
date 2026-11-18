import React, { useState, useEffect } from 'react';
import { 
  Scan, 
  Search, 
  FileText, 
  CheckCircle2, 
  Clock, 
  Eye, 
  User,
  Plus,
  X
} from 'lucide-react';
import api from '../../services/api';

export const RadiologyView = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);

  const [findings, setFindings] = useState('');
  const [impression, setImpression] = useState('');

  const fetchRadiology = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/radiology');
      if (data.success) {
        setOrders(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRadiology();
  }, []);

  const handleOpenReport = (order) => {
    setSelectedOrder(order);
    setFindings(order.findings || 'Cardiac silhouette normal in size and contour. Lungs clear of focal consolidation or pneumothorax.');
    setImpression(order.impression || 'Normal study without acute cardiopulmonary abnormality.');
    setShowReportModal(true);
  };

  const handleSaveReport = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    try {
      const { data } = await api.post(`/radiology/${selectedOrder._id}/report`, {
        findings,
        impression,
        status: 'REPORTED'
      });
      if (data.success) {
        alert('Radiology findings & impression submitted successfully!');
        setShowReportModal(false);
        fetchRadiology();
      }
    } catch (err) {
      alert('Failed to submit radiology report');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <Scan className="w-6 h-6 text-teal-600" />
            <span>Radiology & PACS Imaging Information System (RIS)</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Digital modality worklist (X-Ray, CT, MRI, Ultrasound), DICOM accession tracking, and radiologist reporting
          </p>
        </div>
      </div>

      {/* Orders List Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">Order #</th>
                <th className="px-6 py-4">Patient Information</th>
                <th className="px-6 py-4">Modality & Study</th>
                <th className="px-6 py-4">DICOM Accession</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-slate-400">No imaging orders found.</td>
                </tr>
              ) : (
                orders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="px-6 py-4 font-black text-teal-700 dark:text-teal-400">
                      {ord.orderNumber}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900 dark:text-white">
                        {ord.patient?.firstName} {ord.patient?.lastName}
                      </p>
                      <p className="text-[11px] text-slate-400">MRN: {ord.patient?.mrn}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-800 dark:text-slate-200">{ord.studyName}</p>
                      <span className="px-2 py-0.5 rounded text-[10px] font-black bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300">
                        {ord.modality}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-600 dark:text-slate-400">
                      {ord.dicomAccessionNumber || 'ACC-PENDING'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        ord.status === 'REPORTED' || ord.status === 'VERIFIED'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}>
                        {ord.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleOpenReport(ord)}
                        className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-700 dark:bg-teal-950/40 dark:hover:bg-teal-900/60 dark:text-teal-300 border border-teal-200 dark:border-teal-800 rounded-lg text-[11px] font-bold transition"
                      >
                        {ord.status === 'REPORTED' ? 'View Report' : 'Draft Report'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Radiologist Report Drafter Modal */}
      {showReportModal && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-teal-600">
                  Radiology Examination Report
                </span>
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  {selectedOrder.studyName} ({selectedOrder.modality})
                </h2>
                <p className="text-xs text-slate-500">
                  Patient: {selectedOrder.patient?.firstName} {selectedOrder.patient?.lastName} | Accession: {selectedOrder.dicomAccessionNumber}
                </p>
              </div>
              <button onClick={() => setShowReportModal(false)} className="p-2 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveReport} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Detailed Radiological Findings *
                </label>
                <textarea
                  rows="4"
                  required
                  value={findings}
                  onChange={(e) => setFindings(e.target.value)}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Clinical Impression / Conclusion *
                </label>
                <textarea
                  rows="2"
                  required
                  value={impression}
                  onChange={(e) => setImpression(e.target.value)}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs text-slate-800 dark:text-slate-100 font-bold"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/30"
                >
                  Save & Release Radiology Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
