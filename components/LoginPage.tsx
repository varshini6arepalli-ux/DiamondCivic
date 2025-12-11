
import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { DiamondButton } from './DiamondButton';
import { User, Shield, User as UserIcon, Building2, ArrowLeft } from 'lucide-react';
import { User as UserType } from '../types';

interface LoginPageProps {
  onLogin: (user: UserType) => void;
  onBack: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onBack }) => {
  const { t } = useLanguage();
  const [role, setRole] = useState<'citizen' | 'admin'>('citizen');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate API delay
    setTimeout(() => {
      const mockUser: UserType = {
        id: role === 'admin' ? 'admin1' : 'user_' + Math.random().toString(36).substr(2, 5),
        name: role === 'admin' ? 'City Admin' : (email.split('@')[0] || 'Citizen'),
        role: role
      };
      onLogin(mockUser);
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans relative overflow-hidden">
      {/* Background with overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=2400&q=80" 
          alt="City Background" 
          className="w-full h-full object-cover opacity-20 blur-sm"
        />
        <div className="absolute inset-0 bg-white/60"></div>
      </div>

      {/* Navigation */}
      <div className="relative z-10 p-6">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors font-medium"
        >
          <ArrowLeft className="w-5 h-5" /> Back
        </button>
      </div>

      <div className="relative z-10 flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden animate-fade-in-up">
          
          {/* Header */}
          <div className="bg-blue-600 p-8 text-center">
            <div className="mx-auto w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-4 backdrop-blur-md border border-white/30">
              <Building2 className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-1">{t('welcomeBack')}</h2>
            <p className="text-blue-100 text-sm">{t('loginSubtitle')}</p>
          </div>

          <div className="p-8">
            {/* Role Switcher */}
            <div className="flex bg-gray-100 p-1 rounded-lg mb-8">
              <button
                type="button"
                onClick={() => setRole('citizen')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-semibold transition-all ${
                  role === 'citizen' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <UserIcon className="w-4 h-4" /> {t('citizen')}
              </button>
              <button
                type="button"
                onClick={() => setRole('admin')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-semibold transition-all ${
                  role === 'admin' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Shield className="w-4 h-4" /> {t('cityAdmin')}
              </button>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('email')}</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('password')}</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
                />
                <p className="mt-1.5 text-xs text-amber-600 flex items-center gap-1">
                   {t('demoCredentials')}
                </p>
              </div>

              <DiamondButton 
                type="submit" 
                className="w-full justify-center py-3 text-base mt-2"
                disabled={isLoading}
              >
                {isLoading ? t('searching') : t('signIn')}
              </DiamondButton>

              <div className="text-center pt-2">
                <span className="text-sm text-gray-500">{t('dontHaveAccount')} </span>
                <button type="button" className="text-sm font-bold text-blue-600 hover:underline">
                  {t('signUp')}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
