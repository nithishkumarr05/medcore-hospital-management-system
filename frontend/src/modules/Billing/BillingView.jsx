import React, { useState, useEffect } from 'react';
import { 
  Receipt, 
  Search, 
  DollarSign, 
  CreditCard, 
  CheckCircle2, 
  Printer, 
  ArrowDownLeft, 
  Clock, 
  Plus,
  X
} from 'lucide-react';
import api from '../../services/api';
import { useRealtimeSync } from '../../hooks/useRealtimeSync';

export const BillingView = () => {
  const [invoices, setInvoices] = useState([]);
  const [patients, setPatients] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showPayModal, setShowPayModal] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Payment form
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('UPI');
  const [txnRef, setTxnRef] = useState('');

  // Create invoice form
  const [createForm, setCreateForm] = useState({
    patient: '',
    type: 'OPD',
    description: 'OPD Consultation / Clinical Charge',
    unitPrice: '500'
  });

  const fetchInvoices = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.paymentStatus = statusFilter;
      if (typeFilter) params.type = typeFilter;

      const { data } = await api.get('/billing/invoices', { params });
      if (data.success) {
        setInvoices(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useRealtimeSync(['billing'], () => fetchInvoices(true));

  useEffect(() => {
    fetchInvoices();
  }, [statusFilter, typeFilter]);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const { data } = await api.get('/patients?limit=50');
        if (data.success) setPatients(data.data);
      } catch (err) {}
    };
    fetchPatients();
  }, []);

  const handleOpenPay = (inv) => {
    setSelectedInvoice(inv);
    setPayAmount(inv.balanceAmount.toString());
    setShowPayModal(true);
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post(`/billing/invoices/${selectedInvoice._id}/pay`, {
        amount: Number(payAmount),
        paymentMethod: payMethod,
        transactionRef: txnRef || `TXN-${Date.now().toString().slice(-6)}`
      });

      if (data.success) {
        alert(data.message);
        setShowPayModal(false);
        fetchInvoices();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Payment collection failed');
    }
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    if (!createForm.patient) return alert('Please select a patient');
    const unitPrice = Number(createForm.unitPrice);
    if (!unitPrice || unitPrice <= 0) return alert('Enter a valid amount');

    try {
      const itemTypeMap = {
        OPD: 'CONSULTATION',
        LAB: 'LAB_TEST',
        PHARMACY: 'MEDICINE',
        IPD: 'BED_CHARGE',
        EMERGENCY: 'MISC'
      };
      const { data } = await api.post('/billing/invoices', {
        patient: createForm.patient,
        type: createForm.type,
        items: [
          {
            itemType: itemTypeMap[createForm.type] || 'MISC',
            description: createForm.description,
            quantity: 1,
            unitPrice,
            totalPrice: unitPrice
          }
        ]
      });

      if (data.success) {
        setShowCreateModal(false);
        setCreateForm({
          patient: '',
          type: 'OPD',
          description: 'OPD Consultation / Clinical Charge',
          unitPrice: '500'
        });
        fetchInvoices();
        alert(`Unpaid invoice ${data.data.invoiceNumber} generated.`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create invoice');
    }
  };

  const handlePrint = (inv) => {
    setSelectedInvoice(inv);
    setShowPrintModal(true);
  };

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <Receipt className="w-6 h-6 text-teal-600 shrink-0" />
            <span>Billing, Accounts & Cashier Desk</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Unified healthcare billing across OPD, IPD, Diagnostics, and Pharmacy with GST tax invoices
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none shadow-sm"
          >
            <option value="">All Payment Statuses</option>
            <option value="PAID">Paid</option>
            <option value="PARTIALLY_PAID">Partially Paid</option>
            <option value="UNPAID">Unpaid Balance</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none shadow-sm"
          >
            <option value="">All Module Types</option>
            <option value="OPD">OPD Consultation</option>
            <option value="IPD">Inpatient (IPD) Bed & Care</option>
            <option value="PHARMACY">Pharmacy POS</option>
            <option value="LAB">Diagnostics & Pathology</option>
          </select>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md shadow-teal-600/20 transition whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Invoice</span>
          </button>
        </div>
      </div>

      {/* Invoices List Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[850px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4 whitespace-nowrap">Invoice #</th>
                <th className="px-6 py-4 whitespace-nowrap">Patient Information</th>
                <th className="px-6 py-4 whitespace-nowrap">Department / Module</th>
                <th className="px-6 py-4 whitespace-nowrap">Bill Amount</th>
                <th className="px-6 py-4 whitespace-nowrap">Balance Due</th>
                <th className="px-6 py-4 whitespace-nowrap">Payment Status</th>
                <th className="px-6 py-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-400">No invoices found for this query.</td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr key={inv._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="px-6 py-4 font-black text-teal-700 dark:text-teal-400">
                      {inv.invoiceNumber}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900 dark:text-white">
                        {inv.patient?.firstName} {inv.patient?.lastName}
                      </p>
                      <p className="text-[11px] text-slate-400">MRN: {inv.patient?.mrn}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {inv.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-slate-100">
                      ₹{inv.totalAmount?.toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-4 font-bold">
                      {inv.balanceAmount > 0 ? (
                        <span className="text-rose-600 font-black">₹{inv.balanceAmount?.toLocaleString('en-IN')}</span>
                      ) : (
                        <span className="text-emerald-600">₹0.00</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        inv.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' :
                        inv.paymentStatus === 'PARTIALLY_PAID' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' :
                        'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}>
                        {inv.paymentStatus.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                      {inv.balanceAmount > 0 && (
                        <button
                          onClick={() => handleOpenPay(inv)}
                          className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-[11px] font-bold shadow-sm transition whitespace-nowrap"
                        >
                          Collect Payment
                        </button>
                      )}
                      <button
                        onClick={() => handlePrint(inv)}
                        className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-lg text-[11px] font-bold transition inline-flex items-center whitespace-nowrap"
                        title="Print GST Invoice"
                      >
                        <Printer className="w-3.5 h-3.5 mr-1 shrink-0" />
                        <span>Print Bill</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Collect Payment Modal */}
      {showPayModal && selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-base font-black text-slate-900 dark:text-white">Collect Payment</h2>
                <p className="text-xs text-slate-500">Invoice: {selectedInvoice.invoiceNumber}</p>
              </div>
              <button onClick={() => setShowPayModal(false)} className="p-2 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePaymentSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Amount to Collect (₹) *
                </label>
                <input
                  type="number"
                  required
                  max={selectedInvoice.balanceAmount}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-black text-slate-900 dark:text-white"
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  Remaining balance due: ₹{selectedInvoice.balanceAmount}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Payment Mode *
                </label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold"
                >
                  <option value="UPI">UPI (GooglePay / PhonePe / Paytm)</option>
                  <option value="CASH">Cash Counter</option>
                  <option value="CREDIT_CARD">Credit Card / POS Terminal</option>
                  <option value="DEBIT_CARD">Debit Card</option>
                  <option value="INSURANCE_TPA">Insurance / TPA Direct Settlement</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Transaction / UTR Reference
                </label>
                <input
                  type="text"
                  placeholder="Optional reference number"
                  value={txnRef}
                  onChange={(e) => setTxnRef(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowPayModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/30"
                >
                  Confirm & Generate Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable GST Hospital Tax Invoice Modal */}
      {showPrintModal && selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white text-slate-900 rounded-3xl p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Print Header */}
            <div className="flex justify-between items-start pb-6 border-b border-slate-200">
              <div>
                <h1 className="text-xl font-black text-teal-800">GROWWPARK MULTI-SPECIALTY HOSPITAL</h1>
                <p className="text-xs text-slate-600">42 Healthcare Boulevard, Koramangala, Bengaluru - 560034</p>
                <p className="text-xs text-slate-600">GSTIN: 29AAACG1234D1Z5 | Reg: KA-MED-2026-9988</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">TAX INVOICE</span>
                <p className="text-sm font-black text-slate-900 mt-1">{selectedInvoice.invoiceNumber}</p>
                <p className="text-xs text-slate-500">{new Date(selectedInvoice.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            {/* Patient & Billing Details */}
            <div className="grid grid-cols-2 gap-4 my-6 text-xs bg-slate-50 p-4 rounded-xl">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Billed To (Patient)</span>
                <p className="font-bold text-slate-900 text-sm">
                  {selectedInvoice.patient?.firstName} {selectedInvoice.patient?.lastName}
                </p>
                <p className="text-slate-600">MRN: {selectedInvoice.patient?.mrn}</p>
                <p className="text-slate-600">Phone: {selectedInvoice.patient?.phone}</p>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Payment Details</span>
                <p className="font-bold text-emerald-700 text-sm">{selectedInvoice.paymentStatus}</p>
                <p className="text-slate-600">Bill Type: {selectedInvoice.type}</p>
              </div>
            </div>

            {/* Line Items Table */}
            <table className="w-full text-left text-xs mb-6">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px]">
                  <th className="py-2">Item Description</th>
                  <th className="py-2 text-center">Qty</th>
                  <th className="py-2 text-right">Unit Price</th>
                  <th className="py-2 text-right">Total Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {selectedInvoice.items?.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 font-medium">{item.description}</td>
                    <td className="py-2.5 text-center">{item.quantity}</td>
                    <td className="py-2.5 text-right">₹{item.unitPrice}</td>
                    <td className="py-2.5 text-right font-bold">₹{item.totalPrice}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="border-t border-slate-200 pt-4 space-y-1.5 text-xs text-right">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal Amount:</span>
                <span>₹{selectedInvoice.subtotal?.toFixed(2)}</span>
              </div>
              {selectedInvoice.taxAmount > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>GST ({selectedInvoice.taxPercent}%):</span>
                  <span>₹{selectedInvoice.taxAmount?.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-black text-base text-slate-900 pt-2 border-t border-slate-200">
                <span>Net Amount:</span>
                <span>₹{selectedInvoice.totalAmount?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>Amount Paid:</span>
                <span>₹{selectedInvoice.paidAmount?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-rose-700 font-bold">
                <span>Balance Due:</span>
                <span>₹{selectedInvoice.balanceAmount?.toFixed(2)}</span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="mt-8 pt-4 border-t border-slate-200 flex justify-end space-x-3 no-print">
              <button
                onClick={() => setShowPrintModal(false)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-700/30 flex items-center space-x-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Print Tax Invoice</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Unpaid Invoice Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-base font-black text-slate-900 dark:text-white">Create New Unpaid Invoice</h2>
                <p className="text-xs text-slate-500">Generates an UNPAID bill until payment is collected</p>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="p-2 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Select Patient *
                </label>
                <select
                  required
                  value={createForm.patient}
                  onChange={(e) => setCreateForm({ ...createForm, patient: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
                >
                  <option value="">-- Choose Patient --</option>
                  {patients.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.mrn} - {p.firstName} {p.lastName} ({p.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Department / Module *
                  </label>
                  <select
                    value={createForm.type}
                    onChange={(e) => setCreateForm({ ...createForm, type: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
                  >
                    <option value="OPD">OPD Consultation</option>
                    <option value="LAB">Laboratory Test</option>
                    <option value="PHARMACY">Pharmacy</option>
                    <option value="IPD">IPD / Ward Charge</option>
                    <option value="EMERGENCY">Emergency</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Amount (₹) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={createForm.unitPrice}
                    onChange={(e) => setCreateForm({ ...createForm, unitPrice: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Charge Description *
                </label>
                <input
                  type="text"
                  required
                  value={createForm.description}
                  onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/30 cursor-pointer"
                >
                  Generate Unpaid Bill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
