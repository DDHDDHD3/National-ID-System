import React, { useEffect, useState } from 'react';
import { Users, CreditCard, ScanLine, Clock, Edit, Trash2, Download, FileJson, CheckCircle, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { StorageService } from '../services/storageService';
import { DashboardStats, IDCardData, User } from '../types';
import { Layout } from '../components/Layout';

const StatCard: React.FC<{ title: string; value: number; icon: any; color: string; delay: number }> = ({ title, value, icon: Icon, color, delay }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.3 }}
    className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow"
  >
    <div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <h3 className="text-3xl font-bold text-gray-900 mt-2">{value}</h3>
    </div>
    <div className={`p-4 rounded-full ${color} bg-opacity-10`}>
      <Icon className={color.replace('bg-', 'text-')} size={28} />
    </div>
  </motion.div>
);

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState<'ids' | 'users'>('ids');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [allCards, setAllCards] = useState<IDCardData[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
      setStats(StorageService.getStats());
      setAllCards(StorageService.getAllCards());
      setAllUsers(StorageService.getAllUsers());
  };

  const handleDelete = (idNumber: string) => {
      if (confirm('Are you sure you want to delete this ID? This cannot be undone.')) {
          StorageService.deleteCard(idNumber);
          refreshData();
      }
  };

  const handleEdit = (card: IDCardData) => {
      navigate('/admin/generate', { state: { card } });
  };
  
  const handleUserAction = (user: User, action: 'approve' | 'reject') => {
      const updatedUser = { ...user, status: action === 'approve' ? 'approved' : 'rejected' };
      // @ts-ignore
      StorageService.updateUser(updatedUser);
      refreshData();
  };
  
  const handleAssignID = (user: User) => {
      const idNumber = prompt("Enter ID Number to assign to this user:");
      if (idNumber) {
          // Check if ID exists
          const card = StorageService.getCardByIDNumber(idNumber);
          if (card) {
              const updatedUser = { ...user, linkedIdNumber: idNumber };
              StorageService.updateUser(updatedUser);
              alert(`Assigned ID ${idNumber} to ${user.fullName}`);
              refreshData();
          } else {
              alert("ID Number not found in database. Please register the ID card first.");
          }
      }
  };

  const exportJSON = () => {
      const dataStr = JSON.stringify(allCards, null, 2);
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "id_data_export.json";
      link.click();
  };

  if (!stats) return <div className="p-8">Loading...</div>;

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-500 mt-1">System Overview & Management</p>
          </div>
          <div className="flex gap-2 mt-4 md:mt-0">
             <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={exportJSON} 
                className="flex items-center gap-2 bg-white text-gray-700 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 text-sm font-medium shadow-sm"
             >
                 <FileJson size={16} /> Export Data
             </motion.button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Total IDs" value={stats.totalUsers} icon={CreditCard} color="bg-blue-600" delay={0} />
          <StatCard title="Registered Users" value={stats.totalRegisteredUsers} icon={Users} color="bg-indigo-600" delay={0.1} />
          <StatCard title="Total Scans" value={stats.scannedHistory} icon={ScanLine} color="bg-purple-600" delay={0.2} />
          <StatCard title="Recent Logs" value={stats.recentVerifications.length} icon={Clock} color="bg-orange-600" delay={0.3} />
        </div>
        
        {/* Tabs */}
        <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
                <button 
                    onClick={() => setActiveTab('ids')}
                    className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'ids' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                >
                    ID Cards Management
                </button>
                <button 
                    onClick={() => setActiveTab('users')}
                    className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'users' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                >
                    Public Users Management
                </button>
            </nav>
        </div>

        <motion.div 
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
        >
        {activeTab === 'ids' ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h2 className="text-lg font-bold text-gray-900">Registered IDs</h2>
                <span className="text-xs text-gray-400">Records: {allCards.length}</span>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-50 text-gray-900 uppercase font-semibold text-xs">
                    <tr>
                    <th className="px-6 py-4">Full Name</th>
                    <th className="px-6 py-4">ID Number</th>
                    <th className="px-6 py-4">RFID Tag</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {allCards.length > 0 ? (
                    allCards.map((card, idx) => (
                        <motion.tr 
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            key={card.idNumber} 
                            className="hover:bg-gray-50 transition-colors"
                        >
                        <td className="px-6 py-4 font-medium text-gray-900">{card.fullName}</td>
                        <td className="px-6 py-4 font-mono">{card.idNumber}</td>
                        <td className="px-6 py-4 font-mono text-xs">{card.rfidTag || '-'}</td>
                        <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${card.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {card.status.toUpperCase()}
                            </span>
                        </td>
                        <td className="px-6 py-4 text-right flex justify-end gap-2">
                            <motion.button whileHover={{ scale: 1.1 }} onClick={() => handleEdit(card)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition"><Edit size={16} /></motion.button>
                            <motion.button whileHover={{ scale: 1.1 }} onClick={() => handleDelete(card.idNumber)} className="p-1.5 text-red-600 hover:bg-red-50 rounded transition"><Trash2 size={16} /></motion.button>
                        </td>
                        </motion.tr>
                    ))
                    ) : (
                    <tr>
                        <td colSpan={5} className="px-6 py-8 text-center text-gray-400">No IDs registered yet.</td>
                    </tr>
                    )}
                </tbody>
                </table>
            </div>
            </div>
        ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-gray-900">Public Users</h2>
                    <span className="text-xs text-gray-400">Users: {allUsers.length}</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-600">
                    <thead className="bg-gray-50 text-gray-900 uppercase font-semibold text-xs">
                        <tr>
                        <th className="px-6 py-4">Full Name</th>
                        <th className="px-6 py-4">Email / Phone</th>
                        <th className="px-6 py-4">Linked ID</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {allUsers.length > 0 ? (
                        allUsers.map((user, idx) => (
                            <motion.tr 
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                key={user.id} 
                                className="hover:bg-gray-50 transition-colors"
                            >
                            <td className="px-6 py-4 font-medium text-gray-900">{user.fullName || 'N/A'}</td>
                            <td className="px-6 py-4">
                                <div className="text-gray-900">{user.email}</div>
                                <div className="text-xs text-gray-500">{user.phone}</div>
                            </td>
                            <td className="px-6 py-4">
                                {user.linkedIdNumber ? (
                                    <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">{user.linkedIdNumber}</span>
                                ) : (
                                    <button onClick={() => handleAssignID(user)} className="text-xs text-blue-600 hover:underline">Assign ID</button>
                                )}
                            </td>
                            <td className="px-6 py-4">
                                <span className={`px-2 py-1 rounded text-xs font-bold ${
                                    user.status === 'approved' ? 'bg-green-100 text-green-700' : 
                                    user.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                }`}>
                                {user.status?.toUpperCase()}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-right flex justify-end gap-2">
                                <motion.button whileHover={{ scale: 1.1 }} onClick={() => handleUserAction(user, 'approve')} className="p-1.5 text-green-600 hover:bg-green-50 rounded transition" title="Approve"><CheckCircle size={16} /></motion.button>
                                <motion.button whileHover={{ scale: 1.1 }} onClick={() => handleUserAction(user, 'reject')} className="p-1.5 text-red-600 hover:bg-red-50 rounded transition" title="Reject"><XCircle size={16} /></motion.button>
                            </td>
                            </motion.tr>
                        ))
                        ) : (
                        <tr>
                            <td colSpan={5} className="px-6 py-8 text-center text-gray-400">No public users registered yet.</td>
                        </tr>
                        )}
                    </tbody>
                    </table>
                </div>
            </div>
        )}
        </motion.div>
      </div>
    </Layout>
  );
};

export default Dashboard;