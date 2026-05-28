import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Volume2, VolumeX, Menu, X, Landmark, Compass, FolderHeart, ShieldAlert, Bot } from 'lucide-react';
import { startAmbientSynth, stopAmbientSynth } from '../utils/audioGenerator';
import { AIChatbot } from '../components/Chat/AIChatbot';
import { supabase } from '../lib/supabase';

export const RootLayout = ({ children }) => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  
  const [isAudioOn, setIsAudioOn] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [session, setSession] = useState(null);
  const [favCount, setFavCount] = useState(0);

  // Monitor auth session updates
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Monitor total favorites count updates in LocalStorage
  useEffect(() => {
    const updateFavs = () => {
      const list = JSON.parse(localStorage.getItem('qazaq_explorer_favorites') || '[]');
      setFavCount(list.length);
    };

    updateFavs();
    // Poll every 1.5 seconds to keep count in navbar updated
    const interval = setInterval(updateFavs, 1500);
    return () => clearInterval(interval);
  }, []);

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

  const currentLang = i18n.language;

  // Active navigation highlight style helper
  const linkClass = (path) => {
    const isActive = location.pathname === path;
    return `text-xs uppercase font-mono tracking-wider transition-colors duration-200 ${
      isActive ? 'text-cyber-accent font-bold text-neon-cyan' : 'text-gray-400 hover:text-white'
    }`;
  };

  return (
    <div className="relative min-h-screen bg-cyber-bg bg-cyber-grid text-gray-200 flex flex-col font-sans">
      
      {/* Dynamic atmospheric ambient colors */}
      <div className="cyber-orb w-[400px] h-[400px] bg-cyber-accent/5 top-[-100px] left-[5%]" />
      <div className="cyber-orb w-[450px] h-[450px] bg-cyber-purple/5 bottom-[-100px] right-[5%]" />

      {/* 1. Header Navigation Bar */}
      <header className="sticky top-0 z-40 bg-cyber-bg/70 backdrop-blur-md border-b border-white/5 py-4 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo brand */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-purple-600 flex items-center justify-center border border-white/10 group-hover:scale-105 transition-transform">
              <Compass className="w-4 h-4 text-white animate-spin-slow" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-sm font-extrabold tracking-wider text-white uppercase font-sans">{t('brand')}</span>
              <span className="text-[8px] uppercase tracking-widest text-cyber-accent font-mono leading-none">{t('tagline')}</span>
            </div>
          </Link>

          {/* Desktop Navigation links */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/" className={linkClass('/')}>Explore</Link>
            
            <Link to="/favorites" className={`${linkClass('/favorites')} flex items-center space-x-1.5`}>
              <span>{t('favoritesTitle')}</span>
              {favCount > 0 && (
                <span className="bg-cyber-accent text-cyber-bg text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow-glow-cyan">
                  {favCount}
                </span>
              )}
            </Link>
            
            <Link to="/admin" className={linkClass('/admin')}>{t('adminDashboard')}</Link>
          </nav>

          {/* Audio switcher + Languages switcher + Auth */}
          <div className="hidden md:flex items-center space-x-4">
            
            {/* Real-time synthesized ambient music toggler */}
            <button
              onClick={handleAudioToggle}
              className={`p-2 rounded-lg glass-button flex items-center space-x-1.5 text-[10px] uppercase font-mono tracking-tighter ${
                isAudioOn ? 'text-cyber-accent border-cyber-accent/30 bg-cyber-accent/10' : 'text-gray-400'
              }`}
            >
              {isAudioOn ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 animate-bounce" />
                  <span className="animate-pulse">{t('soundOn')}</span>
                  {/* Equalizer animation waves */}
                  <div className="flex items-end space-x-0.5 h-2 w-3.5 pb-0.5">
                    <div className="w-[1.5px] bg-cyber-accent h-2 animate-pulse" style={{ animationDuration: '0.4s' }}></div>
                    <div className="w-[1.5px] bg-cyber-accent h-1 animate-pulse" style={{ animationDuration: '0.6s' }}></div>
                    <div className="w-[1.5px] bg-cyber-accent h-2 animate-pulse" style={{ animationDuration: '0.3s' }}></div>
                  </div>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5" />
                  <span>{t('soundOff')}</span>
                </>
              )}
            </button>

            {/* Language switches */}
            <div className="flex items-center bg-white/[0.03] border border-white/5 rounded-lg p-0.5 font-mono text-[9px]">
              <button 
                onClick={() => changeLanguage('kk')}
                className={`py-1 px-2 rounded-md ${currentLang === 'kk' ? 'bg-cyber-accent text-cyber-bg font-bold' : 'text-gray-400 hover:text-white'}`}
              >
                ҚАЗ
              </button>
              <button 
                onClick={() => changeLanguage('ru')}
                className={`py-1 px-2 rounded-md ${currentLang === 'ru' ? 'bg-cyber-accent text-cyber-bg font-bold' : 'text-gray-400 hover:text-white'}`}
              >
                РУС
              </button>
              <button 
                onClick={() => changeLanguage('en')}
                className={`py-1 px-2 rounded-md ${currentLang === 'en' ? 'bg-cyber-accent text-cyber-bg font-bold' : 'text-gray-400 hover:text-white'}`}
              >
                ENG
              </button>
            </div>

            {/* Auth portal portal switch button */}
            <Link 
              to="/auth"
              className="py-1.5 px-3 bg-gradient-to-r from-cyan-600/35 to-purple-600/35 hover:from-cyan-500 hover:to-purple-500 text-white rounded-lg text-xs font-mono tracking-wider border border-cyan-500/25 transition-all shadow-glow-cyan"
            >
              {session ? 'Dashboard' : 'Portal Log'}
            </Link>
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden items-center space-x-2">
            <button
              onClick={handleAudioToggle}
              className={`p-1.5 rounded-lg glass-button text-gray-400 ${isAudioOn ? 'text-cyber-accent border-cyber-accent/30' : ''}`}
            >
              {isAudioOn ? <Volume2 className="w-4 h-4 animate-bounce" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg glass-button text-white"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </header>

      {/* Mobile drop down menu overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed top-[69px] left-0 right-0 z-30 bg-cyber-bg/95 border-b border-white/5 py-4 px-6 flex flex-col space-y-4">
          <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className={linkClass('/')}>Explore</Link>
          <Link to="/favorites" onClick={() => setIsMobileMenuOpen(false)} className={linkClass('/favorites')}>Saved Places</Link>
          <Link to="/admin" onClick={() => setIsMobileMenuOpen(false)} className={linkClass('/admin')}>{t('adminDashboard')}</Link>
          
          <div className="h-[1px] bg-white/5 my-2"></div>
          
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-gray-500 font-mono">LANGUAGES</span>
            <div className="flex items-center bg-white/[0.03] border border-white/5 rounded-lg p-0.5 font-mono text-[9px]">
              <button onClick={() => { changeLanguage('kk'); setIsMobileMenuOpen(false); }} className={`py-1 px-2 rounded-md ${currentLang === 'kk' ? 'bg-cyber-accent text-cyber-bg font-bold' : 'text-gray-400'}`}>ҚАЗ</button>
              <button onClick={() => { changeLanguage('ru'); setIsMobileMenuOpen(false); }} className={`py-1 px-2 rounded-md ${currentLang === 'ru' ? 'bg-cyber-accent text-cyber-bg font-bold' : 'text-gray-400'}`}>РУС</button>
              <button onClick={() => { changeLanguage('en'); setIsMobileMenuOpen(false); }} className={`py-1 px-2 rounded-md ${currentLang === 'en' ? 'bg-cyber-accent text-cyber-bg font-bold' : 'text-gray-400'}`}>ENG</button>
            </div>
          </div>
          
          <Link 
            to="/auth" 
            onClick={() => setIsMobileMenuOpen(false)}
            className="w-full py-2 bg-gradient-to-r from-cyan-600 to-purple-600 text-center text-white text-xs font-mono font-bold rounded-lg border border-cyan-500/20"
          >
            {session ? 'ACCESS DASHBOARD' : 'PORTAL SIGN IN'}
          </Link>
        </div>
      )}

      {/* 2. Main Page Mounting slot */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-6 z-10">
        {children}
      </main>

      {/* 3. Floating AI Tourist chatbot helper */}
      <AIChatbot />

      {/* 4. Panoramic Futuristic Footer */}
      <footer className="border-t border-white/5 bg-cyber-bg/50 py-6 px-6 z-10 text-center">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-xs text-gray-500 font-mono space-y-4 md:space-y-0">
          <span>QAZAQ EXPLORER © 2026 // DIGITAL TOURISM INITIATIVE</span>
          <div className="flex space-x-4">
            <span className="hover:text-gray-300 cursor-pointer">PRIVACY PROTOCOL</span>
            <span className="hover:text-gray-300 cursor-pointer">TELEMETRY CODE</span>
          </div>
        </div>
      </footer>

    </div>
  );
};
export default RootLayout;
