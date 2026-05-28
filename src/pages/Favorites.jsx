import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FolderHeart, Landmark, Star, Compass, Trash2 } from 'lucide-react';
import { kazakhstanData } from '../data/kazakhstanData';

export const Favorites = () => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;
  const navigate = useNavigate();
  const [favoriteCities, setFavoriteCities] = useState([]);

  // Load favorites from local storage
  const loadFavorites = () => {
    const list = JSON.parse(localStorage.getItem('qazaq_explorer_favorites') || '[]');
    const matching = Object.values(kazakhstanData.cities).filter(city => 
      list.includes(city.id)
    );
    setFavoriteCities(matching);
  };

  useEffect(() => {
    loadFavorites();
  }, []);

  const removeFavorite = (e, cityId) => {
    e.stopPropagation(); // Avoid navigating to city detail
    const list = JSON.parse(localStorage.getItem('qazaq_explorer_favorites') || '[]');
    const updated = list.filter(id => id !== cityId);
    localStorage.setItem('qazaq_explorer_favorites', JSON.stringify(updated));
    loadFavorites(); // Refresh list state
  };

  return (
    <div className="flex flex-col space-y-8 py-4 pb-16 text-left">
      
      {/* Page Header */}
      <div className="flex items-center space-x-2.5 border-b border-white/5 pb-3">
        <FolderHeart className="w-6 h-6 text-cyber-accent shadow-glow-cyan" />
        <h1 className="text-2xl font-black uppercase text-white font-sans tracking-wide">
          {t('favoritesTitle')}
        </h1>
      </div>

      {/* Grid listing */}
      {favoriteCities.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {favoriteCities.map((city) => {
            const cityName = city.name[currentLang] || city.name.en;
            const regionObj = kazakhstanData.regions.find(r => r.id === city.regionId);
            const regionName = regionObj ? (regionObj.name[currentLang] || regionObj.name.en) : "";

            return (
              <div
                key={city.id}
                onClick={() => navigate(`/city/${city.id}`)}
                className="glass-panel border-white/5 overflow-hidden flex flex-col cursor-pointer group hover:border-cyan-500/30 transition-all"
              >
                {/* Visual Image */}
                <div className="h-40 overflow-hidden relative">
                  <img
                    src={city.bannerImage}
                    alt={cityName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  
                  {/* Stats Count Overlay */}
                  <div className="absolute top-3 left-3 glass-panel py-1 px-2.5 text-[8px] font-mono text-cyan-400 font-bold">
                    {city.coordinates}
                  </div>
                </div>

                {/* Card Content details */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                  <div className="flex flex-col space-y-1">
                    <span className="text-[8px] font-mono text-gray-500 uppercase">{regionName}</span>
                    <h3 className="text-sm font-bold text-white uppercase font-sans tracking-wide">
                      {cityName}
                    </h3>
                    <p className="text-[10px] text-gray-400 font-sans line-clamp-2 leading-relaxed">
                      {city.info.history[currentLang] || city.info.history.en}
                    </p>
                  </div>

                  {/* Remove control */}
                  <div className="flex items-center justify-between border-t border-white/5 pt-3">
                    <span className="text-[9px] font-mono text-cyber-accent uppercase tracking-wider">{city.attractions.length} Landmarks</span>
                    <button
                      onClick={(e) => removeFavorite(e, city.id)}
                      className="p-1.5 hover:bg-rose-500/10 rounded-lg text-gray-500 hover:text-rose-400 transition-colors"
                      title="Remove Favorite"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        // Empty State Placeholder
        <div className="glass-panel p-10 flex flex-col items-center justify-center text-center space-y-4">
          <Compass className="w-12 h-12 text-gray-700 animate-spin-slow" />
          <div className="flex flex-col space-y-1">
            <h4 className="text-sm font-bold text-white uppercase font-sans">NO SAVED WONDERS FOUND</h4>
            <p className="text-xs text-gray-400 font-sans max-w-sm leading-relaxed">
              {t('noFavorites')}
            </p>
          </div>
          <Link
            to="/"
            className="py-2.5 px-5 bg-cyan-950/20 hover:bg-cyan-950/40 border border-cyan-500/20 text-xs font-mono text-cyber-accent uppercase rounded-xl transition-all"
          >
            Go back to Interactive Map
          </Link>
        </div>
      )}

    </div>
  );
};
export default Favorites;
