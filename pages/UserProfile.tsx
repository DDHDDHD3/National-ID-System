
import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Phone, Mail, LogOut, CheckCircle, AlertTriangle, Shield, Clock } from 'lucide-react';
import { StorageService } from '../services/storageService';
import { IDCardData } from '../types';

const UserProfile = () => {
  const navigate = useNavigate();
  const user = StorageService.getCurrentUser();
  const [isLinked, setIsLinked] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    // Check if user has a linked ID manually assigned
    if (user.linkedIdNumber) {
        const card = StorageService.getCardByIDNumber(user.linkedIdNumber);
        if (card) setIsLinked(true);
    }
  }, [user, navigate]);

  const handleLogout = () => {
    StorageService.logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
        <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center shadow-sm">
            <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-blue-900 rounded-full flex items-center justify-center text-white font-bold">
                    {user.fullName?.charAt(0) || 'U'}
                </div>
                <div>
                    <h1 className="font-bold text-gray-900 leading-tight">{user.fullName}</h1>
                    <span className="text-xs text-green-600 font-medium px-2 py-0.5 bg-green-50 rounded-full border border-green-100">Public Account</span>
                </div>
            </div>
            <div className="flex items-center gap-4">
                 <Link to="/" className="text-gray-600 text-sm hover:text-blue-900">Home</Link>
                 <button onClick={handleLogout} className="flex items-center gap-2 text-red-600 hover:text-red-700 text-sm font-medium border border-red-100 px-3 py-1.5 rounded-lg hover:bg-red-50 transition">
                    <LogOut size={16} /> Logout
                </button>
            </div>
        </nav>

        <div className="container mx-auto p-6 max-w-4xl space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Profile Card */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 col-span-1 h-fit">
                    <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">My Information</h2>
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <Mail className="text-gray-400" size={18} />
                            <div>
                                <div className="text-xs text-gray-500 uppercase">Email</div>
                                <div className="text-sm font-medium">{user.email}</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Phone className="text-gray-400" size={18} />
                            <div>
                                <div className="text-xs text-gray-500 uppercase">Phone</div>
                                <div className="text-sm font-medium">{user.phone || 'N/A'}</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Clock className="text-gray-400" size={18} />
                            <div>
                                <div className="text-xs text-gray-500 uppercase">Account Status</div>
                                <div className={`text-sm font-bold ${user.status === 'approved' ? 'text-green-600' : 'text-yellow-600'}`}>
                                    {user.status?.toUpperCase() || 'PENDING'}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ID Status Card (Public View - Restricted) */}
                <div className="md:col-span-2 space-y-6">
                     <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[300px]">
                        <div className="flex justify-between items-start mb-6">
                             <h2 className="text-lg font-bold text-gray-900">Identity Status</h2>
                             <Link to="/scan" className="text-blue-600 text-sm font-medium hover:underline">Verify Another ID</Link>
                        </div>

                        {isLinked ? (
                            <div className="flex flex-col items-center justify-center py-8 text-center bg-green-50 rounded-xl border border-green-100">
                                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4 text-green-600 shadow-sm">
                                    <CheckCircle size={40} />
                                </div>
                                <h3 className="text-2xl font-bold text-green-800 mb-2">ID Active & Linked</h3>
                                <p className="text-green-700 max-w-sm mb-6">Your National ID is currently active and has been securely linked to your public account.</p>
                                
                                <div className="flex flex-col gap-2 w-full max-w-xs">
                                     <div className="flex justify-between p-3 bg-white rounded border border-green-200 text-sm">
                                         <span className="text-gray-500">ID Reference</span>
                                         <span className="font-mono font-bold text-gray-800">{user.linkedIdNumber}</span>
                                     </div>
                                     <div className="flex justify-between p-3 bg-white rounded border border-green-200 text-sm">
                                         <span className="text-gray-500">Verification</span>
                                         <span className="font-bold text-green-600">CONFIRMED</span>
                                     </div>
                                </div>
                                <p className="mt-6 text-xs text-gray-400 italic">For full ID details, please visit an administrative center.</p>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-12 text-center bg-gray-50 rounded-xl border border-gray-200 border-dashed">
                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-400">
                                    <Shield size={32} />
                                </div>
                                <h3 className="text-lg font-bold text-gray-700 mb-2">No ID Linked</h3>
                                <p className="text-gray-500 mb-6 max-w-sm">There is currently no National ID linked to this account.</p>
                                <div className="inline-flex items-center gap-2 text-yellow-700 bg-yellow-50 px-4 py-2 rounded-lg border border-yellow-200">
                                    <AlertTriangle size={18} />
                                    <span className="text-sm font-medium">Pending Admin Assignment</span>
                                </div>
                            </div>
                        )}
                     </div>
                </div>
            </div>
        </div>
    </div>
  );
};

export default UserProfile;
