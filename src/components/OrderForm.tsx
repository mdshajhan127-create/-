import React, { useState } from 'react';
import { Save, X, ShoppingBag, Plus, Minus } from 'lucide-react';
import { motion } from 'motion/react';
import { Customer, Order, OrderStatus } from '../types';

interface OrderFormProps {
  customers: Customer[];
  onSave: (order: Omit<Order, 'id' | 'orderDate'>) => void;
  onClose: () => void;
}

export default function OrderForm({ customers, onSave, onClose }: OrderFormProps) {
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [items, setItems] = useState<{ type: string; quantity: number; price: number }[]>([
    { type: 'Shirt', quantity: 1, price: 0 }
  ]);
  const [paidAmount, setPaidAmount] = useState(0);
  const [notes, setNotes] = useState('');

  const handleAddItem = () => {
    setItems([...items, { type: 'Shirt', quantity: 1, price: 0 }]);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const totalAmount = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const customer = customers.find(c => c.id === selectedCustomerId);
    if (!customer || !deliveryDate) return;

    onSave({
      customerId: selectedCustomerId,
      customerName: customer.name,
      items: items.map(i => ({ ...i, measurementId: '' })),
      totalAmount,
      paidAmount,
      status: 'Pending',
      deliveryDate,
      notes
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 className="text-xl font-bold">নতুন অর্ডার তৈরি করুন</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-black">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">কাস্টমার সিলেক্ট করুন *</label>
              <select 
                required
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black outline-none transition-all"
              >
                <option value="">সিলেক্ট করুন</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ডেলিভারি ডেট *</label>
              <input 
                required
                type="date" 
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="font-bold text-gray-900">আইটেম লিস্ট</h4>
              <button 
                type="button"
                onClick={handleAddItem}
                className="text-sm text-blue-600 font-bold flex items-center gap-1 hover:underline"
              >
                <Plus size={16} /> আইটেম যোগ করুন
              </button>
            </div>
            
            {items.map((item, index) => (
              <div key={index} className="flex flex-wrap gap-4 p-4 bg-gray-50 rounded-2xl relative">
                <div className="flex-1 min-w-[120px]">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">ধরণ</label>
                  <select 
                    value={item.type}
                    onChange={(e) => handleItemChange(index, 'type', e.target.value)}
                    className="w-full bg-transparent border-b border-gray-200 focus:border-black outline-none py-1"
                  >
                    <option value="Shirt">শার্ট</option>
                    <option value="Pant">প্যান্ট</option>
                    <option value="Panjabi">পাঞ্জাবি</option>
                    <option value="Other">অন্যান্য</option>
                  </select>
                </div>
                <div className="w-20">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">পরিমাণ</label>
                  <input 
                    type="number" 
                    min="1"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value))}
                    className="w-full bg-transparent border-b border-gray-200 focus:border-black outline-none py-1"
                  />
                </div>
                <div className="w-32">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">দাম (৳)</label>
                  <input 
                    type="number" 
                    min="0"
                    value={item.price}
                    onChange={(e) => handleItemChange(index, 'price', parseInt(e.target.value))}
                    className="w-full bg-transparent border-b border-gray-200 focus:border-black outline-none py-1"
                  />
                </div>
                {items.length > 1 && (
                  <button 
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    className="p-2 text-red-400 hover:text-red-600 self-end"
                  >
                    <Minus size={18} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">নোট (ঐচ্ছিক)</label>
                <textarea 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black outline-none transition-all"
                  placeholder="অর্ডার সম্পর্কে কিছু লিখুন..."
                  rows={2}
                />
              </div>
            </div>
            <div className="bg-gray-50 p-6 rounded-2xl space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-500">মোট বিল:</span>
                <span className="text-xl font-bold">৳{totalAmount}</span>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">অগ্রিম প্রদান (৳)</label>
                <input 
                  type="number" 
                  min="0"
                  max={totalAmount}
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(parseInt(e.target.value))}
                  className="w-full bg-white px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black outline-none"
                />
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                <span className="text-gray-500">বাকি:</span>
                <span className="text-lg font-bold text-red-600">৳{totalAmount - paidAmount}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl font-bold border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              বাতিল
            </button>
            <button 
              type="submit"
              className="flex-[2] bg-black text-white py-3 rounded-xl font-bold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
            >
              <Save size={20} /> অর্ডার সেভ করুন
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
