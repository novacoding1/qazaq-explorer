import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence } from 'framer-motion';
import { Compass, Volume2, VolumeX } from 'lucide-react';
import { GoogleEarthMap } from './components/Map/GoogleEarthMap';
import { CityDrawer } from './components/Map/CityDrawer';
import { startAmbientSynth, stopAmbientSynth } from './utils/audioGenerator';
import { kazakhstanData } from './data/kazakhstanData';

function App() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;

  const [activeCityId, setActiveCityId] = useState(null);
  const [isAudioOn, setIsAudioOn] = useState(false);

  const selectedCityData = activeCityId ? kazakhstanData.cities[activeCityId] : null;

  const handleAudioToggle = () => {
    if (isAudioOn) {
      stopAmbientSynth();
      setIsAudioOn(false);
    } else {
      startAmbientSynth();
      setIsAudioOn(true);
    }
  };

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#f4f6fa] font-sans select-none">
      
      {/* 1. Futuristic Minimal Navbar Header */}
      <header className="absolute top-0 left-0 right-0 z-40 bg-gradient-to-b from-white/80 to-transparent py-4 px-6 flex items-center justify-between pointer-events-none">
        
        {/* Brand logo (interactive links) */}
        <div className="flex items-center space-x-2.5 pointer-events-auto">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-red-500 to-amber-600 flex items-center justify-center border border-white/10 shadow-[0_0_8px_rgba(239,68,68,0.3)]">
            <Compass className="w-4 h-4 text-white animate-spin-slow" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-sm font-extrabold tracking-wider text-slate-800 uppercase font-sans">Qazaq Explorer</span>
            <span className="text-[7px] uppercase tracking-widest text-red-600 font-mono leading-none">GOOGLE EARTH EDITION</span>
          </div>
        </div>

        {/* HUD control sets */}
        <div className="flex items-center space-x-4 pointer-events-auto">
          
          {/* Real-time Web Audio Synth music toggle */}
          <button
            onClick={handleAudioToggle}
            className={`p-2 rounded-lg glass-button flex items-center space-x-1.5 text-[9px] uppercase font-mono tracking-tighter ${
              isAudioOn ? 'text-red-600 border-red-500/30 bg-red-500/10' : 'text-slate-600 border-slate-200'
            }`}
          >
            {isAudioOn ? (
              <>
                <Volume2 className="w-3.5 h-3.5 animate-bounce text-red-600" />
                <span className="animate-pulse text-red-600 font-bold">Sound On</span>
                {/* Visual equalizer waves */}
                <div className="flex items-end space-x-0.5 h-2 w-3.5 pb-0.5">
                  <div className="w-[1.5px] bg-red-600 h-2 animate-pulse" style={{ animationDuration: '0.4s' }}></div>
                  <div className="w-[1.5px] bg-red-600 h-1 animate-pulse" style={{ animationDuration: '0.6s' }}></div>
                  <div className="w-[1.5px] bg-red-600 h-2 animate-pulse" style={{ animationDuration: '0.3s' }}></div>
                </div>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-600" />
                <span className="text-slate-600">Muted</span>
              </>
            )}
          </button>

          {/* Dynamic i18n Language Switches */}
          <div className="flex items-center bg-white/40 border border-slate-200 rounded-lg p-0.5 font-mono text-[9px]">
            <button 
              onClick={() => changeLanguage('kk')}
              className={`py-1 px-2 rounded-md ${currentLang === 'kk' ? 'bg-red-600 text-white font-bold' : 'text-slate-600 hover:text-slate-800'}`}
            >
              ҚАЗ
            </button>
            <button 
              onClick={() => changeLanguage('ru')}
              className={`py-1 px-2 rounded-md ${currentLang === 'ru' ? 'bg-red-600 text-white font-bold' : 'text-slate-600 hover:text-slate-800'}`}
            >
              РУС
            </button>
            <button 
              onClick={() => changeLanguage('en')}
              className={`py-1 px-2 rounded-md ${currentLang === 'en' ? 'bg-red-600 text-white font-bold' : 'text-slate-600 hover:text-slate-800'}`}
            >
              ENG
            </button>
          </div>

        </div>
      </header>

      {/* 2. Full-Screen Map Canvas - FORCED TO absolute inset-0 FOR INSTANT HEIGHT INITIALIZATION */}
      <div className="absolute inset-0 w-full h-full z-0">
        <GoogleEarthMap 
          onSelectCity={setActiveCityId}
          activeCityId={activeCityId}
        />
      </div>

      {/* 3. Floating Glassmorphic Slide-Out City Info Drawer */}
      <AnimatePresence>
        {activeCityId && selectedCityData && (
          <CityDrawer 
            key={activeCityId}
            city={selectedCityData}
            onClose={() => setActiveCityId(null)}
          />
        )}
      </AnimatePresence>

    </div>
  );
}

export default App;
