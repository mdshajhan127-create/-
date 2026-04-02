import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Scissors, 
  ShoppingBag, 
  Plus, 
  Search, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Menu,
  X,
  ChevronRight,
  Phone,
  MapPin,
  Save,
  Trash2,
  Ruler
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, isToday, isAfter, parseISO } from 'date-fns';
import { cn } from './lib/utils';
import { Customer, Order, Measurement, OrderStatus } from './types';
import MeasurementForm from './components/MeasurementForm';
import OrderForm from './components/OrderForm';

// --- Components ---

const SidebarItem = ({ 
  icon: Icon, 
  label, 
  active, 
  onClick 
}: { 
  icon: any, 
  label: string, 
  active: boolean, 
  onClick: () => void 
}) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all duration-200",
      active 
        ? "bg-black text-white shadow-lg" 
        : "text-gray-500 hover:bg-gray-100 hover:text-black"
    )}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
    {active && <motion.div layoutId="sidebar-active" className="ml-auto"><ChevronRight size={16} /></motion.div>}
  </button>
);

const StatCard = ({ label, value, icon: Icon, color }: { label: string, value: string | number, icon: any, color: string }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
    <div className={cn("p-3 rounded-xl", color)}>
      <Icon size={24} className="text-white" />
    </div>
    <div>
      <p className="text-sm text-gray-500 font-medium">{label}</p>
      <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
    </div>
  </div>
);

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'customers' | 'orders' | 'measurements'>('dashboard');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Form States
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [showAddOrder, setShowAddOrder] = useState(false);
  const [showAddMeasurement, setShowAddMeasurement] = useState<{ id: string, name: string } | null>(null);

  // Load data from localStorage
  useEffect(() => {
    const savedCustomers = localStorage.getItem('tailor_customers');
    const savedOrders = localStorage.getItem('tailor_orders');
    const savedMeasurements = localStorage.getItem('tailor_measurements');

    if (savedCustomers) setCustomers(JSON.parse(savedCustomers));
    if (savedOrders) setOrders(JSON.parse(savedOrders));
    if (savedMeasurements) setMeasurements(JSON.parse(savedMeasurements));
  }, []);

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem('tailor_customers', JSON.stringify(customers));
    localStorage.setItem('tailor_orders', JSON.stringify(orders));
    localStorage.setItem('tailor_measurements', JSON.stringify(measurements));
  }, [customers, orders, measurements]);

  const addCustomer = (customer: Omit<Customer, 'id' | 'createdAt'>) => {
    const newCustomer: Customer = {
      ...customer,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setCustomers([newCustomer, ...customers]);
    return newCustomer;
  };

  const addOrder = (order: Omit<Order, 'id' | 'orderDate'>) => {
    const newOrder: Order = {
      ...order,
      id: crypto.randomUUID(),
      orderDate: new Date().toISOString(),
    };
    setOrders([newOrder, ...orders]);
  };

  const addMeasurement = (type: string, data: Record<string, string>, customerId: string) => {
    const newMeasurement: Measurement = {
      id: crypto.randomUUID(),
      customerId,
      type: type as any,
      data,
      createdAt: new Date().toISOString(),
    };
    setMeasurements([newMeasurement, ...measurements]);
    setShowAddMeasurement(null);
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
  };

  const deleteCustomer = (id: string) => {
    if (confirm('আপনি কি নিশ্চিত যে আপনি এই কাস্টমারটি ডিলিট করতে চান?')) {
      setCustomers(customers.filter(c => c.id !== id));
      setOrders(orders.filter(o => o.customerId !== id));
      setMeasurements(measurements.filter(m => m.customerId !== id));
    }
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter(c => 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      c.phone.includes(searchQuery)
    );
  }, [customers, searchQuery]);

  const filteredOrders = useMemo(() => {
    return orders.filter(o => 
      o.customerName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [orders, searchQuery]);

  const renderDashboard = () => {
    const pendingOrders = orders.filter(o => o.status === 'Pending' || o.status === 'In Progress');
    const todayDeliveries = orders.filter(o => {
      try {
        return isToday(parseISO(o.deliveryDate));
      } catch {
        return false;
      }
    });
    const totalRevenue = orders.reduce((acc, o) => acc + o.totalAmount, 0);

    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard label="মোট কাস্টমার" value={customers.length} icon={Users} color="bg-blue-500" />
          <StatCard label="চলমান অর্ডার" value={pendingOrders.length} icon={Clock} color="bg-orange-500" />
          <StatCard label="আজকের ডেলিভারি" value={todayDeliveries.length} icon={Calendar} color="bg-green-500" />
          <StatCard label="মোট আয়" value={`৳${totalRevenue}`} icon={ShoppingBag} color="bg-purple-500" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">সাম্প্রতিক কাস্টমার</h2>
              <button onClick={() => setActiveTab('customers')} className="text-sm text-blue-600 font-medium hover:underline">সব দেখুন</button>
            </div>
            <div className="space-y-4">
              {customers.slice(0, 5).map(customer => (
                <div key={customer.id} className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                      {customer.name[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{customer.name}</p>
                      <p className="text-sm text-gray-500">{customer.phone}</p>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-gray-400" />
                </div>
              ))}
              {customers.length === 0 && <p className="text-center py-8 text-gray-500">কোন কাস্টমার নেই</p>}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">আজকের ডেলিভারি</h2>
              <button onClick={() => setActiveTab('orders')} className="text-sm text-blue-600 font-medium hover:underline">সব দেখুন</button>
            </div>
            <div className="space-y-4">
              {todayDeliveries.map(order => (
                <div key={order.id} className="flex items-center justify-between p-4 rounded-xl bg-green-50">
                  <div>
                    <p className="font-semibold text-gray-900">{order.customerName}</p>
                    <p className="text-sm text-gray-500">{order.items.map(i => i.type).join(', ')}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">৳{order.totalAmount}</p>
                    <span className="text-[10px] px-2 py-1 rounded-full bg-green-200 text-green-800 font-bold uppercase">
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
              {todayDeliveries.length === 0 && <p className="text-center py-8 text-gray-500">আজ কোন ডেলিভারি নেই</p>}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [newCustomerAddress, setNewCustomerAddress] = useState('');

  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerName || !newCustomerPhone) return;
    addCustomer({ name: newCustomerName, phone: newCustomerPhone, address: newCustomerAddress });
    setNewCustomerName('');
    setNewCustomerPhone('');
    setNewCustomerAddress('');
    setShowAddCustomer(false);
  };

  const renderCustomers = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">কাস্টমার লিস্ট</h2>
        <button 
          onClick={() => setShowAddCustomer(true)}
          className="bg-black text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-gray-800 transition-colors"
        >
          <Plus size={20} /> নতুন কাস্টমার
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-bottom border-gray-100 flex items-center gap-3 bg-gray-50">
          <Search size={20} className="text-gray-400" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="নাম বা ফোন নম্বর দিয়ে খুঁজুন..." 
            className="bg-transparent border-none outline-none w-full text-sm"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">নাম</th>
                <th className="px-6 py-4 font-semibold">ফোন</th>
                <th className="px-6 py-4 font-semibold">ঠিকানা</th>
                <th className="px-6 py-4 font-semibold">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredCustomers.map(customer => (
                <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-bold">
                        {customer.name[0]}
                      </div>
                      <span className="font-medium text-gray-900">{customer.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{customer.phone}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{customer.address || '-'}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setShowAddMeasurement({ id: customer.id, name: customer.name })}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1 text-xs font-bold"
                      >
                        <Ruler size={16} /> মাপ
                      </button>
                      <button 
                        onClick={() => deleteCustomer(customer.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-500">কোন কাস্টমার পাওয়া যায়নি</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showAddCustomer && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-xl font-bold">নতুন কাস্টমার যোগ করুন</h3>
                <button onClick={() => setShowAddCustomer(false)} className="text-gray-400 hover:text-black">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleAddCustomer} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">নাম *</label>
                  <input 
                    required
                    type="text" 
                    value={newCustomerName}
                    onChange={(e) => setNewCustomerName(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
                    placeholder="কাস্টমারের নাম লিখুন"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ফোন নম্বর *</label>
                  <input 
                    required
                    type="tel" 
                    value={newCustomerPhone}
                    onChange={(e) => setNewCustomerPhone(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
                    placeholder="ফোন নম্বর লিখুন"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ঠিকানা</label>
                  <textarea 
                    value={newCustomerAddress}
                    onChange={(e) => setNewCustomerAddress(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
                    placeholder="ঠিকানা লিখুন"
                    rows={3}
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full bg-black text-white py-3 rounded-xl font-bold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                >
                  <Save size={20} /> সেভ করুন
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );

  const renderOrders = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">অর্ডার ম্যানেজমেন্ট</h2>
        <button 
          onClick={() => setShowAddOrder(true)}
          className="bg-black text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-gray-800 transition-colors"
        >
          <Plus size={20} /> নতুন অর্ডার
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
        <div className="p-4 border-bottom border-gray-100 flex items-center gap-3 bg-gray-50">
          <Search size={20} className="text-gray-400" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="কাস্টমারের নাম দিয়ে খুঁজুন..." 
            className="bg-transparent border-none outline-none w-full text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredOrders.map(order => (
          <div key={order.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className={cn(
                "p-3 rounded-xl",
                order.status === 'Completed' ? "bg-green-100 text-green-600" : 
                order.status === 'In Progress' ? "bg-blue-100 text-blue-600" : "bg-orange-100 text-orange-600"
              )}>
                <ShoppingBag size={24} />
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-900">{order.customerName}</h3>
                <p className="text-sm text-gray-500">{order.items.map(i => `${i.type} (${i.quantity})`).join(', ')}</p>
                <div className="flex items-center gap-4 mt-2">
                  <span className="flex items-center gap-1 text-xs text-gray-500">
                    <Calendar size={14} /> ডেলিভারি: {format(parseISO(order.deliveryDate), 'dd MMM, yyyy')}
                  </span>
                  <span className={cn(
                    "text-[10px] px-2 py-1 rounded-full font-bold uppercase",
                    order.status === 'Completed' ? "bg-green-100 text-green-700" : 
                    order.status === 'In Progress' ? "bg-blue-100 text-blue-700" : "bg-orange-100 text-orange-700"
                  )}>
                    {order.status}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 pt-4 md:pt-0">
              <div className="text-right">
                <p className="text-xs text-gray-500">মোট বিল</p>
                <p className="font-bold text-xl text-gray-900">৳{order.totalAmount}</p>
              </div>
              <div className="flex items-center gap-2">
                <select 
                  value={order.status}
                  onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                  className="text-sm border border-gray-200 rounded-lg px-2 py-1 outline-none focus:ring-2 focus:ring-black"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Delivered">Delivered</option>
                </select>
                <button 
                  onClick={() => {
                    if (confirm('আপনি কি নিশ্চিত যে আপনি এই অর্ডারটি ডিলিট করতে চান?')) {
                      setOrders(orders.filter(o => o.id !== order.id));
                    }
                  }}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {filteredOrders.length === 0 && (
          <div className="bg-white p-12 rounded-2xl border border-dashed border-gray-300 text-center text-gray-500">
            এখনো কোন অর্ডার নেই
          </div>
        )}
      </div>
    </div>
  );

  const renderMeasurements = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">মাপ সংরক্ষণ</h2>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-bottom border-gray-100 flex items-center gap-3 bg-gray-50">
          <Search size={20} className="text-gray-400" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="কাস্টমারের নাম দিয়ে মাপ খুঁজুন..." 
            className="bg-transparent border-none outline-none w-full text-sm"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">কাস্টমার</th>
                <th className="px-6 py-4 font-semibold">ধরণ</th>
                <th className="px-6 py-4 font-semibold">মাপের তথ্য</th>
                <th className="px-6 py-4 font-semibold">তারিখ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {measurements.filter(m => {
                const customer = customers.find(c => c.id === m.customerId);
                return customer?.name.toLowerCase().includes(searchQuery.toLowerCase());
              }).map(m => {
                const customer = customers.find(c => c.id === m.customerId);
                return (
                  <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{customer?.name || 'Unknown'}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-gray-100 rounded-lg text-xs font-bold">{m.type}</span>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-600">
                      {Object.entries(m.data).map(([k, v]) => `${k}: ${v}"`).join(', ')}
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-500">
                      {format(parseISO(m.createdAt), 'dd MMM, yyyy')}
                    </td>
                  </tr>
                );
              })}
              {measurements.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-500">কোন মাপ পাওয়া যায়নি</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-100 transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-full flex flex-col p-6">
          <div className="flex items-center gap-3 mb-10 px-2">
            <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center">
              <Scissors className="text-white" size={24} />
            </div>
            <h1 className="text-xl font-black tracking-tight">TailorMaster</h1>
          </div>

          <nav className="flex-1 space-y-2">
            <SidebarItem 
              icon={LayoutDashboard} 
              label="ড্যাশবোর্ড" 
              active={activeTab === 'dashboard'} 
              onClick={() => setActiveTab('dashboard')} 
            />
            <SidebarItem 
              icon={Users} 
              label="কাস্টমার" 
              active={activeTab === 'customers'} 
              onClick={() => setActiveTab('customers')} 
            />
            <SidebarItem 
              icon={ShoppingBag} 
              label="অর্ডার" 
              active={activeTab === 'orders'} 
              onClick={() => setActiveTab('orders')} 
            />
            <SidebarItem 
              icon={Scissors} 
              label="মাপ সংরক্ষণ" 
              active={activeTab === 'measurements'} 
              onClick={() => setActiveTab('measurements')} 
            />
          </nav>

          <div className="mt-auto p-4 bg-gray-50 rounded-2xl">
            <p className="text-xs text-gray-500 mb-1">TailorMaster v1.0</p>
            <p className="text-xs font-bold text-gray-900">আপনার টেইলারিং পার্টনার</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 sticky top-0 z-30">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
          >
            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          
          <div className="flex items-center gap-4 ml-auto">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-gray-900">মোঃ শাহজাহান</p>
              <p className="text-xs text-gray-500">অ্যাডমিন</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-gray-200 border-2 border-white shadow-sm overflow-hidden">
              <img src="https://picsum.photos/seed/tailor/100/100" alt="Profile" referrerPolicy="no-referrer" />
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'dashboard' && renderDashboard()}
            {activeTab === 'customers' && renderCustomers()}
            {activeTab === 'orders' && renderOrders()}
            {activeTab === 'measurements' && renderMeasurements()}
          </motion.div>
        </div>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {showAddOrder && (
          <OrderForm 
            customers={customers} 
            onSave={addOrder} 
            onClose={() => setShowAddOrder(false)} 
          />
        )}
        {showAddMeasurement && (
          <MeasurementForm 
            customerId={showAddMeasurement.id} 
            customerName={showAddMeasurement.name} 
            onSave={(type, data) => addMeasurement(type, data, showAddMeasurement.id)} 
            onClose={() => setShowAddMeasurement(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
