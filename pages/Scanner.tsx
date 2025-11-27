import React, { useState, useEffect, useRef } from 'react';
import { Upload, Search, CheckCircle, XCircle, Camera, Keyboard, ArrowLeft, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { motion, AnimatePresence } from 'framer-motion';
import { scanIDCardImage } from '../services/geminiService';
import { StorageService } from '../services/storageService';
import { IDCardData } from '../types';

const Scanner = () => {
  const [activeTab, setActiveTab] = useState<'manual' | 'qr' | 'image'>('manual');
  
  // Verification State
  const [manualInput, setManualInput] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<'idle' | 'verified' | 'failed' | 'not_found'>('idle');
  const [isScanning, setIsScanning] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // QR Scan State
  const [isQrScannerActive, setIsQrScannerActive] = useState(false);
  const qrRef = useRef<Html5Qrcode | null>(null);
  const scannerContainerId = "qr-reader-container";
  
  // --- Manual Verification ---
  const handleManualVerify = (e: React.FormEvent) => {
      e.preventDefault();
      verifyData(manualInput);
  };

  // --- Common Verification Logic ---
  const verifyData = (inputValue: string | undefined) => {
      if (!inputValue) {
          setVerificationStatus('failed');
          return;
      }

      const match = StorageService.verifyIdentity(inputValue);
      
      if (match) {
        setVerificationStatus('verified');
        StorageService.logScan({
            extractedData: { idNumber: match.idNumber }, // Only logging ID number internally
            matchStatus: 'matched',
            confidence: 1.0
        });
      } else {
        setVerificationStatus('not_found');
        StorageService.logScan({
            extractedData: { idNumber: inputValue },
            matchStatus: 'not_found',
            confidence: 1.0
        });
      }
  };

  // --- Image Upload Handlers ---
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setVerificationStatus('idle');
      };
      reader.readAsDataURL(file);
    }
  };

  const performImageScan = async () => {
    if (!selectedImage) return;
    setIsScanning(true);
    
    try {
      const extractedData = await scanIDCardImage(selectedImage);
      if (!extractedData) throw new Error("Could not extract data");
      
      verifyData(extractedData.idNumber);

    } catch (error) {
      console.error(error);
      alert("Scanning failed. Please ensure the image is clear and try again.");
    } finally {
      setIsScanning(false);
    }
  };

  // --- QR Scan Handlers ---
  const startQrScanner = () => {
     if (isQrScannerActive) return;

     setIsQrScannerActive(true);
     setVerificationStatus('idle');

     setTimeout(async () => {
        try {
            if (qrRef.current) {
                try {
                    if (qrRef.current.isScanning) {
                        await qrRef.current.stop();
                    }
                    qrRef.current.clear();
                } catch(e) {}
            }

            const html5QrCode = new Html5Qrcode(scannerContainerId);
            qrRef.current = html5QrCode;
            
            await html5QrCode.start(
                { facingMode: "environment" }, 
                { fps: 10, qrbox: { width: 250, height: 250 } }, 
                (decodedText) => {
                    handleQrSuccess(decodedText);
                },
                () => {}
            );
        } catch (err) {
            alert("Camera error. Please allow permissions.");
            setIsQrScannerActive(false);
        }
     }, 300);
  };

  const stopQrScanner = async () => {
      if (qrRef.current && isQrScannerActive) {
          try {
            await qrRef.current.stop();
            qrRef.current.clear();
          } catch(err) {}
      }
      setIsQrScannerActive(false);
  };

  const handleQrSuccess = (decodedText: string) => {
      try { new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg').play(); } catch(e){}
      stopQrScanner();

      // Handle custom ID format ID:XXX|Name or raw Text
      let lookupValue = decodedText;

      if (decodedText.startsWith('ID:')) {
          const parts = decodedText.replace('ID:', '').split('|');
          if (parts.length > 0) {
              lookupValue = parts[0];
          }
      }

      verifyData(lookupValue);
  };

  useEffect(() => {
      return () => {
          if (qrRef.current && qrRef.current.isScanning) {
             qrRef.current.stop().catch(console.error);
          }
      };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
       {/* Public Header */}
       <header className="bg-white border-b border-gray-200 p-4">
           <div className="container mx-auto flex items-center justify-between">
               <Link to="/" className="flex items-center gap-2 text-gray-700 hover:text-blue-900 font-medium transition-colors hover:bg-gray-100 px-3 py-1.5 rounded-lg">
                   <ArrowLeft size={20} /> Back to Home
               </Link>
               <h1 className="text-xl font-bold text-blue-900 hidden md:block">Public ID Verification</h1>
               <div className="w-20"></div>
           </div>
       </header>

      <div className="max-w-4xl mx-auto space-y-6 p-6 w-full flex-1 flex flex-col justify-center">
        {/* Navigation Tabs */}
        <div className="flex border-b border-gray-200 mb-6 bg-white rounded-t-xl shadow-sm overflow-hidden">
            {['manual', 'qr', 'image'].map((tab) => (
                <button 
                    key={tab}
                    onClick={() => { setActiveTab(tab as any); stopQrScanner(); }}
                    className={`flex-1 py-4 font-medium transition-all duration-200 relative overflow-hidden ${activeTab === tab ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                    <div className="flex items-center justify-center gap-2 relative z-10">
                        {tab === 'manual' && <Keyboard size={18} />}
                        {tab === 'qr' && <Camera size={18} />}
                        {tab === 'image' && <Upload size={18} />}
                        <span className="capitalize">{tab === 'qr' ? 'Live Scanner' : tab === 'image' ? 'Image OCR' : 'Manual Input'}</span>
                    </div>
                </button>
            ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           {/* Input Area */}
           <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[350px] relative overflow-hidden">
              
              {/* Tab 1: Manual Input */}
              {activeTab === 'manual' && (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }} 
                    animate={{ opacity: 1, x: 0 }} 
                    exit={{ opacity: 0 }}
                    className="h-full flex flex-col justify-center"
                  >
                      <h3 className="text-lg font-bold mb-4">Enter ID Details</h3>
                      <form onSubmit={handleManualVerify} className="space-y-4">
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">ID Number</label>
                              <input 
                                  type="text" 
                                  value={manualInput} 
                                  onChange={(e) => setManualInput(e.target.value)} 
                                  placeholder="e.g. 18953026751"
                                  className="w-full p-4 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow focus:shadow-md"
                                  required
                              />
                              <p className="text-xs text-gray-400 mt-2">Type the ID number exactly as shown on the card.</p>
                          </div>
                          <motion.button 
                            whileHover={{ scale: 1.02 }} 
                            whileTap={{ scale: 0.98 }}
                            type="submit" 
                            className="w-full bg-blue-900 text-white py-4 rounded-lg font-bold hover:bg-blue-800 flex items-center justify-center gap-2 shadow-md"
                          >
                              <Search size={20} /> Check Validity
                          </motion.button>
                      </form>
                  </motion.div>
              )}

              {/* Tab 2: Live QR Scanner */}
              {activeTab === 'qr' && (
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }}
                    className="flex flex-col h-full"
                  >
                    <h3 className="font-bold text-gray-900 mb-4">Scan QR Code</h3>
                    <div className="flex-1 bg-black rounded-xl overflow-hidden relative flex flex-col items-center justify-center min-h-[300px]">
                        {!isQrScannerActive && (
                             <div className="absolute inset-0 flex items-center justify-center z-10 bg-gray-900/90">
                                <motion.button 
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={startQrScanner} 
                                    className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:bg-blue-700 shadow-lg shadow-blue-500/30"
                                >
                                    <Camera size={20} /> Activate Camera
                                </motion.button>
                             </div>
                        )}
                        <div id={scannerContainerId} className="w-full h-full bg-black relative z-0"></div>
                        
                        {/* Pulse Ring Animation when scanning */}
                        {isQrScannerActive && (
                            <div className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center">
                                <motion.div 
                                    className="w-64 h-64 border-2 border-blue-400 rounded-lg opacity-50"
                                    animate={{ 
                                        scale: [1, 1.05, 1],
                                        opacity: [0.5, 1, 0.5],
                                        boxShadow: ["0 0 0 0px rgba(60, 161, 255, 0)", "0 0 0 20px rgba(60, 161, 255, 0)"]
                                    }}
                                    transition={{ duration: 1.5, repeat: Infinity }}
                                />
                                <div className="absolute top-0 w-full h-1 bg-blue-500 shadow-[0_0_20px_2px_rgba(59,130,246,0.8)] animate-[scan_2s_ease-in-out_infinite]" style={{ animationName: 'scanDown', animationDuration: '2s', animationIterationCount: 'infinite' }}></div>
                            </div>
                        )}
                    </div>
                    {isQrScannerActive && (
                        <motion.button 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            onClick={stopQrScanner} 
                            className="w-full mt-4 bg-red-100 text-red-700 py-3 rounded-lg font-bold hover:bg-red-200 transition-colors"
                        >
                            Stop Camera
                        </motion.button>
                    )}
                  </motion.div>
              )}

              {/* Tab 3: Image OCR */}
              {activeTab === 'image' && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="h-full flex flex-col"
                  >
                    <h3 className="font-bold text-gray-900 mb-4">Upload ID Image</h3>
                    <div className="border-2 border-dashed border-gray-300 rounded-xl flex-1 flex flex-col items-center justify-center p-4 bg-gray-50 relative overflow-hidden min-h-[250px] group hover:border-blue-400 transition-colors">
                        {selectedImage ? (
                            <img src={selectedImage} alt="Scan Target" className="max-w-full max-h-[300px] object-contain shadow-lg rounded-lg" />
                        ) : (
                            <div className="text-center text-gray-400 group-hover:text-blue-500 transition-colors">
                                <Upload size={48} className="mx-auto mb-2 opacity-50" />
                                <p>Click to upload ID image</p>
                            </div>
                        )}
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                    </div>
                    <motion.button 
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={performImageScan} 
                        disabled={!selectedImage || isScanning} 
                        className="w-full mt-4 bg-blue-900 text-white py-3 rounded-lg font-bold hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        {isScanning ? (
                            <span className="flex items-center justify-center gap-2">
                                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                Scanning...
                            </span>
                        ) : 'Analyze & Verify'}
                    </motion.button>
                  </motion.div>
              )}
           </div>

           {/* Result Panel (PUBLIC VIEW - RESTRICTED) */}
           <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full flex flex-col relative overflow-hidden">
              <h3 className="font-bold text-gray-900 mb-4">Verification Result</h3>
              
              <AnimatePresence mode="wait">
                {verificationStatus === 'idle' && (
                    <motion.div 
                        key="idle"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex-1 flex flex-col items-center justify-center text-gray-400 opacity-60"
                    >
                        <ShieldCheck size={80} className="mb-4 text-blue-100" />
                        <p className="text-center max-w-xs">Enter an ID number or scan to verify its validity in the national database.</p>
                    </motion.div>
                )}

                {verificationStatus === 'verified' && (
                    <motion.div 
                        key="verified"
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        className="flex-1 flex flex-col items-center justify-center"
                    >
                        <div className="text-center">
                            <motion.div 
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                                className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-green-200 shadow-lg"
                            >
                                <CheckCircle size={48} className="text-green-600" />
                            </motion.div>
                            <h2 className="text-3xl font-bold text-green-700 mb-2">Valid ID</h2>
                            <p className="text-gray-500">The scanned ID exists in the database.</p>
                            <motion.div 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200"
                            >
                                <p className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-1">Status Code</p>
                                <p className="font-mono text-lg font-bold text-gray-800">ACTIVE - VERIFIED</p>
                            </motion.div>
                        </div>
                    </motion.div>
                )}

                {verificationStatus === 'not_found' && (
                    <motion.div 
                        key="not_found"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="flex-1 flex flex-col items-center justify-center"
                    >
                        <div className="text-center">
                             <motion.div 
                                animate={{ x: [0, -10, 10, -10, 10, 0] }}
                                transition={{ duration: 0.5 }}
                                className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-red-200 shadow-lg"
                             >
                                <XCircle size={48} className="text-red-600" />
                            </motion.div>
                            <h2 className="text-3xl font-bold text-red-700 mb-2">ID Not Found</h2>
                            <p className="text-gray-500">The entered ID does not exist in our records.</p>
                            <div className="mt-8 p-4 bg-red-50 rounded-lg border border-red-100">
                                <p className="text-sm text-red-600 font-medium">Please check the number and try again.</p>
                            </div>
                        </div>
                    </motion.div>
                )}

                {verificationStatus === 'failed' && (
                     <motion.div 
                        key="failed"
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }}
                        className="text-center flex-1 flex items-center justify-center"
                    >
                        <p className="text-red-600 bg-red-50 px-4 py-2 rounded-lg border border-red-100">Verification Failed. Please provide valid input.</p>
                     </motion.div>
                )}
              </AnimatePresence>
           </div>
        </div>
      </div>
      <style>{`
        @keyframes scanDown {
            0% { top: 0; opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default Scanner;