import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { BarChart3, Users, Globe2, Eye, Plus, Trash2, ShieldAlert, LogOut, ArrowRight, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { kazakhstanData } from '../data/kazakhstanData';

export const AdminDashboard = () => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);

  // New city form values
  const [newCityName, setNewCityName] = useState('');
  const [newRegionId, setNewRegionId] = useState('astana-city');
  const [newCoords, setNewCoords] = useState('51.1693° N, 71.4490° E');
  const [newPop, setNewPop] = useState('50,000');
  const [newBanner, setNewBanner] = useState('https://images.unsplash.com/photo-1578059870566-f131a9809988?auto=format&fit=crop&w=800&q=80');
  
  const [formSuccess, setFormSuccess] = useState(false);

  // Check user authentication on mount
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        loadCities();
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        loadCities();
      } else {
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch cities list from mock/real Supabase
  const loadCities = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('cities').select('*');
      if (error) throw error;
      setCities(data || []);
    } catch (err) {
      console.error("Failed to load cities database:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCity = async (e) => {
    e.preventDefault();
    if (!newCityName.trim()) return;

    try {
      const payload = {
        id: newCityName.trim().toLowerCase().replace(/\s+/g, '-'),
        name: { en: newCityName, ru: newCityName, kk: newCityName },
        regionId: newRegionId,
        coordinates: newCoords,
        weatherCoords: { lat: 51.1, lon: 71.4 },
        population: newPop,
        bannerImage: newBanner,
        info: {
          history: { en: "Dynamic city record added in admin panel.", ru: "Запись добавлена через панель управления.", kk: "Әкімшілік панелі арқылы қосылды." },
          geography: { en: "Central Kazakhstan steppe plains." },
          culture: { en: "Rich local traditions and events." },
          economy: { en: "Emerging technological businesses." },
          education: { en: "Modern schools and libraries." },
          tourism: { en: "Historical landmarks and scenic parks." }
        },
        attractions: [
          {
            id: `${newCityName.toLowerCase()}-landmark`,
            name: { en: "Central Monument", ru: "Центральный Монумент", kk: "Орталық ескерткіш" },
            description: { en: "A symbolic glowing beacon monument." },
            image: newBanner,
            rating: 4.5,
            location: newCityName,
            lat: 51.1,
            lon: 71.4
          }
        ],
        gallery: [newBanner]
      };

      const { error } = await supabase.from('cities').insert(payload);
      if (error) throw error;

      setFormSuccess(true);
      setNewCityName('');
      loadCities(); // Reload listings table

      setTimeout(() => setFormSuccess(false), 2000);
    } catch (err) {
      console.error("Error creating city record:", err);
    }
  };

  const handleDeleteCity = async (cityId) => {
    if (!window.confirm(`Confirm purging of city ID: ${cityId.toUpperCase()}?`)) return;

    try {
      const { error } = await supabase.from('cities').delete().eq('id', cityId);
      if (error) throw error;
      loadCities(); // Reload list
    } catch (err) {
      console.error("Failed to delete record:", err);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Globe2 className="w-10 h-10 text-cyber-accent animate-spin" />
        <span className="text-xs font-mono uppercase text-gray-500 tracking-wider">CONNECTING ADMIN CORE SECURE_LOG...</span>
      </div>
    );
  }

  // If no auth session, deny access with high-tech shield alert
  if (!session) {
    return (
      <div className="flex justify-center items-center py-20 px-4">
        <div className="max-w-md w-full glass-panel-glow border-rose-500/20 p-8 flex flex-col items-center text-center space-y-5 text-left">
          <div className="w-12 h-12 bg-rose-950/30 rounded-2xl flex items-center justify-center border border-rose-500/30 text-rose-500 animate-pulse">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-black uppercase text-white font-sans">ACCESS DENIED // BLOCK_STATE</h2>
          <p className="text-xs text-gray-400 font-sans leading-relaxed">
            Admin Dashboard features require security clear credentials. Sign in via your portal key to initialize core terminal connections.
          </p>
          <button
            onClick={() => navigate('/auth')}
            className="py-2.5 px-5 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-500/25 text-xs font-mono text-rose-400 uppercase rounded-xl flex items-center space-x-1.5 transition-all"
          >
            <span>Navigate to Login</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-8 py-4 pb-16 text-left">
      
      {/* Dashboard header with Logout */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-white/5 pb-4 space-y-4 md:space-y-0">
        <div className="flex items-center space-x-2.5">
          <BarChart3 className="w-6 h-6 text-cyber-accent shadow-glow-cyan" />
          <div>
            <h1 className="text-2xl font-black uppercase text-white font-sans tracking-wide">
              {t('adminDashboard')}
            </h1>
            <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-widest leading-none">OPERATOR: {session.user.email}</span>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center space-x-1 py-1.5 px-3.5 glass-button text-[10px] uppercase font-mono text-rose-400 border-rose-500/20 font-bold"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{t('logout')}</span>
        </button>
      </div>

      {/* Analytics stats board cards row */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Visitors */}
        <div className="glass-panel border-white/5 p-5 flex items-center justify-between">
          <div className="flex flex-col space-y-1">
            <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider">{t('activeTourists')}</span>
            <span className="text-2xl font-black text-white font-sans">15,482 USERS</span>
            <span className="text-[8px] font-mono text-emerald-400 uppercase tracking-tighter">● LIVE CONNECTION</span>
          </div>
          <div className="p-3 bg-cyan-950/20 border border-cyan-500/10 rounded-xl text-cyber-accent">
            <Users className="w-6 h-6 animate-pulse" />
          </div>
        </div>

        {/* 3D Views */}
        <div className="glass-panel border-white/5 p-5 flex items-center justify-between">
          <div className="flex flex-col space-y-1">
            <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider">{t('totalViews')}</span>
            <span className="text-2xl font-black text-white font-sans">108,429 HITS</span>
            <span className="text-[8px] font-mono text-cyber-purple uppercase tracking-tighter">VR CONSOLE OK</span>
          </div>
          <div className="p-3 bg-purple-950/20 border border-purple-500/10 rounded-xl text-cyber-purple">
            <Eye className="w-6 h-6" />
          </div>
        </div>

        {/* Pioneers */}
        <div className="glass-panel border-white/5 p-5 flex items-center justify-between">
          <div className="flex flex-col space-y-1">
            <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider">{t('newUsers')}</span>
            <span className="text-2xl font-black text-white font-sans">34,928 PIONEERS</span>
            <span className="text-[8px] font-mono text-cyan-400 uppercase tracking-tighter">GROWTH +12.4%</span>
          </div>
          <div className="p-3 bg-cyan-950/20 border border-cyan-500/10 rounded-xl text-cyber-accent">
            <Globe2 className="w-6 h-6" />
          </div>
        </div>

      </section>

      {/* Main operational splits: CRUD listing + Create City Form */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
        
        {/* Left: Interactive list of registered cities (3 columns) */}
        <div className="lg:col-span-3 glass-panel border-white/5 p-5 flex flex-col space-y-4">
          <h3 className="text-sm font-bold uppercase text-white font-sans border-b border-white/5 pb-2">KZ_CITIES_REGISTER_INDEX</h3>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/5 text-[9px] font-mono text-gray-500 uppercase tracking-wider">
                  <th className="py-2.5 px-2">ID</th>
                  <th className="py-2.5 px-2">Region</th>
                  <th className="py-2.5 px-2">Population</th>
                  <th className="py-2.5 px-2 text-right">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300 font-sans">
                {cities.map((city) => (
                  <tr key={city.id} className="hover:bg-white/[0.01] transition-colors">
                    <td className="py-3 px-2 font-bold text-white uppercase">{city.id}</td>
                    <td className="py-3 px-2 text-gray-400 font-mono uppercase">{city.regionId}</td>
                    <td className="py-3 px-2">{city.population}</td>
                    <td className="py-3 px-2 text-right">
                      <button
                        onClick={() => handleDeleteCity(city.id)}
                        className="p-1 hover:bg-rose-500/10 rounded text-gray-500 hover:text-rose-400 transition-colors"
                        title="Delete city record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Add new city record Form (2 columns) */}
        <div className="lg:col-span-2 glass-panel-glow border-cyan-500/10 p-5 flex flex-col space-y-4 relative">
          
          <h3 className="text-sm font-bold uppercase text-white font-sans border-b border-white/5 pb-2 flex items-center space-x-1.5">
            <Plus className="w-4 h-4 text-cyber-accent" />
            <span>{t('addCity')}</span>
          </h3>

          {formSuccess && (
            <div className="glass-panel border-emerald-500/20 bg-emerald-950/10 p-3 rounded-xl flex items-center space-x-2 text-[10px] text-emerald-400 font-mono">
              <Check className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>RECORD INSERTED SUCCESS // RELOAD INDEXED</span>
            </div>
          )}

          <form onSubmit={handleCreateCity} className="flex flex-col space-y-4 text-xs">
            
            {/* Name */}
            <div className="flex flex-col space-y-1">
              <label className="text-[9px] uppercase tracking-widest text-gray-500 font-mono">{t('cityName')}</label>
              <input
                type="text"
                required
                value={newCityName}
                onChange={(e) => setNewCityName(e.target.value)}
                placeholder="e.g. Turkistan"
                className="bg-white/[0.03] border border-white/10 rounded-lg p-2.5 focus:outline-none focus:border-cyan-500/50 text-white"
              />
            </div>

            {/* Region */}
            <div className="flex flex-col space-y-1">
              <label className="text-[9px] uppercase tracking-widest text-gray-500 font-mono">{t('cityRegion')}</label>
              <select
                value={newRegionId}
                onChange={(e) => setNewRegionId(e.target.value)}
                className="bg-cyber-bg border border-white/10 rounded-lg p-2.5 focus:outline-none focus:border-cyan-500/50 text-white"
              >
                {kazakhstanData.regions.map(r => (
                  <option key={r.id} value={r.id} className="bg-cyber-panel text-white">{r.id.toUpperCase()}</option>
                ))}
              </select>
            </div>

            {/* Coordinates */}
            <div className="flex flex-col space-y-1">
              <label className="text-[9px] uppercase tracking-widest text-gray-500 font-mono">{t('coordinates')}</label>
              <input
                type="text"
                required
                value={newCoords}
                onChange={(e) => setNewCoords(e.target.value)}
                placeholder="43.2389° N, 76.8897° E"
                className="bg-white/[0.03] border border-white/10 rounded-lg p-2.5 focus:outline-none focus:border-cyan-500/50 text-white font-mono"
              />
            </div>

            {/* Population */}
            <div className="flex flex-col space-y-1">
              <label className="text-[9px] uppercase tracking-widest text-gray-500 font-mono">{t('populationLabel')}</label>
              <input
                type="text"
                required
                value={newPop}
                onChange={(e) => setNewPop(e.target.value)}
                placeholder="e.g. 260,000"
                className="bg-white/[0.03] border border-white/10 rounded-lg p-2.5 focus:outline-none focus:border-cyan-500/50 text-white"
              />
            </div>

            {/* Banner Image */}
            <div className="flex flex-col space-y-1">
              <label className="text-[9px] uppercase tracking-widest text-gray-500 font-mono">{t('bannerUrl')}</label>
              <input
                type="text"
                required
                value={newBanner}
                onChange={(e) => setNewBanner(e.target.value)}
                placeholder="Image URL"
                className="bg-white/[0.03] border border-white/10 rounded-lg p-2.5 focus:outline-none focus:border-cyan-500/50 text-white truncate"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-mono uppercase font-bold tracking-widest rounded-xl border border-cyan-500/20 transition-all shadow-glow-cyan"
            >
              {t('save')}
            </button>

          </form>

        </div>

      </section>

    </div>
  );
};
export default AdminDashboard;
