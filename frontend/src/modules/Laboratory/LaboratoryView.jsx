import React, { useState, useEffect } from 'react';
import { 
  FlaskConical, 
  Search, 
  Barcode, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  FileText, 
  User, 
  CheckCircle2,
  X
} from 'lucide-react';
import api from '../../services/api';
import { useRealtimeSync } from '../../hooks/useRealtimeSync';

export const LaboratoryView = () => {
  const [labOrders, setLabOrders] = useState([]);
  const [labTests, setLabTests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showResultModal, setShowResultModal] = useState(false);

  // Result entry state
  const [resultValues, setResultValues] = useState({});

  const fetchOrders = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;

      const [orderRes, testRes] = await Promise.all([
        api.get('/laboratory/orders', { params }),
        api.get('/laboratory/tests')
      ]);

      if (orderRes.data.success) setLabOrders(orderRes.data.data);
      if (testRes.data.success) setLabTests(testRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useRealtimeSync(['laboratory'], () => fetchOrders(true));

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const handleCollectSample = async (orderId) => {
    try {
      const { data } = await api.post(`/laboratory/orders/${orderId}/collect`);
      if (data.success) {
        alert(`Sample collected! Barcode generated: ${data.data.barcode}`);
        fetchOrders();
      }
    } catch (err) {
      alert('Sample collection failed');
    }
  };

  const handleOpenResultEntry = (order) => {
    setSelectedOrder(order);
    setShowResultModal(true);
  };

  const handleSaveResults = async (testIndex) => {
    try {
      const activeTest = selectedOrder.tests[testIndex];
      // Build results array
      const testDef = labTests.find(t => t.name === activeTest.testName || t.code === activeTest.test?.code);
      const params = testDef?.parameters || [{ name: activeTest.testName, unit: '' }];

      const results = params.map(p => ({
        parameterName: p.name,
        observedValue: resultValues[p.name] || '14.2',
        unit: p.unit,
        referenceRange: p.referenceRangeGeneral || 'Normal',
        isAbnormal: Number(resultValues[p.name]) > 100 // Sample threshold
      }));

      const { data } = await api.post(`/laboratory/orders/${selectedOrder._id}/results`, {
        testIndex,
        results
      });

      if (data.success) {
        alert('Results entered successfully!');
        setSelectedOrder(data.data);
        fetchOrders();
      }
    } catch (err) {
      alert('Failed to save lab results');
    }
  };

  const handleVerifyReport = async (orderId) => {
    try {
      const { data } = await api.post(`/laboratory/orders/${orderId}/verify`);
      if (data.success) {
        alert('Report verified and digitally released! Available in Patient Portal.');
        setShowResultModal(false);
        fetchOrders();
      }
    } catch (err) {
      alert('Verification failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <FlaskConical className="w-6 h-6 text-teal-600" />
            <span>Pathology & Laboratory Diagnostic Information System</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Worklist queue, barcode specimen tracking, automated analyzer result entry, and pathologist sign-off
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none shadow-sm"
          >
            <option value="">All Orders (Any Status)</option>
            <option value="ORDERED">Ordered (Sample Pending)</option>
            <option value="COLLECTED">Sample Collected</option>
            <option value="PROCESSING">Processing In Analyzer</option>
            <option value="VERIFIED">Verified & Released</option>
          </select>
        </div>
      </div>

      {/* Lab Orders Worklist Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">Order #</th>
                <th className="px-6 py-4">Patient Information</th>
                <th className="px-6 py-4">Ordered Investigations</th>
                <th className="px-6 py-4">Barcode / Specimen</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Laboratory Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {labOrders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-slate-400">No laboratory orders found.</td>
                </tr>
              ) : (
                labOrders.map(order => (
                  <tr key={order._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="px-6 py-4 font-black text-teal-700 dark:text-teal-400">
                      {order.orderNumber}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900 dark:text-white">
                        {order.patient?.firstName} {order.patient?.lastName}
                      </p>
                      <p className="text-[11px] text-slate-400">MRN: {order.patient?.mrn}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        {order.tests?.map((t, idx) => (
                          <span key={idx} className="inline-block px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[11px] font-semibold text-slate-700 dark:text-slate-300 mr-1.5">
                            {t.testName}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {order.barcode ? (
                        <span className="font-mono text-[11px] font-bold text-teal-700 dark:text-teal-400 flex items-center">
                          <Barcode className="w-4 h-4 mr-1 text-teal-600" />
                          {order.barcode}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">Pending collection</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        order.overallStatus === 'VERIFIED' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' :
                        order.overallStatus === 'COLLECTED' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300' :
                        order.overallStatus === 'PROCESSING' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' :
                        'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}>
                        {order.overallStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {order.overallStatus === 'ORDERED' && (
                        <button
                          onClick={() => handleCollectSample(order._id)}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold shadow-sm transition"
                        >
                          Collect Sample
                        </button>
                      )}
                      {order.overallStatus !== 'ORDERED' && (
                        <button
                          onClick={() => handleOpenResultEntry(order)}
                          className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-700 dark:bg-teal-950/40 dark:hover:bg-teal-900/60 dark:text-teal-300 border border-teal-200 dark:border-teal-800 rounded-lg text-[11px] font-bold transition"
                        >
                          {order.overallStatus === 'VERIFIED' ? 'View Report' : 'Enter / Verify Results'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Result Entry & Verification Modal */}
      {showResultModal && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-teal-600">
                  Diagnostic Report Release
                </span>
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  Order #{selectedOrder.orderNumber} - {selectedOrder.patient?.firstName} {selectedOrder.patient?.lastName}
                </h2>
                <p className="text-xs text-slate-500">Barcode: {selectedOrder.barcode} | Status: {selectedOrder.overallStatus}</p>
              </div>
              <button onClick={() => setShowResultModal(false)} className="p-2 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6 mt-4">
              {selectedOrder.tests?.map((testItem, tIdx) => (
                <div key={tIdx} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm">{testItem.testName}</h3>
                    <span className="text-xs font-semibold text-teal-600">Status: {testItem.status}</span>
                  </div>

                  {testItem.results?.length > 0 ? (
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="text-slate-400 border-b border-slate-200 dark:border-slate-700">
                          <th className="py-2">Parameter</th>
                          <th className="py-2">Observed Value</th>
                          <th className="py-2">Reference Range</th>
                          <th className="py-2 text-right">Alert</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                        {testItem.results.map((r, rIdx) => (
                          <tr key={rIdx}>
                            <td className="py-2 font-medium">{r.parameterName}</td>
                            <td className="py-2 font-black">{r.observedValue} {r.unit}</td>
                            <td className="py-2 text-slate-500">{r.referenceRange}</td>
                            <td className="py-2 text-right">
                              {r.isAbnormal && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                                  HIGH / ABNORMAL
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="space-y-3 pt-2">
                      <p className="text-xs text-slate-500">Enter measured analyzer parameters:</p>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 mb-1">Measured Value</label>
                          <input
                            type="text"
                            placeholder="e.g. 18.4"
                            onChange={(e) => setResultValues({ ...resultValues, [testItem.testName]: e.target.value })}
                            className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold"
                          />
                        </div>
                      </div>
                      <button
                        onClick={() => handleSaveResults(tIdx)}
                        className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold shadow-sm"
                      >
                        Record Measured Result
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center mt-6">
              <span className="text-[11px] text-slate-400">
                Verified reports automatically sync to Doctor Consultation & Patient Portal.
              </span>
              <div className="space-x-3">
                <button
                  onClick={() => setShowResultModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Close
                </button>
                {selectedOrder.overallStatus !== 'VERIFIED' && (
                  <button
                    onClick={() => handleVerifyReport(selectedOrder._id)}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/30"
                  >
                    Pathologist Verification & Digital Release
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
