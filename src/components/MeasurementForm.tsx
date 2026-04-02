import React, { useState } from 'react';
import { Save, X, Ruler } from 'lucide-react';
import { motion } from 'motion/react';

interface MeasurementFormProps {
  customerId: string;
  customerName: string;
  onSave: (type: string, data: Record<string, string>) => void;
  onClose: () => void;
}

const MEASUREMENT_TYPES = [
  { id: 'Shirt', label: 'শার্ট', fields: ['লম্বা', 'বডি', 'কোমর', 'পুঁট', 'হাতা', 'কফ', 'কলার'] },
  { id: 'Pant', label: 'প্যান্ট', fields: ['লম্বা', 'কোমর', 'হিপ', 'হাই', 'রান', 'মুহুরী'] },
  { id: 'Panjabi', label: 'পাঞ্জাবি', fields: ['লম্বা', 'বডি', 'কোমর', 'পুঁট', 'হাতা', 'কলার', 'ঘের'] },
];

export default function MeasurementForm({ customerId, customerName, onSave, onClose }: MeasurementFormProps) {
  const [selectedType, setSelectedType] = useState(MEASUREMENT_TYPES[0]);
  const [formData, setFormData] = useState<Record<string, string>>({});

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(selectedType.id, formData);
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
          <div>
            <h3 className="text-xl font-bold">মাপ সংরক্ষণ করুন</h3>
            <p className="text-sm text-gray-500">কাস্টমার: {customerName}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-black">
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
            {MEASUREMENT_TYPES.map(type => (
              <button
                key={type.id}
                onClick={() => {
                  setSelectedType(type);
                  setFormData({});
                }}
                className={`px-6 py-2 rounded-xl font-medium transition-all whitespace-nowrap ${
                  selectedType.id === type.id 
                    ? "bg-black text-white shadow-md" 
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {selectedType.fields.map(field => (
                <div key={field}>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">{field}</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      value={formData[field] || ''}
                      onChange={(e) => handleInputChange(field, e.target.value)}
                      className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black outline-none transition-all"
                      placeholder="0.0"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-gray-400">ইঞ্চি</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-gray-100 flex gap-3">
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
                <Save size={20} /> মাপ সেভ করুন
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
