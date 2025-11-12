import React, { useRef, useState, useEffect } from 'react';
import { UserData } from '../types';

interface IdCardFormProps {
  userData: UserData;
  setUserData: React.Dispatch<React.SetStateAction<UserData>>;
  onGenerate: () => void;
  onOpenCamera: () => void;
  onImageSelect: (dataUrl: string) => void;
  onOpenLogoUploader: () => void;
}

const IdCardForm: React.FC<IdCardFormProps> = ({
  userData,
  setUserData,
  onGenerate,
  onOpenCamera,
  onImageSelect,
  onOpenLogoUploader,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isContactsApiSupported, setIsContactsApiSupported] = useState(false);

  useEffect(() => {
    if ('contacts' in navigator && 'ContactsManager' in window) {
      setIsContactsApiSupported(true);
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === 'licenseNumber' || name === 'idNumber') {
      setUserData(prev => ({ ...prev, [name]: value.toUpperCase() }));
    } else {
      setUserData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result) {
          onImageSelect(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImportContact = async () => {
    if (!isContactsApiSupported) {
      alert('The Contacts API is not supported on this browser.');
      return;
    }
    try {
      const contacts = await (navigator as any).contacts.select(['name', 'tel'], { multiple: false });
      if (contacts.length > 0) {
        const contact = contacts[0];
        setUserData(prev => ({
          ...prev,
          name: contact.name?.[0] || prev.name,
          mobileNumber: contact.tel?.[0] ? contact.tel[0].replace(/[^0-9]/g, '').slice(-10) : prev.mobileNumber,
        }));
      }
    } catch (error) {
      console.error('Error importing contact:', error);
      alert('Could not import contact. The operation may have been cancelled or an error occurred.');
    }
  };


  const getTodayString = () => {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = today.getFullYear();
    return `${year}-${month}-${day}`;
  };
  
  return (
    <div className="bg-white/80 dark:bg-gray-800/80 p-6 sm:p-8 rounded-xl shadow-lg transition-all duration-300 backdrop-blur-md">
      <h2 className="text-2xl font-bold text-center mb-4 text-gray-800 dark:text-white">
        Create Your ID Card
      </h2>
      <div className="mb-6">
        <button
          type="button"
          onClick={onOpenLogoUploader}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 border-2 border-dashed border-gray-400 dark:border-gray-500 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="font-semibold text-base">Change Association Logo</span>
        </button>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); onGenerate(); }} className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-grow">
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Full Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={userData.name}
              onChange={handleInputChange}
              className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="John Doe"
              required
            />
          </div>
          {isContactsApiSupported && (
            <div className="flex-shrink-0 sm:self-end">
               <button
                  type="button"
                  onClick={handleImportContact}
                  className="w-full sm:w-auto flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  title="Import from Contacts"
                >
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 2a1 1 0 00-1 1v1a1 1 0 002 0V3a1 1 0 00-1-1zM4 4a1 1 0 001 1h10a1 1 0 100-2H5a1 1 0 00-1 1zM2 8a1 1 0 011-1h14a1 1 0 110 2H3a1 1 0 01-1-1zm0 5a1 1 0 011-1h14a1 1 0 110 2H3a1 1 0 01-1-1z" clipRule="evenodd" />
                   </svg>
                  Import
                </button>
            </div>
           )}
        </div>

        <div>
          <label htmlFor="idNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            AWTA Number
          </label>
          <input
            type="text"
            id="idNumber"
            name="idNumber"
            value={userData.idNumber}
            onChange={handleInputChange}
            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="AWTA-12345"
            required
          />
        </div>

        <div>
          <label htmlFor="licenseNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Driving License Number
          </label>
          <input
            type="text"
            id="licenseNumber"
            name="licenseNumber"
            value={userData.licenseNumber}
            onChange={handleInputChange}
            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="S123-456-7890"
            required
          />
        </div>

        <div>
            <label htmlFor="mobileNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Mobile Number
            </label>
            <input
                type="tel"
                id="mobileNumber"
                name="mobileNumber"
                value={userData.mobileNumber}
                onChange={handleInputChange}
                onInput={(e) => {
                    e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, '');
                }}
                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="9876543210"
                maxLength={10}
                required
            />
        </div>

        <div>
            <label htmlFor="dob" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Date of Birth
            </label>
            <input
                type="date"
                id="dob"
                name="dob"
                value={userData.dob}
                onChange={handleInputChange}
                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                required
                min="1950-01-01"
                max={getTodayString()}
            />
        </div>

        <div>
          <label htmlFor="bloodGroup" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Blood Group
          </label>
          <select
            id="bloodGroup"
            name="bloodGroup"
            value={userData.bloodGroup}
            onChange={handleInputChange}
            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            required
          >
            <option value="" disabled>Select Blood Group</option>
            <option value="A+">A+</option>
            <option value="A-">A-</option>
            <option value="B+">B+</option>
            <option value="B-">B-</option>
            <option value="AB+">AB+</option>
            <option value="AB-">AB-</option>
            <option value="O+">O+</option>
            <option value="O-">O-</option>
          </select>
        </div>

        <div>
            <label htmlFor="address" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Address
            </label>
            <textarea
                id="address"
                name="address"
                value={userData.address}
                onChange={handleInputChange}
                rows={3}
                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="123 Main St, Anytown"
                required
            />
        </div>

        <div className="flex flex-col items-center justify-center space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            {userData.photoUrl && (
                <div className="mt-4 w-40 h-40 rounded-full overflow-hidden border-4 border-blue-500 shadow-md">
                    <img src={userData.photoUrl} alt="User" className="w-full h-full object-cover" />
                </div>
            )}
             <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                />
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-gray-600 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                    Upload Photo
                </button>
                <button
                    type="button"
                    onClick={onOpenCamera}
                    className="flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-gray-600 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M2 6a2 2 0 012-2h1.172a2 2 0 011.414.586l.828.828A2 2 0 008.828 6H12a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
                        <path d="M15 8a1 1 0 10-2 0v2a1 1 0 102 0V8z" />
                        <path d="M10 13a3 3 0 100-6 3 3 0 000 6z" />
                    </svg>
                    Take Photo
                </button>
            </div>
        </div>

        <button
          type="submit"
          className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-800"
        >
          Generate ID Card
        </button>
      </form>
    </div>
  );
};

export default IdCardForm;