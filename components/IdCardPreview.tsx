import React, { useRef, useEffect, useState } from 'react';
import { UserData } from '../types';

interface IdCardPreviewProps {
  userData: UserData;
  onCreateNew: () => void;
  logoUrl: string;
}

const IdCardPreview: React.FC<IdCardPreviewProps> = ({ userData, onCreateNew, logoUrl }) => {
  const frontRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);

  const [expiryDate, setExpiryDate] = useState('');
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    const now = new Date();
    const expiry = new Date(now);
    expiry.setDate(now.getDate() + 365);
    const formattedExpiry = expiry.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
    setExpiryDate(formattedExpiry);
  }, []);

  const handleDownloadBoth = async () => {
    const frontElement = frontRef.current;
    const backElement = backRef.current;
    if (!frontElement || !backElement) {
        alert("Cannot download, card elements not found.");
        return;
    }
    
    if (typeof (window as any).html2canvas === 'undefined' || typeof (window as any).jspdf === 'undefined') {
      alert("Error: PDF generation libraries could not be loaded.");
      return;
    }

    // Temporarily remove the rotation class for html2canvas to capture the back correctly
    backElement.classList.remove('transform-rotate-y-180');

    try {
      const html2canvas = (window as any).html2canvas;
      const { jsPDF } = (window as any).jspdf;

      const frontCanvas = await html2canvas(frontElement, { scale: 4, useCORS: true, backgroundColor: null });
      const backCanvas = await html2canvas(backElement, { scale: 4, useCORS: true, backgroundColor: null });
      
      const frontImgData = frontCanvas.toDataURL('image/png');
      const backImgData = backCanvas.toDataURL('image/png');
      
      const cardWidthMM = 90; 
      const cardHeightMM = cardWidthMM * (508 / 320);
      
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

      const a4Width = pdf.internal.pageSize.getWidth();
      const a4Height = pdf.internal.pageSize.getHeight();
      
      // Arrange cards side-by-side with a gap for cutting
      const gap = 10;
      const totalCardWidth = (cardWidthMM * 2) + gap;
      const xMargin = (a4Width - totalCardWidth) > 0 ? (a4Width - totalCardWidth) / 2 : 0;
      const yMargin = (a4Height - cardHeightMM) > 0 ? (a4Height - cardHeightMM) / 2 : 0;

      pdf.addImage(frontImgData, 'PNG', xMargin, yMargin, cardWidthMM, cardHeightMM);
      pdf.addImage(backImgData, 'PNG', xMargin + cardWidthMM + gap, yMargin, cardWidthMM, cardHeightMM);
      
      pdf.save(`ID-Card-${userData.name.replace(/\s/g, '_')}.pdf`);

    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Sorry, an error occurred while generating the PDF.");
    } finally {
      // Restore the rotation class
      backElement.classList.add('transform-rotate-y-180');
    }
  };

  const toCamelCase = (str: string) => {
    if (!str) return '';
    return str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
  };

  const getNameFontSize = (name: string) => {
    const length = name.length;
    if (length > 20) return '1.5rem';
    if (length > 15) return '2rem';
    if (length > 12) return '2.25rem';
    return '2.5rem';
  };

  return (
    <div className="card-preview-container bg-white/80 dark:bg-gray-800/80 p-6 sm:p-8 rounded-xl shadow-lg backdrop-blur-md">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800 dark:text-white print:hidden">
        Your ID Card is Ready!
      </h2>

      <div 
        className="w-[320px] h-[508px] mx-auto perspective"
        onClick={() => setIsFlipped(!isFlipped)}
        title="Click to flip"
      >
        <div 
          className="relative w-full h-full transition-transform duration-700 transform-style-3d"
          style={{ transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
        >
          {/* Front of the ID Card */}
          <div ref={frontRef} className="absolute w-full h-full backface-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden font-sans flex flex-col" style={{ backgroundColor: '#e9f5ff' }}>
             <div className="p-4 flex items-center" style={{ backgroundColor: '#1E5A9B' }}>
              <div className="h-28 w-28 mr-4 flex-shrink-0 rounded-full bg-white p-1 flex items-center justify-center shadow-md">
                <img src={logoUrl} alt="Logo" className="h-full w-full object-contain rounded-full" />
              </div>
              <div className="text-white text-center">
                <p className="text-base font-bold leading-tight">அருணை ஒருவழிப் பாதை</p>
                <p className="text-base font-bold leading-tight">ஓட்டுநர் நலச்சங்கம்</p>
                <p className="text-sm leading-tight mt-1">திருவண்ணாமலை</p>
                <p className="text-xs leading-tight mt-1">பதிவு எண்: 14/2025</p>
              </div>
            </div>

            <div className="flex-grow flex flex-col items-center justify-start p-4 pt-4 space-y-2">
              <div className="w-44 h-44 rounded-lg object-cover border-4 border-white dark:border-gray-600 shadow-lg overflow-hidden">
                  {userData.photoUrl && <img src={userData.photoUrl} alt="User" className="w-full h-full object-cover" />}
              </div>

              <div className="text-center w-full">
                <h4 
                  className="font-extrabold text-black break-words"
                  style={{ fontSize: getNameFontSize(userData.name), lineHeight: '1.1' }}
                >{toCamelCase(userData.name)}</h4>
                <p className="font-mono font-bold text-sm text-black mt-2 tracking-wider">{userData.idNumber}</p>
                
                <div className="mt-4 text-center mx-auto">
                    <p className="font-semibold text-gray-600 dark:text-gray-400 text-xs">MOBILE NUMBER</p>
                    <p className="font-mono font-bold text-lg text-black">{userData.mobileNumber}</p>
                </div>
                 <div className="mt-2 text-center mx-auto">
                    <p className="font-semibold text-gray-600 dark:text-gray-400 text-xs">DRIVING LICENSE NUMBER</p>
                    <p className="font-mono font-bold text-lg text-black break-all">{userData.licenseNumber}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Back of the ID Card */}
          <div ref={backRef} className="absolute w-full h-full backface-hidden bg-white rounded-2xl shadow-2xl overflow-hidden font-sans flex flex-col transform-rotate-y-180 p-6 text-center border-4 border-blue-800">
            <div className="absolute inset-0 w-full h-full bg-no-repeat bg-center opacity-10" style={{ backgroundImage: `url(${logoUrl})`, backgroundSize: '80%' }}></div>
            
            <div className="relative z-10 text-blue-800">
                <p className="text-lg font-bold leading-tight">அருணை ஒருவழிப் பாதை ஓட்டுநர் நலச்சங்கம்</p>
                <p className="text-sm leading-tight">திருவண்ணாமலை</p>
                <p className="text-sm leading-tight mt-1">பதிவு எண்: 14/2025</p>
            </div>

            <div className="relative z-10 flex-grow flex flex-col items-center justify-center w-full space-y-6">
                <div>
                    <p className="text-sm font-semibold text-blue-600">Blood Group</p>
                    <p className="text-3xl font-extrabold text-red-600">{userData.bloodGroup}</p>
                </div>
                <div>
                    <p className="text-sm font-semibold text-blue-600">Date of Birth</p>
                    <p className="text-lg font-bold font-mono text-blue-800">{new Date(userData.dob).toLocaleDateString('en-GB')}</p>
                </div>
                <div>
                    <p className="text-sm font-semibold text-blue-600">Address</p>
                    <p className="text-md font-semibold break-words max-w-xs mx-auto text-blue-800">{userData.address}</p>
                </div>
            </div>

            <div className="relative z-10">
                <div className="mb-4">
                    <p className="text-sm font-semibold text-blue-600">VALID TILL</p>
                    <p className="text-lg font-bold font-mono text-blue-800">{expiryDate}</p>
                </div>
                <div className="text-xs text-blue-500">
                    <p>If found, please return to the nearest association office.</p>
                </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-8 flex flex-col sm:flex-row justify-center items-center flex-wrap gap-4 print:hidden">
        <button
          onClick={() => setIsFlipped(!isFlipped)}
          className="w-full sm:w-auto flex items-center justify-center px-6 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-gray-600 hover:bg-gray-700"
        >
          Flip Card
        </button>
        <button
          onClick={handleDownloadBoth}
          className="w-full sm:w-auto flex items-center justify-center px-6 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700"
        >
          Download for Print
        </button>
        <button
          onClick={onCreateNew}
          className="w-full sm:w-auto flex items-center justify-center px-6 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
        >
          Create New
        </button>
      </div>
      <style>{`
        .perspective { perspective: 1000px; }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
        .transform-rotate-y-180 { transform: rotateY(180deg); }
        @media print {
          @page {
            size: A4 landscape;
            margin: 1cm;
          }
          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            background: #fff !important;
          }
          .card-preview-container {
            padding: 0 !important;
            margin: 0 !important;
            background: none !important;
            box-shadow: none !important;
            backdrop-filter: none !important;
          }
          .perspective {
            height: auto;
            width: 100%;
            perspective: none;
            margin: 0 auto;
          }
          .perspective > div { /* The flipping container */
            position: static;
            transform: none !important;
            display: flex;
            justify-content: center;
            align-items: flex-start;
            gap: 20px;
            width: 100%;
            height: 100%;
          }
          .perspective > div > div { /* Front and Back cards */
            position: static !important;
            transform: none !important;
            backface-visibility: visible !important;
            display: flex !important;
            page-break-inside: avoid;
            box-shadow: none !important;
            border: 1px solid #ccc; /* Add a faint border for cutting */
          }
          /* FIX: Explicitly target the back of the card to remove the mirror effect */
          .perspective > div > .transform-rotate-y-180 {
            transform: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default IdCardPreview;