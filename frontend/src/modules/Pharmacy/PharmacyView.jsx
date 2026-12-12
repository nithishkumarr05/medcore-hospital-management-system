import React, { useState, useEffect } from 'react';
import { 
  Pill, 
  Search, 
  Plus, 
  AlertTriangle, 
  ShoppingCart, 
  Trash2, 
  CheckCircle, 
  Clock, 
  Boxes,
  Calendar,
  X
} from 'lucide-react';
import api from '../../services/api';

export const PharmacyView = () => {
  const [medicines, setMedicines] = useState([]);
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [lowStockFilter, setLowStockFilter] = useState(false);
  const [loading, setLoading] = useState(true);

  // Dispensing Cart State
  const [selectedPatient, setSelectedPatient] = useState('');
  const [cartItems, setCartItems] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [paymentMode, setPaymentMode] = useState('UNPAID');
  const [showAddMedModal, setShowAddMedModal] = useState(false);

  // New Medicine Form State
  const [newMedForm, setNewMedForm] = useState({
    code: '',
    brandName: '',
    genericName: '',
    category: 'TABLET',
    strength: '500mg',
    manufacturer: '',
    reorderLevel: 25,
    batchNumber: '',
    expiryDate: '',
    purchasePrice: 100,
    mrp: 150,
    sellingPrice: 140,
    quantity: 100
  });

  const fetchMedicines = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (categoryFilter) params.category = categoryFilter;
      if (lowStockFilter) params.lowStock = 'true';

      const { data } = await api.get('/pharmacy/medicines', { params });
      if (data.success) {
        setMedicines(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, [categoryFilter, lowStockFilter]);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const { data } = await api.get('/patients?limit=50');
        if (data.success) {
          setPatients(data.data);
          if (data.data.length > 0) setSelectedPatient(data.data[0]._id);
        }
      } catch (e) {}
    };
    fetchPatients();
  }, []);

  const handleAddToCart = (med, batch) => {
    if (batch.quantity <= 0) {
      return alert('Batch stock exhausted.');
    }
    const existing = cartItems.find(item => item.medicineId === med._id && item.batchNumber === batch.batchNumber);
    if (existing) {
      if (existing.quantity >= batch.quantity) {
        return alert(`Cannot add more than available batch stock (${batch.quantity})`);
      }
      setCartItems(cartItems.map(item =>
        item === existing ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCartItems([
        ...cartItems,
        {
          medicineId: med._id,
          brandName: med.brandName,
          batchNumber: batch.batchNumber,
          unitPrice: batch.sellingPrice,
          availableStock: batch.quantity,
          quantity: 1
        }
      ]);
    }
  };

  const handleDispenseSubmit = async () => {
    if (!selectedPatient) return alert('Select a patient for dispensing');
    if (cartItems.length === 0) return alert('Cart is empty');

    try {
      const payload = {
        patient: selectedPatient,
        items: cartItems.map(c => ({
          medicineId: c.medicineId,
          batchNumber: c.batchNumber,
          quantity: c.quantity
        })),
        discount: Number(discount),
        paymentStatus: paymentMode
      };

      const { data } = await api.post('/pharmacy/dispense', payload);
      if (data.success) {
        alert(`Medicines dispensed successfully! Generated Invoice #${data.data.invoice.invoiceNumber}`);
        setCartItems([]);
        fetchMedicines();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Dispensing failed');
    }
  };

  const handleCreateMedicine = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        code: newMedForm.code || `MED-${Date.now().toString().slice(-4)}`,
        brandName: newMedForm.brandName,
        genericName: newMedForm.genericName,
        category: newMedForm.category,
        strength: newMedForm.strength,
        manufacturer: newMedForm.manufacturer,
        reorderLevel: Number(newMedForm.reorderLevel),
        batches: [
          {
            batchNumber: newMedForm.batchNumber,
            expiryDate: newMedForm.expiryDate,
            purchasePrice: Number(newMedForm.purchasePrice),
            mrp: Number(newMedForm.mrp),
            sellingPrice: Number(newMedForm.sellingPrice),
            quantity: Number(newMedForm.quantity)
          }
        ]
      };

      const { data } = await api.post('/pharmacy/medicines', payload);
      if (data.success) {
        setShowAddMedModal(false);
        fetchMedicines();
        alert('Medicine added to master catalogue with initial batch!');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add medicine');
    }
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  const tax = (subtotal - discount) * 0.12;
  const total = subtotal - discount + tax;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <Pill className="w-6 h-6 text-teal-600" />
            <span>Pharmacy Management & POS Dispensing</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Formulary drug catalogue, batch/lot tracking, expiry alerts, and stock deduction POS terminal
          </p>
        </div>
        <button
          onClick={() => setShowAddMedModal(true)}
          className="flex items-center space-x-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md shadow-teal-600/20 transition self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add Medicine to Master</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Medicine Catalogue & Inventory */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search Toolbar */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search brand or generic name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchMedicines()}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
              />
            </div>

            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
              >
                <option value="">All Categories</option>
                <option value="TABLET">Tablet</option>
                <option value="CAPSULE">Capsule</option>
                <option value="SYRUP">Syrup</option>
                <option value="INJECTION">Injection</option>
                <option value="IV_FLUID">IV Fluid</option>
              </select>

              <button
                onClick={() => setLowStockFilter(!lowStockFilter)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1 ${
                  lowStockFilter
                    ? 'bg-rose-600 text-white'
                    : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                <span>Low Stock</span>
              </button>
            </div>
          </div>

          {/* Medicines Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {medicines.map((med) => {
              const totalStock = med.batches?.reduce((sum, b) => sum + (b.quantity || 0), 0) || 0;
              const isLowStock = totalStock <= med.reorderLevel;

              return (
                <div
                  key={med._id}
                  className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-teal-600 uppercase tracking-wider block">
                          {med.category} • {med.strength}
                        </span>
                        <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                          {med.brandName}
                        </h3>
                        <p className="text-xs text-slate-500 italic mt-0.5">{med.genericName}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black shrink-0 ${
                        isLowStock ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                      }`}>
                        {totalStock} in stock
                      </span>
                    </div>

                    {isLowStock && (
                      <p className="text-[10px] text-rose-600 font-bold flex items-center mt-1">
                        <AlertTriangle className="w-3 h-3 mr-1" /> Reorder Level ({med.reorderLevel}) Breached
                      </p>
                    )}
                  </div>

                  {/* Batches Table */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Active Batches & Expiry</span>
                    {med.batches?.map((b) => (
                      <div key={b.batchNumber} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                        <div>
                          <p className="font-bold text-slate-800 dark:text-slate-200">{b.batchNumber}</p>
                          <p className="text-[10px] text-slate-400">
                            Exp: {new Date(b.expiryDate).toLocaleDateString()} • ₹{b.sellingPrice}
                          </p>
                        </div>
                        <button
                          onClick={() => handleAddToCart(med, b)}
                          disabled={b.quantity <= 0}
                          className="px-2.5 py-1 bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white rounded-lg text-[11px] font-bold shadow-sm transition"
                        >
                          + Dispense
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Col: Point-of-Sale (POS) Dispensing Terminal */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center space-x-2">
              <ShoppingCart className="w-5 h-5 text-teal-600" />
              <span>Pharmacy POS Terminal</span>
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                Dispense To Patient *
              </label>
              <select
                value={selectedPatient}
                onChange={(e) => setSelectedPatient(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none"
              >
                {patients.map(p => (
                  <option key={p._id} value={p._id}>{p.mrn} - {p.firstName} {p.lastName}</option>
                ))}
              </select>
            </div>

            {/* Cart Items List */}
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {cartItems.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                  Click "+ Dispense" on medicine batches to add to order
                </div>
              ) : (
                cartItems.map((item, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-800 dark:text-slate-200">{item.brandName}</p>
                      <p className="text-[10px] text-slate-400">Batch {item.batchNumber} • ₹{item.unitPrice} each</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        min="1"
                        max={item.availableStock}
                        value={item.quantity}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setCartItems(cartItems.map((c, i) => i === idx ? { ...c, quantity: val } : c));
                        }}
                        className="w-14 px-2 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded text-center text-xs font-bold"
                      />
                      <button
                        onClick={() => setCartItems(cartItems.filter((_, i) => i !== idx))}
                        className="text-rose-500 hover:text-rose-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Total Computation */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>GST (12%)</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-black text-sm text-slate-900 dark:text-white pt-2 border-t border-slate-100 dark:border-slate-800">
                <span>Total Payable</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Billing Settlement Option
              </label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none"
              >
                <option value="UNPAID">Send to Billing Desk (UNPAID)</option>
                <option value="PAID">Collect Cash Immediately (PAID)</option>
              </select>
            </div>

            <button
              onClick={handleDispenseSubmit}
              disabled={cartItems.length === 0}
              className="w-full py-3.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white font-bold rounded-2xl text-xs transition shadow-lg shadow-teal-600/30 flex items-center justify-center space-x-2"
            >
              <CheckCircle className="w-4 h-4" />
              <span>{paymentMode === 'UNPAID' ? 'Dispense & Generate Unpaid Bill' : 'Complete Sale & Deduct Stock'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Add Medicine Modal */}
      {showAddMedModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base font-black text-slate-900 dark:text-white">Add Medicine to Master Formulary</h2>
              <button onClick={() => setShowAddMedModal(false)} className="p-2 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateMedicine} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Brand Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Azithral 500"
                    value={newMedForm.brandName}
                    onChange={(e) => setNewMedForm({ ...newMedForm, brandName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Generic Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Azithromycin"
                    value={newMedForm.genericName}
                    onChange={(e) => setNewMedForm({ ...newMedForm, genericName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Category
                  </label>
                  <select
                    value={newMedForm.category}
                    onChange={(e) => setNewMedForm({ ...newMedForm, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
                  >
                    <option value="TABLET">Tablet</option>
                    <option value="CAPSULE">Capsule</option>
                    <option value="SYRUP">Syrup</option>
                    <option value="INJECTION">Injection</option>
                    <option value="IV_FLUID">IV Fluid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Strength
                  </label>
                  <input
                    type="text"
                    value={newMedForm.strength}
                    onChange={(e) => setNewMedForm({ ...newMedForm, strength: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Reorder Alert Level
                  </label>
                  <input
                    type="number"
                    value={newMedForm.reorderLevel}
                    onChange={(e) => setNewMedForm({ ...newMedForm, reorderLevel: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
              </div>

              {/* Initial Batch */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-3">
                <span className="text-[11px] font-bold uppercase text-slate-400">Initial Batch Details</span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Batch Number *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. AZI-909"
                      value={newMedForm.batchNumber}
                      onChange={(e) => setNewMedForm({ ...newMedForm, batchNumber: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Expiry Date *</label>
                    <input
                      type="date"
                      required
                      value={newMedForm.expiryDate}
                      onChange={(e) => setNewMedForm({ ...newMedForm, expiryDate: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Selling Price (₹)</label>
                    <input
                      type="number"
                      value={newMedForm.sellingPrice}
                      onChange={(e) => setNewMedForm({ ...newMedForm, sellingPrice: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Quantity</label>
                    <input
                      type="number"
                      value={newMedForm.quantity}
                      onChange={(e) => setNewMedForm({ ...newMedForm, quantity: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddMedModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/30"
                >
                  Save Medicine & Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
