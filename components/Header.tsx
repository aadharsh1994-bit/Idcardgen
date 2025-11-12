import React from 'react';

interface HeaderProps {
  logoUrl: string;
}

const Header: React.FC<HeaderProps> = ({ logoUrl }) => {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-md print:hidden">
      <div className="container mx-auto px-4 py-4 flex items-center justify-center">
        <img src={logoUrl} alt="Association Logo" className="h-8 w-8 mr-3 flex-shrink-0" />
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white text-center">
          Arunai One Way Taxi Driver Welfare Association
        </h1>
      </div>
    </header>
  );
};

export default Header;