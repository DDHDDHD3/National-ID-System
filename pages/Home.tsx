import React from 'react';
import { Link } from 'react-router-dom';
import { ScanLine, UserPlus, LogIn, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { APP_NAME } from '../constants';

const Home = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col font-sans">
      {/* Navbar */}
      <nav className="p-6 flex justify-between items-center container mx-auto">
        <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-2 text-blue-900"
        >
            <Shield size={32} strokeWidth={2.5} />
            <span className="text-2xl font-bold tracking-tight">{APP_NAME}</span>
        </motion.div>
        <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex gap-4"
        >
            <Link to="/login" className="px-5 py-2.5 text-blue-900 font-medium hover:bg-blue-100 rounded-lg transition-colors flex items-center gap-2">
                <LogIn size={18} /> Login
            </Link>
            <Link to="/register" className="px-5 py-2.5 bg-blue-900 text-white font-bold rounded-lg hover:bg-blue-800 transition-colors shadow-lg hover:shadow-xl flex items-center gap-2">
                <UserPlus size={18} /> Create Account
            </Link>
        </motion.div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center container mx-auto">
         <div className="max-w-3xl space-y-10">
            <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.2, 0.9, 0.2, 1] }}
                className="text-5xl md:text-6xl font-extrabold text-slate-900 leading-tight"
            >
                Verify Identity with <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-900">Confidence & Speed</span>
            </motion.h1>
            
            <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2, ease: [0.2, 0.9, 0.2, 1] }}
                className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed"
            >
                The official National ID Verification Portal. Scan, verify, and authenticate identity documents instantly using our secure public database.
            </motion.p>

            <div className="flex flex-col md:flex-row items-center justify-center gap-6 pt-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                >
                    <Link to="/scan" className="group w-full md:w-auto flex items-center justify-center gap-4 bg-blue-600 text-white px-10 py-5 rounded-2xl text-xl font-bold hover:bg-blue-700 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1">
                        <ScanLine size={28} className="group-hover:scale-110 transition-transform" />
                        <span>Scan & Verify ID</span>
                    </Link>
                </motion.div>
                
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.5 }}
                >
                    <Link to="/register" className="w-full md:w-auto flex items-center justify-center gap-3 bg-white text-slate-700 border border-slate-200 px-10 py-5 rounded-2xl text-lg font-bold hover:bg-slate-50 transition-all shadow-sm hover:shadow-md hover:-translate-y-1">
                        <UserPlus size={24} className="text-slate-500" />
                        <span>Public Registration</span>
                    </Link>
                </motion.div>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-16 text-left">
                {[
                    { icon: ScanLine, color: 'blue', title: 'Instant Verification', desc: 'Verify IDs immediately by scanning QR codes, MRZ, or entering the unique ID number.' },
                    { icon: UserPlus, color: 'green', title: 'Public User Portal', desc: 'Create a secure public account to view your profile and manage personal verifications.' },
                    { icon: Shield, color: 'purple', title: 'Secure & Private', desc: 'Advanced encryption ensures that your data remains safe and accessible only to you.' }
                ].map((feature, idx) => (
                    <motion.div 
                        key={idx}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.6 + (idx * 0.1) }}
                        className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:border-blue-100 transition-colors"
                    >
                        <div className={`w-12 h-12 bg-${feature.color}-50 rounded-lg flex items-center justify-center text-${feature.color}-600 mb-4`}>
                            <feature.icon size={24} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-2">{feature.title}</h3>
                        <p className="text-slate-500">{feature.desc}</p>
                    </motion.div>
                ))}
            </div>
         </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 text-center mt-12">
          <p className="text-slate-500 text-sm">© 2025 National ID System. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Home;