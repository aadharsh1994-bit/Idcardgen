import React, { useState, useEffect } from 'react';
import { UserData } from './types';
import Header from './components/Header';
import IdCardForm from './components/IdCardForm';
import IdCardPreview from './components/IdCardPreview';
import CameraCapture from './components/CameraCapture';
import ImageCropper from './components/ImageCropper';
import LogoUploader from './components/LogoUploader';
import { DEFAULT_LOGO_URL, LOCAL_STORAGE_LOGO_KEY } from './assets';

const App: React.FC = () => {
  const [userData, setUserData] = useState<UserData>({
    name: '',
    idNumber: '',
    licenseNumber: '',
    photoUrl: null,
    dob: '',
    mobileNumber: '',
    address: '',
    bloodGroup: '',
  });
  const [isCardGenerated, setIsCardGenerated] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const [logoUrl, setLogoUrl] = useState<string>(DEFAULT_LOGO_URL);
  const [isLogoUploaderOpen, setIsLogoUploaderOpen] = useState(false);

  useEffect(() => {
    const savedLogo = localStorage.getItem(LOCAL_STORAGE_LOGO_KEY);
    if (savedLogo) {
      setLogoUrl(savedLogo);
    }
  }, []);

  const handleGenerateCard = () => {
    if (!userData.name || !userData.idNumber || !userData.licenseNumber || !userData.photoUrl || !userData.dob || !userData.mobileNumber || !userData.address || !userData.bloodGroup) {
      alert('Please fill in all fields, including AWTA Number and blood group, and provide a photo.');
      return;
    }

    if (logoUrl === DEFAULT_LOGO_URL) {
      alert('Please upload the association logo before generating the ID card.');
      setIsLogoUploaderOpen(true);
      return;
    }

    const mobileRegex = /^\d{10}$/;
    if (!mobileRegex.test(userData.mobileNumber)) {
      alert('Please enter a valid 10-digit mobile number.');
      return;
    }

    const dob = new Date(userData.dob);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isNaN(dob.getTime())) {
      alert('The date of birth entered is not valid. Please correct it.');
      return;
    }

    if (dob > today) {
      alert('Date of birth cannot be in the future.');
      return;
    }

    let age = today.getFullYear() - dob.getFullYear();
    const monthDifference = today.getMonth() - dob.getMonth();
    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < dob.getDate())) {
      age--;
    }

    if (age < 18) {
      alert('You must be at least 18 years old to have a driving license.');
      return;
    }
    
    setIsCardGenerated(true);
  };

  const handleCreateNew = () => {
    setUserData({
      name: '',
      idNumber: '',
      licenseNumber: '',
      photoUrl: null,
      dob: '',
      mobileNumber: '',
      address: '',
      bloodGroup: '',
    });
    setIsCardGenerated(false);
  };
  
  const handleImageSelect = (dataUrl: string) => {
    setImageToCrop(dataUrl);
  };

  const handlePhotoCapture = (dataUrl: string) => {
    setIsCameraOpen(false);
    setImageToCrop(dataUrl);
  };

  const handleCropComplete = (croppedDataUrl: string) => {
    setUserData(prev => ({ ...prev, photoUrl: croppedDataUrl }));
    setImageToCrop(null);
  };

  const handleCropCancel = () => {
    setImageToCrop(null);
  };

  const handleLogoUpload = (dataUrl: string) => {
    localStorage.setItem(LOCAL_STORAGE_LOGO_KEY, dataUrl);
    setLogoUrl(dataUrl);
    setIsLogoUploaderOpen(false);
  };

  const handleLogoReset = () => {
    localStorage.removeItem(LOCAL_STORAGE_LOGO_KEY);
    setLogoUrl(DEFAULT_LOGO_URL);
    setIsLogoUploaderOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans transition-colors duration-300 relative">
      <div 
        className="absolute inset-0 z-0 opacity-5 dark:opacity-10 bg-no-repeat bg-center print:hidden"
        style={{ backgroundImage: `url(${logoUrl})`, backgroundSize: '500px 500px' }}
      ></div>
      <div className="relative z-10">
        <Header logoUrl={logoUrl} />
        <main className="container mx-auto p-4 md:p-8">
          <div className="max-w-2xl mx-auto">
            {isCardGenerated ? (
              <IdCardPreview userData={userData} onCreateNew={handleCreateNew} logoUrl={logoUrl} />
            ) : (
              <IdCardForm
                userData={userData}
                setUserData={setUserData}
                onGenerate={handleGenerateCard}
                onOpenCamera={() => setIsCameraOpen(true)}
                onImageSelect={handleImageSelect}
                onOpenLogoUploader={() => setIsLogoUploaderOpen(true)}
              />
            )}
          </div>
        </main>
      </div>
      {isCameraOpen && (
        <CameraCapture
          onCapture={handlePhotoCapture}
          onClose={() => setIsCameraOpen(false)}
        />
      )}
      {imageToCrop && (
        <ImageCropper 
          imageSrc={imageToCrop}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
        />
      )}
      {isLogoUploaderOpen && (
        <LogoUploader
          onClose={() => setIsLogoUploaderOpen(false)}
          onLogoUpload={handleLogoUpload}
          onLogoReset={handleLogoReset}
          currentLogo={logoUrl}
        />
      )}
    </div>
  );
};

export default App;