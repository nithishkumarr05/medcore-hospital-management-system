import React, { useState, useEffect } from 'react';
import { 
  Boxes, 
  Search, 
  Truck, 
  Plus, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  Receipt,
  X
} from 'lucide-react';
import api from '../../services/api';

export const InventoryView = () => {
  const [items, setItems] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showItemModal, setShowItemModal] = useState(false);
  const [showPOModal, setShowPOModal] = useState(false);

  const [itemForm, setItemForm] = useState({
    itemCode: '',
    name: '',
    category: 'SURGICAL_CONSUMABLES',
    currentStock: 100,
    reorderLevel: 20,
    unitCost: 150
  });

  const [poForm, setPoForm] = useState({
    supplier: '',
    itemName: 'Sterile Surgical Gloves Size 7.5',
    quantity: 50,
    unitPrice: 220
  });

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const [itmRes, supRes, poRes] = await Promise.all([
        api.get('/inventory/items'),
        api.get('/inventory/suppliers'),
        api.get('/inventory/purchase-orders')
      ]);
      if (itmRes.data.success) setItems(itmRes.data.data);
      if (supRes.data.success) setSuppliers(supRes.data.data);
      if (poRes.data.success) setPurchaseOrders(poRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleCreateItem = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/inventory/items', itemForm);
      if (data.success) {
        setShowItemModal(false);
        fetchInventory();
        alert('Inventory item created!');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create item');
    }
  };

  const handleReceiveGRN = async (poId) => {
    try {
      const { data } = await api.post(`/inventory/purchase-orders/${poId}/grn`, {});
      if (data.success) {
        alert(data.message);
        fetchInventory();
      }
    } catch (err) {
      alert('Failed to process GRN');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <Boxes className="w-6 h-6 text-teal-600" />
            <span>Store & Inventory Procurement Management</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Surgical consumables, biomedical stock, supplier purchase orders, and Goods Received Notes (GRN)
          </p>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => setShowItemModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Stock Item</span>
          </button>
        </div>
      </div>

      {/* Stock Items Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">Central Hospital Store Items</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">Item Code</th>
                <th className="px-6 py-4">Item Name</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Current Stock</th>
                <th className="px-6 py-4">Reorder Level</th>
                <th className="px-6 py-4">Unit Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-slate-400">No stock items found.</td>
                </tr>
              ) : (
                items.map(item => (
                  <tr key={item._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="px-6 py-4 font-mono font-bold text-teal-700 dark:text-teal-400">
                      {item.itemCode}
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-slate-100">
                      {item.name}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800">
                        {item.category.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-black">
                      <span className={item.currentStock <= item.reorderLevel ? 'text-rose-600' : 'text-emerald-600'}>
                        {item.currentStock} {item.unit}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {item.reorderLevel}
                    </td>
                    <td className="px-6 py-4 font-semibold">
                      ₹{item.unitCost}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Stock Item Modal */}
      {showItemModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base font-black text-slate-900 dark:text-white">Add New Inventory Item</h2>
              <button onClick={() => setShowItemModal(false)} className="p-2 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateItem} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Item Code *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SURG-042"
                  value={itemForm.itemCode}
                  onChange={(e) => setItemForm({ ...itemForm, itemCode: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Item Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sterile Latex Gloves Size 7.5"
                  value={itemForm.name}
                  onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Initial Stock
                  </label>
                  <input
                    type="number"
                    value={itemForm.currentStock}
                    onChange={(e) => setItemForm({ ...itemForm, currentStock: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Reorder Alert Level
                  </label>
                  <input
                    type="number"
                    value={itemForm.reorderLevel}
                    onChange={(e) => setItemForm({ ...itemForm, reorderLevel: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowItemModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/30"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
