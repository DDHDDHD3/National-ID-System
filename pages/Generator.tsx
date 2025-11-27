import React, { useState, useRef, useEffect } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Download, Save, RefreshCw, ArrowLeft, RotateCw } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Layout } from '../components/Layout';
import { IDCardTemplate } from '../components/IDCardTemplate';
import { ID_CARD_HEIGHT, ID_CARD_WIDTH } from '../constants';
import { IDCardData } from '../types';
import { StorageService } from '../services/storageService';

// Sample data
const initialData: IDCardData = {
  id: '',
  fullName: '',
  idNumber: '',
  dob: '',
  gender: 'M',
  address: '',
  country: 'Somalia',
  nationality: 'Somali',
  issueDate: '',
  expiryDate: '',
  photoUrl: '',
  emergencyContact: '',
  createdAt: new Date().toISOString(),
  status: 'active',
  qrValue: '',
  mrz: '',
  motherName: '',
  placeOfBirth: '',
  rfidTag: ''
};

const Generator = () => {
  const [formData, setFormData] = useState<IDCardData>(initialData);
  const [loading, setLoading] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false); // For 3D Flip
  const location = useLocation();
  const navigate = useNavigate();
  
  const frontRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
      // Check if we are in Edit Mode
      if (location.state && location.state.card) {
          setFormData(location.state.card);
      }
  }, [location.state]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const generateRandomID = () => {
    const random = Math.floor(10000000000 + Math.random() * 90000000000); // 11 digits
    setFormData(prev => ({ ...prev, idNumber: `${random}` }));
  };

  const generateRFID = () => {
    const rfid = `RFID-${Math.floor(1000 + Math.random() * 9000)}-SS`;
    setFormData(prev => ({ ...prev, rfidTag: rfid }));
  };

  // Helper to generate MRZ and QR values
  const prepareCardForSave = (): IDCardData => {
     // Generate random internal QR value if not set
     const qrVal = formData.qrValue || `1060${Math.floor(10000000 + Math.random() * 90000000)}`;
     
     // Construct Simple MRZ
     const cleanID = formData.idNumber.replace(/[^A-Z0-9]/g, '');
     const names = formData.fullName.split(' ');
     const surname = names[names.length - 1] || 'YYY';
     const givenNames = names.slice(0, names.length - 1).join('<') || 'XXX';
     
     const mrzLine1 = `I<SOM${cleanID}<<<<${qrVal}`;
     const mrzLine2 = `9901018M3502066SOM<<<<<<<<<<<7`; // Simplified calc for demo
     const mrzLine3 = `${surname}<<${givenNames}<<<<<<<<<<<<<<<`.toUpperCase();
     
     return {
         ...formData,
         id: formData.id || Date.now().toString(),
         createdAt: formData.createdAt || new Date().toISOString(),
         qrValue: qrVal,
         mrz: `${mrzLine1}\n${mrzLine2}\n${mrzLine3}`
     };
  };

  const saveToDatabase = () => {
    if (!formData.fullName || !formData.idNumber) {
        alert("Please fill in required fields (Name, ID Number)");
        return;
    }
    
    const cardToSave = prepareCardForSave();
    StorageService.saveCard(cardToSave);
    setFormData(cardToSave);
    
    // Add toast or animation trigger here ideally
    alert("ID Card Saved Successfully!");
  };

  const downloadPDF = async () => {
    if (!frontRef.current || !backRef.current) return;
    setLoading(true);

    try {
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [ID_CARD_WIDTH, ID_CARD_HEIGHT],
        hotfixes: ['px_scaling']
      });

      const frontCanvas = await html2canvas(frontRef.current, { scale: 1, useCORS: true, backgroundColor: '#ffffff', logging: false });
      pdf.addImage(frontCanvas.toDataURL('image/png', 1.0), 'PNG', 0, 0, ID_CARD_WIDTH, ID_CARD_HEIGHT);

      pdf.addPage([ID_CARD_WIDTH, ID_CARD_HEIGHT], 'landscape');
      
      const backCanvas = await html2canvas(backRef.current, { scale: 1, useCORS: true, backgroundColor: '#ffffff', logging: false });
      pdf.addImage(backCanvas.toDataURL('image/png', 1.0), 'PNG', 0, 0, ID_CARD_WIDTH, ID_CARD_HEIGHT);

      const filename = `IDCARD_${formData.fullName.replace(/\s+/g, '_')}_${formData.idNumber}.pdf`;
      pdf.save(filename);
    } catch (err) {
      console.error(err);
      alert("Error generating PDF");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="flex flex-col xl:flex-row gap-8">
        {/* Form Section */}
        <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full xl:w-1/3 bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit"
        >
          <div className="flex items-center justify-between mb-6">
             <h2 className="text-xl font-bold text-gray-900">{formData.id ? 'Edit ID Card' : 'Register New ID'}</h2>
             <Link to="/admin/dashboard" className="text-sm text-blue-600 hover:underline">Cancel</Link>
          </div>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
               <button onClick={generateRandomID} type="button" className="col-span-1 flex items-center justify-center gap-2 bg-blue-50 text-blue-700 py-2 rounded border border-blue-100 hover:bg-blue-100 text-xs font-medium transition-colors">
                 <RefreshCw size={14} /> Auto-Gen ID #
               </button>
               <button onClick={generateRFID} type="button" className="col-span-1 flex items-center justify-center gap-2 bg-purple-50 text-purple-700 py-2 rounded border border-purple-100 hover:bg-purple-100 text-xs font-medium transition-colors">
                 <RefreshCw size={14} /> Auto-Gen RFID
               </button>
            </div>

            <div><label className="label-text">Full Name</label><input name="fullName" value={formData.fullName} onChange={handleInputChange} className="input-field uppercase focus:ring-2 focus:ring-blue-500 transition-shadow" /></div>
            
            <div className="grid grid-cols-2 gap-4">
              <div><label className="label-text">ID Number</label><input name="idNumber" value={formData.idNumber} onChange={handleInputChange} className="input-field focus:ring-2 focus:ring-blue-500 transition-shadow" /></div>
              <div><label className="label-text">Date of Birth</label><input type="text" name="dob" value={formData.dob} onChange={handleInputChange} className="input-field focus:ring-2 focus:ring-blue-500 transition-shadow" placeholder="DD-MM-YYYY" /></div>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div><label className="label-text">Gender</label><select name="gender" value={formData.gender} onChange={handleInputChange} className="input-field focus:ring-2 focus:ring-blue-500 transition-shadow"><option value="M">Male</option><option value="F">Female</option></select></div>
               <div><label className="label-text">Place of Birth</label><input name="placeOfBirth" value={formData.placeOfBirth} onChange={handleInputChange} className="input-field uppercase focus:ring-2 focus:ring-blue-500 transition-shadow" /></div>
            </div>

            <div><label className="label-text">Mother's Name</label><input name="motherName" value={formData.motherName} onChange={handleInputChange} className="input-field uppercase focus:ring-2 focus:ring-blue-500 transition-shadow" /></div>
            
            <div className="grid grid-cols-2 gap-4">
               <div><label className="label-text">Country</label><input name="country" value={formData.country} onChange={handleInputChange} className="input-field" disabled /></div>
               <div><label className="label-text">RFID Tag</label><input name="rfidTag" value={formData.rfidTag} onChange={handleInputChange} className="input-field font-mono text-xs focus:ring-2 focus:ring-blue-500 transition-shadow" /></div>
            </div>

             <div><label className="label-text">Permanent Address</label><input name="address" value={formData.address} onChange={handleInputChange} className="input-field focus:ring-2 focus:ring-blue-500 transition-shadow" /></div>

            <div className="grid grid-cols-2 gap-4">
               <div><label className="label-text">Issue Date</label><input type="text" name="issueDate" value={formData.issueDate} onChange={handleInputChange} className="input-field focus:ring-2 focus:ring-blue-500 transition-shadow" /></div>
               <div><label className="label-text">Expiry Date</label><input type="text" name="expiryDate" value={formData.expiryDate} onChange={handleInputChange} className="input-field focus:ring-2 focus:ring-blue-500 transition-shadow" /></div>
            </div>

            <div><label className="label-text">Profile Photo</label><input type="file" accept="image/*" onChange={handleFileChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-all cursor-pointer" /></div>

            <div className="pt-4 flex gap-4">
                <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={saveToDatabase} 
                    className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-3 rounded hover:bg-green-700 transition shadow-md"
                >
                    <Save size={18} /> Save Record
                </motion.button>
                <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={downloadPDF} 
                    disabled={loading} 
                    className="flex-1 flex items-center justify-center gap-2 bg-blue-900 text-white py-3 rounded hover:bg-blue-800 transition shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {loading ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                        <><Download size={18} /> Export PDF</>
                    )}
                </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Preview Section - 3D FLIP */}
        <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="flex-1 space-y-8 overflow-hidden pb-12"
        >
           <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Live Preview</h2>
              <div className="flex gap-4 items-center">
                  <span className="text-sm text-gray-500 hidden md:inline">Click card to flip</span>
                  <button onClick={() => setIsFlipped(!isFlipped)} className="flex items-center gap-1 text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded-full hover:bg-blue-200 transition">
                      <RotateCw size={14} /> Flip View
                  </button>
              </div>
           </div>
           
           <div className="flex justify-center xl:justify-start py-8">
               <div className="perspective-1000 w-[606px] h-[382px]"> 
                   {/* Scale 0.6 of 1012x638 is roughly 607x382 */}
                   <motion.div 
                        className="w-full h-full relative transform-style-3d cursor-pointer"
                        animate={{ rotateY: isFlipped ? 180 : 0 }}
                        transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
                        onClick={() => setIsFlipped(!isFlipped)}
                        whileHover={{ y: -10 }}
                   >
                       {/* Front Side */}
                       <div className="absolute inset-0 backface-hidden shadow-2xl rounded-xl overflow-hidden bg-white">
                            <div className="origin-top-left transform scale-[0.6]">
                                <IDCardTemplate data={formData} side="front" />
                            </div>
                       </div>
                       
                       {/* Back Side */}
                       <div className="absolute inset-0 backface-hidden rotate-y-180 shadow-2xl rounded-xl overflow-hidden bg-white">
                            <div className="origin-top-left transform scale-[0.6]">
                                <IDCardTemplate data={formData} side="back" />
                            </div>
                       </div>
                   </motion.div>
               </div>
           </div>
        </motion.div>
      </div>

      <div className="print-container">
          <div ref={frontRef}><IDCardTemplate data={formData} side="front" /></div>
          <div ref={backRef}><IDCardTemplate data={formData} side="back" /></div>
      </div>
      <style>{`.label-text { display: block; font-size: 0.75rem; font-weight: 600; color: #374151; margin-bottom: 0.25rem; text-transform: uppercase; } .input-field { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #d1d5db; border-radius: 0.375rem; font-size: 0.875rem; outline: none; color: #1f2937; font-weight: 500; }`}</style>
    </Layout>
  );
};

export default Generator;