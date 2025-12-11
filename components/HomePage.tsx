
import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { DiamondButton } from './DiamondButton';
import { Language } from '../services/translations';
import { Building2, Map, Users, Sparkles, ArrowRight, Globe, LogIn } from 'lucide-react';

interface HomePageProps {
  onStart: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onStart }) => {
  const { t, language, setLanguage } = useLanguage();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm transition-all">
        <div className="flex items-center gap-2 text-blue-600">
          <Building2 className="w-8 h-8" />
          <span className="text-xl font-bold tracking-tight text-gray-900">DiamondCivic</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white/50 rounded-lg px-3 py-1.5 border border-gray-200 hover:bg-white transition-colors">
            <Globe className="w-4 h-4 text-gray-500" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-transparent border-none text-sm font-medium text-gray-700 focus:outline-none cursor-pointer"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="te">తెలుగు (Telugu)</option>
            </select>
          </div>
          <button 
            onClick={onStart}
            className="hidden md:flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-blue-600 transition-colors"
          >
            <LogIn className="w-4 h-4" />
            {t('login')}
          </button>
        </div>
      </nav>

      {/* Hero Section with Background Image */}
      <div className="relative pt-20 pb-20 lg:pt-32 lg:pb-32 overflow-hidden flex-shrink-0">
        {/* Background Image Container */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=2400&q=80" 
            alt="Smart City Skyline" 
            className="w-full h-full object-cover"
          />
          {/* Gradient Overlay for Text Readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-white/70 to-gray-50"></div>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center flex flex-col items-center">
            <div className="mb-6 p-3 bg-white/80 backdrop-blur-sm rounded-full shadow-sm border border-white/50 inline-flex items-center justify-center animate-fade-in-up">
                <div className="p-2 bg-blue-100 rounded-full">
                    <Map className="w-8 h-8 text-blue-600" />
                </div>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 tracking-tight drop-shadow-sm max-w-4xl leading-tight">
              {t('welcomeTitle')}
            </h1>
            
            <p className="text-xl text-gray-600 mb-10 max-w-2xl leading-relaxed font-medium">
              {t('welcomeSubtitle')}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto animate-bounce-slow">
                <DiamondButton onClick={onStart} className="text-lg px-8 py-4 shadow-xl shadow-blue-200/50 transform hover:-translate-y-1 transition-transform duration-200">
                  {t('getStarted')} <ArrowRight className="ml-2 w-5 h-5" />
                </DiamondButton>
            </div>
        </div>
      </div>

      {/* Main Content / Features */}
      <main className="flex-1 max-w-6xl mx-auto px-6 pb-20 w-full -mt-10 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
          <div className="bg-white p-8 rounded-2xl shadow-lg shadow-gray-200/50 border border-gray-100 flex flex-col items-center text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
            <div className="p-4 bg-emerald-50 rounded-2xl mb-6 text-emerald-600 group-hover:scale-110 transition-transform duration-300">
              <Sparkles className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">{t('featureAI')}</h3>
            <p className="text-gray-500 leading-relaxed">{t('featureAIDesc')}</p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-lg shadow-gray-200/50 border border-gray-100 flex flex-col items-center text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
            <div className="p-4 bg-amber-50 rounded-2xl mb-6 text-amber-600 group-hover:scale-110 transition-transform duration-300">
              <Map className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">{t('featureMap')}</h3>
            <p className="text-gray-500 leading-relaxed">{t('featureMapDesc')}</p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-lg shadow-gray-200/50 border border-gray-100 flex flex-col items-center text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
            <div className="p-4 bg-indigo-50 rounded-2xl mb-6 text-indigo-600 group-hover:scale-110 transition-transform duration-300">
              <Users className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">{t('featureCommunity')}</h3>
            <p className="text-gray-500 leading-relaxed">{t('featureCommunityDesc')}</p>
          </div>
        </div>

        {/* Optional Secondary Visual Section */}
        <div className="mt-24 bg-white rounded-3xl overflow-hidden shadow-xl border border-gray-100 flex flex-col md:flex-row">
            <div className="md:w-1/2 relative h-64 md:h-auto">
                 <img 
                    src="https://images.unsplash.com/photo-1558227691-41ea78d1f631?auto=format&fit=crop&w=1200&q=80" 
                    alt="Community Collaboration" 
                    className="absolute inset-0 w-full h-full object-cover"
                />
            </div>
            <div className="md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
                <div className="uppercase tracking-wider text-xs font-bold text-blue-600 mb-2">Join the Movement</div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Empowering Citizens</h2>
                <p className="text-gray-600 mb-6">
                    DiamondCivic bridges the gap between residents and city administration. 
                    By using advanced geolocation and AI, we ensure your voice is heard and issues are resolved faster than ever before.
                </p>
                <div className="flex items-center gap-4">
                     <div className="flex -space-x-3">
                        <img className="w-10 h-10 rounded-full border-2 border-white" src="https://i.pravatar.cc/100?img=1" alt="User" />
                        <img className="w-10 h-10 rounded-full border-2 border-white" src="https://i.pravatar.cc/100?img=2" alt="User" />
                        <img className="w-10 h-10 rounded-full border-2 border-white" src="https://i.pravatar.cc/100?img=3" alt="User" />
                     </div>
                     <span className="text-sm font-medium text-gray-500">Trusted by 10,000+ citizens</span>
                </div>
            </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-gray-400 text-sm border-t border-gray-100 bg-white">
        <div className="flex items-center justify-center gap-2 mb-2">
            <Building2 className="w-4 h-4 text-gray-300" />
            <span className="font-semibold text-gray-500">DiamondCivic</span>
        </div>
        © 2024 DiamondCivic Smart City Initiative. All rights reserved.
      </footer>
    </div>
  );
};
