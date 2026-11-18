import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Download, 
  Calendar, 
  TrendingUp, 
  DollarSign, 
  BedDouble, 
  Users, 
  Printer,
  FileSpreadsheet
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import api from '../../services/api';

export const ReportsView = () => {
  const [stats, setStats] = useState(null);
  const [deptRevenue, setDeptRevenue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      try {
        const [sumRes, revRes] = await Promise.all([
          api.get('/reports/dashboard-summary'),
          api.get('/reports/department-revenue')
        ]);
        if (sumRes.data.success) setStats(sumRes.data.data);
        if (revRes.data.success) setDeptRevenue(revRes.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const handleExportCSV = () => {
    if (!deptRevenue.length) return;
    const headers = ['Department / Service', 'Item Count', 'Total Revenue (INR)'];
    const rows = deptRevenue.map(d => [d._id, d.itemCount, d.totalRevenue]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `GrowwPark_Revenue_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const chartColors = ['#0f766e', '#10b981', '#0284c7', '#8b5cf6', '#f59e0b', '#f43f5e'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <BarChart3 className="w-6 h-6 text-teal-600" />
            <span>Management Information System (MIS) & Analytics</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Executive revenue analytics, departmental workload, bed utilization, and statutory export
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportCSV}
            className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export to CSV / Excel</span>
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center space-x-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl transition"
          >
            <Printer className="w-4 h-4" />
            <span>Print MIS Report</span>
          </button>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400">Total Revenue Billed</span>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              ₹{stats?.totalRevenue?.toLocaleString('en-IN') || 0}
            </h3>
            <p className="text-[11px] text-emerald-600 font-semibold mt-1">Cashier Verified</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400">Pending Receivables</span>
            <h3 className="text-2xl font-black text-rose-600 mt-1">
              ₹{stats?.totalPending?.toLocaleString('en-IN') || 0}
            </h3>
            <p className="text-[11px] text-rose-500 font-semibold mt-1">Outstanding Invoices</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400">Inpatient Bed Utilization</span>
            <h3 className="text-2xl font-black text-teal-700 dark:text-teal-400 mt-1">
              {stats?.bedOccupancyRate || 0}%
            </h3>
            <p className="text-[11px] text-slate-500 mt-1">
              {stats?.occupiedBeds} Occupied / {stats?.totalBeds} Operational
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center">
            <BedDouble className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Revenue by Service Department Chart */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white text-base">
            Department & Service-wise Revenue Distribution
          </h3>
          <p className="text-xs text-slate-500">Breakdown across Consultations, Lab Tests, Bed Charges, and Medicines</p>
        </div>

        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={deptRevenue}>
              <XAxis dataKey="_id" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip />
              <Bar dataKey="totalRevenue" fill="#0f766e" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
