import React, { useEffect, useState } from 'react';
import { Sun, Cloud, CloudRain, Snowflake, Wind, Droplets, Thermometer } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const WeatherWidget = ({ lat, lon, cityName }) => {
  const { t, i18n } = useTranslation();
  const [weather, setWeather] = useState(null);

  const [loading, setLoading] = useState(true);

  // Generate highly realistic mock climate data based on city coordinates
  const generateMockWeather = (latitude, longitude) => {
    // Math model: Southern latitude cities are warmer, northern are colder
    const baseTemp = latitude > 48 ? 14 : 26; // northern is colder, southern is warmer
    const hours = new Date().getHours();
    
    // Day/Night temperature curves
    const diurnalOffset = Math.sin((hours - 6) * Math.PI / 12) * 6;
    const temp = Math.round(baseTemp + diurnalOffset + (Math.random() - 0.5) * 3);
    
    // Choose weather condition based on location & random seed
    let condition = "Clear";
    let descEn = "Clear Sky";
    let descRu = "Ясно";
    let descKk = "Ашық аспан";

    if (latitude > 48 && Math.random() > 0.6) {
      condition = "Rain";
      descEn = "Light Showers";
      descRu = "Небольшой Дождь";
      descKk = "Жеңіл жаңбыр";
    } else if (Math.random() > 0.8) {
      condition = "Clouds";
      descEn = "Scattered Clouds";
      descRu = "Переменная Облачность";
      descKk = "Аздап бұлтты";
    }

    // Winter season override (freezing cold temperatures and snow for Astana/Oskemen)
    const month = new Date().getMonth();
    const isWinter = month === 11 || month === 0 || month === 1; // Nov, Dec, Jan
    let finalTemp = temp;
    if (isWinter && latitude > 48) {
      finalTemp = -Math.round(15 + Math.random() * 8);
      condition = "Snow";
      descEn = "Fluffy Steppe Snow";
      descRu = "Степной Снегопад";
      descKk = "Қар жаууда";
    }

    return {
      temp: finalTemp,
      condition,
      description: { en: descEn, ru: descRu, kk: descKk },
      humidity: Math.round(40 + Math.random() * 30),
      wind: (2.5 + Math.random() * 6).toFixed(1)
    };
  };

  useEffect(() => {
    setLoading(true);
    // Simulate web connection latency
    const timer = setTimeout(() => {
      const data = generateMockWeather(lat, lon);
      setWeather(data);
      setLoading(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [lat, lon]);

  if (loading || !weather) {
    return (
      <div className="glass-panel border-white/5 p-4 flex items-center justify-center h-28 animate-pulse">
        <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">CONNECTING CLIMATE TELEMETRY...</span>
      </div>
    );
  }

  // Get matching weather icon with custom color glow
  const getWeatherIcon = (cond) => {
    switch (cond) {
      case 'Clear':
        return <Sun className="w-8 h-8 text-amber-400 filter drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]" />;
      case 'Rain':
        return <CloudRain className="w-8 h-8 text-cyan-400 filter drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]" />;
      case 'Snow':
        return <Snowflake className="w-8 h-8 text-blue-200 filter drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />;
      default:
        return <Cloud className="w-8 h-8 text-gray-300 filter drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]" />;
    }
  };

  const activeLang = i18n.language || 'en';
  const desc = weather.description[activeLang] || weather.description.en;

  // Set borders based on temperature level
  const borderClass = weather.temp < 0 
    ? 'border-cyan-500/20 shadow-[0_0_12px_rgba(6,182,212,0.1)]' 
    : weather.temp > 22 
      ? 'border-amber-500/20 shadow-[0_0_12px_rgba(251,191,36,0.1)]'
      : 'border-purple-500/20 shadow-[0_0_12px_rgba(139,92,246,0.1)]';

  return (
    <div className={`glass-panel p-4 border flex flex-col space-y-3 relative overflow-hidden ${borderClass}`}>
      
      {/* HUD Label */}
      <span className="text-[8px] uppercase tracking-widest text-gray-400 font-mono flex items-center space-x-1 border-b border-white/5 pb-1">
        <Thermometer className="w-3.5 h-3.5 text-cyber-accent mr-0.5" />
        <span>{t('weatherTitle')} // {cityName.toUpperCase()}</span>
      </span>

      {/* Main Grid display */}
      <div className="flex items-center justify-between">
        
        {/* Degree count */}
        <div className="flex items-baseline space-x-1">
          <span className="text-3xl font-extrabold text-white font-sans tracking-tighter">
            {weather.temp > 0 ? `+${weather.temp}` : weather.temp}
          </span>
          <span className="text-sm font-medium text-cyber-accent font-sans">°C</span>
        </div>

        {/* Condition text and Icon */}
        <div className="flex items-center space-x-2 text-right">
          <div className="flex flex-col text-left">
            <span className="text-xs font-bold text-white uppercase font-sans tracking-wide leading-tight">{weather.condition}</span>
            <span className="text-[9px] text-gray-400 font-sans tracking-tighter leading-none">{desc}</span>
          </div>
          {getWeatherIcon(weather.condition)}
        </div>
      </div>

      {/* Telemetry submetrics */}
      <div className="grid grid-cols-2 gap-2 border-t border-white/5 pt-2 text-[9px] font-mono text-gray-400">
        <div className="flex items-center space-x-1">
          <Wind className="w-3.5 h-3.5 text-cyber-purple" />
          <span>{weather.wind} m/s</span>
        </div>
        <div className="flex items-center space-x-1 justify-end">
          <Droplets className="w-3.5 h-3.5 text-cyber-accent" />
          <span>RH {weather.humidity}%</span>
        </div>
      </div>
    </div>
  );
};
export default WeatherWidget;
