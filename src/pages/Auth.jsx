import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Shield, Mail, Key, ShieldCheck, ShieldAlert, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';

export const Auth = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      if (isRegister) {
        // Register account
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setSuccessMsg("System access key granted! Initializing login...");
        setTimeout(() => {
          navigate('/admin');
        }, 1200);
      } else {
        // Log in
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setSuccessMsg("Authorization cleared! Entering terminal...");
        setTimeout(() => {
          navigate('/admin');
        }, 1200);
      }
    } catch (err) {
      setErrorMsg(err.message || "Credential verification failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center py-10 pb-20 px-4">
      
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 100, damping: 18 }}
        className="w-full max-w-md glass-panel-glow border-cyan-500/20 p-6 md:p-8 flex flex-col space-y-6 relative overflow-hidden shadow-glow-cyan text-left"
      >
        {/* Decorative corner indicators */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-cyan-500/30"></div>
        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-cyan-500/30"></div>
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-cyan-500/30"></div>
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-cyan-500/30"></div>

        {/* Brand Banner */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-cyan-950 border border-cyan-500/30 flex items-center justify-center shadow-glow-cyan animate-pulse">
            <Shield className="w-6 h-6 text-cyber-accent" />
          </div>
          <h2 className="text-xl font-black uppercase text-white font-sans tracking-wide pt-1">{t('authTitle')}</h2>
          <p className="text-[10px] text-gray-400 font-sans leading-tight max-w-[280px]">
            {t('authSubtitle')}
          </p>
        </div>

        {/* Status Alerts */}
        {errorMsg && (
          <div className="glass-panel border-rose-500/20 bg-rose-950/10 p-3 rounded-xl flex items-center space-x-2 text-[10px] text-rose-400 font-mono">
            <ShieldAlert className="w-4 h-4 shrink-0 text-rose-400 animate-bounce" />
            <span>ERROR: {errorMsg.toUpperCase()}</span>
          </div>
        )}
        {successMsg && (
          <div className="glass-panel border-emerald-500/20 bg-emerald-950/10 p-3 rounded-xl flex items-center space-x-2 text-[10px] text-emerald-400 font-mono">
            <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400 animate-pulse" />
            <span>SUCCESS: {successMsg.toUpperCase()}</span>
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
          
          {/* Email field */}
          <div className="flex flex-col space-y-1.5">
            <label className="text-[9px] uppercase tracking-widest text-gray-500 font-mono">{t('email')}</label>
            <div className="glass-panel border-white/10 flex items-center p-2.5">
              <Mail className="w-4 h-4 text-cyber-accent ml-1 shrink-0" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="identity@explorer.kz"
                className="flex-1 bg-transparent text-xs text-white placeholder-gray-600 px-3 focus:outline-none"
              />
            </div>
          </div>

          {/* Password field */}
          <div className="flex flex-col space-y-1.5">
            <label className="text-[9px] uppercase tracking-widest text-gray-500 font-mono">{t('password')}</label>
            <div className="glass-panel border-white/10 flex items-center p-2.5">
              <Key className="w-4 h-4 text-cyber-accent ml-1 shrink-0" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="flex-1 bg-transparent text-xs text-white placeholder-gray-600 px-3 focus:outline-none"
              />
            </div>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-mono text-xs uppercase font-bold tracking-widest rounded-xl border border-cyan-500/20 transition-all shadow-glow-cyan disabled:opacity-50"
          >
            {loading ? "PROCESSING..." : isRegister ? t('signUp') : t('signIn')}
          </button>
        </form>

        {/* Switch controls */}
        <div className="border-t border-white/5 pt-4 text-center">
          <button
            onClick={() => { setIsRegister(prev => !prev); setErrorMsg(''); setSuccessMsg(''); }}
            className="text-[10px] text-cyber-accent font-mono uppercase hover:text-white transition-colors"
          >
            {isRegister ? t('haveAccount') : t('noAccount')}
          </button>
        </div>

        {/* Developer sandbox tip */}
        <div className="text-[8px] font-mono text-gray-500 text-center uppercase">
          SANDBOX NOTE: USE ANY PASSWORD AND EMAIL TO CLEAR DEMO PORTAL LOGS
        </div>

      </motion.div>
    </div>
  );
};
export default Auth;
