
import React from 'react';
import { ID_CARD_WIDTH, ID_CARD_HEIGHT } from '../constants';
import { IDCardData } from '../types';

interface IDCardTemplateProps {
  data: IDCardData;
  scale?: number;
  side: 'front' | 'back';
  id?: string;
}

const Label = ({ somali, arabic, english }: { somali: string, arabic: string, english: string }) => (
  <div className="flex flex-row items-center gap-1.5 text-[9px] text-[#546e7a] font-bold uppercase tracking-tight leading-none mb-[2px] whitespace-nowrap">
    <span className="tracking-snug">{somali}</span>
    <span className="text-gray-300 font-light text-[10px]">/</span>
    <span className="font-serif text-[11px] text-[#546e7a] -mt-[2px]" dir="rtl">{arabic}</span>
    <span className="text-gray-300 font-light text-[10px]">/</span>
    <span>{english}</span>
  </div>
);

// Standard ID-1 ISO 7810 size (85.60 × 53.98 mm)
// At 300 DPI, 1mm ~ 11.8px
// Width: ~1011px, Height: ~638px
// The constants ID_CARD_WIDTH (1012) and ID_CARD_HEIGHT (638) are aligned with this standard.

export const IDCardTemplate: React.FC<IDCardTemplateProps> = ({ data, scale = 1, side, id }) => {
  const containerStyle: React.CSSProperties = {
    width: `${ID_CARD_WIDTH}px`,
    height: `${ID_CARD_HEIGHT}px`,
    transform: `scale(${scale})`,
    transformOrigin: 'top left',
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#fff',
    fontFamily: 'Arial, sans-serif',
    color: '#000',
    boxSizing: 'border-box'
  };

  const BackgroundPattern = () => (
    <div className="absolute inset-0 pointer-events-none z-0">
      <div className="absolute inset-0 bg-gradient-to-br from-[#A8DDE9] via-[#EAF7FA] to-[#C8EBF3]"></div>
      <div className="absolute top-0 left-0 w-[45%] h-full opacity-30 bg-gradient-to-r from-[#2563eb] to-transparent" style={{ clipPath: 'ellipse(80% 130% at 0% 50%)', mixBlendMode: 'multiply' }}></div>
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#1e3a8a 0.5px, transparent 0.5px)', backgroundSize: '6px 6px' }}></div>
      <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
        <path d="M0,100 Q250,50 500,100 T1000,100" fill="none" stroke="#0ea5e9" strokeWidth="0.5" />
        <path d="M0,120 Q250,70 500,120 T1000,120" fill="none" stroke="#0ea5e9" strokeWidth="0.5" />
        <path d="M0,500 Q250,550 500,500 T1000,500" fill="none" stroke="#0ea5e9" strokeWidth="0.5" />
      </svg>
    </div>
  );

  const COAT_OF_ARMS = "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Coat_of_arms_of_Somalia.svg/240px-Coat_of_arms_of_Somalia.svg.png";
  const FLAG = "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Flag_of_Somalia.svg/320px-Flag_of_Somalia.svg.png";
  
  const qrData = data.qrValue || "106021102095"; 
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrData)}&ecc=M&margin=0`;

  const QRCodeDisplay = () => (
      <img src={qrUrl} alt="Security QR" className="w-full h-full object-contain mix-blend-multiply contrast-125" />
  );

  if (side === 'front') {
    return (
      <div id={id} style={containerStyle} className="rounded-none relative print:shadow-none bg-white">
        <BackgroundPattern />
        <div className="absolute top-0 left-0 w-full h-[155px] z-10 px-10 pt-5 flex justify-between items-start">
            <div className="w-[125px] h-[125px] flex items-center justify-center -mt-2 -ml-2">
                <img src={COAT_OF_ARMS} className="w-full h-full object-contain drop-shadow-sm" alt="Coat of Arms" />
            </div>
            <div className="flex-1 flex flex-col items-center pt-1 text-[#1e293b]">
                <h1 className="text-[26px] font-bold tracking-tight leading-none mb-1.5 text-[#21314d]">Jamhuuriyadda Federaalka Soomaaliya</h1>
                <h2 className="text-[25px] font-serif font-bold leading-none mb-1 text-[#21314d]">جمهورية الصومال الفيدرالية</h2>
                <h2 className="text-[23px] font-bold tracking-tight leading-none mb-3 text-[#21314d]">Federal Republic of Somalia</h2>
                <div className="flex flex-col items-center w-full mt-0.5">
                    <span className="text-[16px] font-bold text-[#1e293b] tracking-wide mb-0.5">Kaarka Aqoonsiga</span>
                    <div className="flex items-center justify-center gap-2 w-full py-0">
                        <span className="text-[19px] font-bold uppercase tracking-wide text-black">IDENTITY CARD</span>
                        <span className="text-[18px] text-gray-400 font-light">/</span>
                        <span className="text-[21px] font-serif font-bold text-black" dir="rtl">بطاقة الهوية</span>
                    </div>
                </div>
            </div>
            <div className="w-[110px] h-[75px] mt-4 shadow-sm border-[3px] border-white ml-2">
                <img src={FLAG} className="w-full h-full object-cover" alt="Flag" />
            </div>
        </div>
        <div className="absolute top-[180px] left-0 w-full bottom-0 z-10 px-10 flex">
            <div className="w-[140px] flex flex-col pt-8 relative items-center pl-2">
                 <div className="w-[115px] h-[78px] rounded-sm bg-[#C59B45] shadow-sm border border-[#b8860b]/30 flex items-center justify-center relative overflow-hidden mb-20"
                      style={{ background: 'linear-gradient(135deg, #ccaa66 0%, #f9eeb6 25%, #d4b876 50%, #fdfcdc 75%, #c59f52 100%)' }}>
                     <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, #8a6d3b 1px, transparent 1px)', backgroundSize: '3px 3px' }}></div>
                     <div className="text-white drop-shadow-sm transform scale-125">
                        <svg viewBox="0 0 24 24" className="w-10 h-10 fill-white"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                     </div>
                 </div>
                 <div className="w-[115px] h-[115px] rounded-full overflow-hidden border border-white/40 bg-slate-200/30 mix-blend-multiply relative shadow-inner -ml-3">
                     {data.photoUrl && <img src={data.photoUrl} className="w-full h-full object-cover grayscale opacity-40 contrast-125" alt="ghost" /> }
                     <div className="absolute inset-0 flex items-center justify-center pt-6 pr-1">
                         <span className="text-[22px] font-bold text-slate-500/60 font-mono tracking-widest drop-shadow-sm">3894</span>
                     </div>
                 </div>
            </div>
            <div className="flex-1 pt-3 pl-5 pr-2">
                <div className="mb-4">
                    <Label somali="Lambarka aqoonsiga" arabic="رقم الهوية" english="Identity Number" />
                    <div className="text-[34px] font-bold text-black tracking-wider font-sans leading-none mt-0.5">{data.idNumber}</div>
                </div>
                <div className="mb-5">
                    <Label somali="Magaca" arabic="الاسم" english="Name" />
                    <div className="text-[24px] font-bold text-[#1e293b] uppercase tracking-wide leading-tight line-clamp-2">{data.fullName}</div>
                </div>
                <div className="flex h-[45px] mb-4 items-start">
                    <div className="w-[110px] h-full">
                        <Label somali="Jinsiga" arabic="الجنس" english="Sex" />
                        <div className="text-[19px] font-bold text-[#1e293b] mt-0.5">{data.gender === 'M' ? 'Male' : 'Female'}</div>
                    </div>
                    <div className="h-[35px] w-[1.5px] bg-[#94a3b8] mx-2 mt-1"></div>
                    <div className="pl-2 h-full">
                        <Label somali="Taariikhda Dhalashada" arabic="الميلاد" english="Date of Birth" />
                        <div className="text-[19px] font-bold text-[#1e293b] mt-0.5 tracking-wide">{data.dob}</div>
                    </div>
                </div>
                 <div className="flex h-[45px] items-start">
                    <div className="w-[170px] h-full">
                        <Label somali="Taariikhda la bixiyay" arabic="الاصدار" english="Date of Issue" />
                        <div className="text-[19px] font-bold text-[#1e293b] mt-0.5 tracking-wide">{data.issueDate}</div>
                    </div>
                    <div className="h-[35px] w-[1.5px] bg-[#94a3b8] mx-2 mt-1"></div>
                    <div className="pl-2 h-full">
                        <Label somali="Taariikhda uu dhacayo" arabic="الانتهاء" english="Date of Expiry" />
                        <div className="text-[19px] font-bold text-[#1e293b] mt-0.5 tracking-wide">{data.expiryDate}</div>
                    </div>
                </div>
            </div>
            <div className="w-[250px] pt-3 flex flex-col items-center pr-2">
                <div className="w-[210px] h-[260px] bg-slate-200 rounded-sm overflow-hidden shadow-sm relative border-[1px] border-gray-300">
                     {data.photoUrl ? <img src={data.photoUrl} className="w-full h-full object-cover" alt="Main" /> : <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold">PHOTO</div> }
                </div>
                <div className="mt-3 w-[200px] text-center relative px-1">
                    <div className="h-14 flex items-end justify-center overflow-hidden pb-1">
                        <span className="font-signature text-[42px] text-slate-700 transform -rotate-2 opacity-85 whitespace-nowrap">{data.signature || data.fullName.split(' ')[0]}</span>
                    </div>
                    <div className="border-t-[1.5px] border-[#64748b] w-full mx-auto"></div>
                    <p className="text-[11px] font-bold text-[#475569] uppercase mt-1 tracking-wider">Holder's Signature</p>
                </div>
            </div>
        </div>
      </div>
    );
  }

  // === BACK SIDE ===
  // Calculate MRZ
  const cleanID = data.idNumber.replace(/[^A-Z0-9]/g, '');
  const mrz1 = `I<SOM${cleanID}<<<<${data.qrValue || '095118953026751'}`;
  const mrz2 = `9901018M3502066SOM20250206<<<7`;
  const mrz3 = `${data.fullName.split(' ')[2] || 'ISSE'}<<${data.fullName.split(' ')[0]}<${data.fullName.split(' ')[1] || ''}<<<<<<<<<<<<<<<`.toUpperCase();

  return (
    <div id={id} style={containerStyle} className="rounded-none relative bg-white overflow-hidden print:shadow-none">
       <BackgroundPattern />
       <div className="absolute inset-0 p-8 z-10 flex flex-col">
          <div className="flex h-[180px] border-b-[0.5px] border-dashed border-gray-400/50 pb-2">
             <div className="w-28 pt-3 pl-2">
                 <div className="w-[75px] h-[95px] bg-slate-100 border border-slate-300 grayscale opacity-70 mix-blend-multiply rounded-sm">
                    {data.photoUrl && <img src={data.photoUrl} className="w-full h-full object-cover" alt="ghost-back" />}
                 </div>
             </div>
             <div className="flex-1 px-2 pt-5">
                 <div className="border-b-[1.5px] border-gray-400 pb-0.5 mb-1.5 inline-block w-full">
                     <Label somali="Cinwaanka Joogtada ah" arabic="العنوان الدائم" english="Permanent Address" />
                 </div>
                 <div className="text-[21px] font-bold text-[#334155] leading-tight mb-0.5 font-sans uppercase line-clamp-2">{data.address}</div>
                 <div className="text-[21px] font-bold text-[#475569] font-sans">Yaaqshid, Banaadir, Somalia</div>
                 
                 {data.rfidTag && (
                    <div className="mt-4 flex flex-col">
                        <Label somali="Aqoonsiga RFID" arabic="بطاقة RFID" english="RFID Tag" />
                        <div className="text-[16px] font-mono font-bold text-[#546e7a]">{data.rfidTag}</div>
                    </div>
                 )}
             </div>
             <div className="w-[160px] pt-2 pr-2 flex justify-end">
                 <div className="bg-white p-1.5 border border-slate-300 inline-block h-fit">
                    <div className="w-[115px] h-[115px]">
                        <QRCodeDisplay />
                    </div>
                 </div>
             </div>
          </div>
          <div className="flex-1 flex items-end justify-between pb-10 px-4 relative">
              <div className="text-[28px] font-mono font-bold text-[#475569] tracking-widest pl-2 mb-2">{data.qrValue || '106021102095'}</div>
              <div className="flex flex-col items-center w-[350px] absolute right-6 bottom-6">
                  <div className="h-20 w-full flex items-center justify-center relative mb-0">
                      <svg viewBox="0 0 200 60" className="w-40 h-full text-[#1e293b] fill-none stroke-current stroke-[2px]">
                         <path d="M40,50 C60,20 90,60 120,10 S170,40 170,30" />
                         <path d="M90,30 L100,50 L110,20" />
                         <path d="M50,35 L160,35" strokeWidth="1" strokeDasharray="5,5" />
                      </svg>
                  </div>
                  <div className="border-t-[1.5px] border-[#64748b] w-full mb-1"></div>
                  <div className="text-center leading-[1.2] text-[#334155] w-full">
                      <div className="text-[9.5px] font-bold uppercase tracking-tight text-[#1e293b]">Dilwaan-hayaha Guud ee Aqoonsiga Qaranka</div>
                      <div className="text-[11px] font-serif font-bold text-[#1e293b] my-0.5">المسجل العام للهوية الوطنية</div>
                      <div className="text-[9.5px] font-bold uppercase tracking-tight text-[#1e293b]">Registrar General of National ID</div>
                  </div>
              </div>
          </div>
          <div className="h-[150px] flex flex-col justify-center pb-2 pl-6">
               <div className="font-mrz text-[30px] leading-[1.55] tracking-[0.14em] text-[#1e293b] uppercase antialiased">
                   <p>{data.mrz ? data.mrz.split('\n')[0] : mrz1}</p>
                   <p>{data.mrz ? data.mrz.split('\n')[1] : mrz2}</p>
                   <p className="truncate">{data.mrz ? data.mrz.split('\n')[2] : mrz3}</p>
               </div>
          </div>
       </div>
    </div>
  );
};
