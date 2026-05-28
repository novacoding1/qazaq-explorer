import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, X, Bot, Compass, Landmark, Sparkles, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';

// Comprehensive local intelligent travel answers in KK, RU, EN
const AI_KNOWLEDGE_BASE = {
  en: [
    { keywords: ["almaty", "route", "days"], response: "For a perfect 3-day Almaty adventure:\nDay 1: Explore Medeu High-Altitude Rink and take the cable car up to Shymbulak Ski Resort.\nDay 2: Take a scenic drive to Charyn Canyon (Valley of Castles) and Kolsay Lakes.\nDay 3: Walk Dostyk Avenue, visit Kok Tobe Hill for city views, and try local kazy at the Green Bazaar!" },
    { keywords: ["astana", "baiterek", "capital"], response: "Astana is the futuristic heart of Central Asia! Must-see sites include the 97-meter Baiterek Monument, the massive Hazret Sultan Mosque, and Norman Foster's architectural masterpiece Khan Shatyr tent." },
    { keywords: ["shymkent", "food", "silk road"], response: "Shymkent is a treasure trove of hospitality! Visit the green Dendropark and try legendary local shashlik. It is also the perfect launchpad to visit Turkistan (Mausoleum of Khoja Ahmed Yasawi) and the ancient ruins of Otyrar." },
    { keywords: ["aktau", "caspian", "beach"], response: "Aktau is an amazing seaside retreat. Stroll the 1.5km Cliff Side Walking Trail which glowing brilliantly at night. For adventure, take a tour to the mystical chalk depressions of Boszhira or the underground mosque of Shakpak-Ata!" },
    { keywords: ["canyon", "charyn", "lake"], response: "Kazakhstan has stunning natural gems! Charyn Canyon resembles the Grand Canyon with its red clay castles. In the mountains, Kolsay and Kaindy Lakes feature pristine pine waters with birch trunks rising straight out of the water!" }
  ],
  ru: [
    { keywords: ["алматы", "маршрут", "дня"], response: "Идеальный 3-дневный маршрут по Алматы:\nДень 1: Высокогорный каток Медеу и канатная дорога на Шымбулак.\nДень 2: Экскурсия в Чарынский каньон (Долина Замков) и Кольсайские озера.\nДень 3: Холм Кок-Тобе для обзора города, прогулка по терренкуру и покупка деликатесов на Зеленом базаре!" },
    { keywords: ["астана", "байтерек", "столица"], response: "Астана — футуристическое сердце Азии! Обязательно посетите 97-метровый монумент Байтерек, величественную мечеть Хазрет Султан и грандиозный торгово-развлекательный шатер Хан Шатыр." },
    { keywords: ["шымкент", "еда", "шелковый"], response: "Шымкент — столица южного гостеприимства и вкусной еды! Посетите цветущий Дендропарк, попробуйте легендарный шымкентский шашлык и съездите в священный город Туркестан к мавзолею Яссауи." },
    { keywords: ["актау", "каспий", "пляж"], response: "Актау — прекрасный город на Каспии. Пройдитесь по Скальной тропе с интерактивной ночной подсветкой. Обязательно посетите марсианские пейзажи урочища Босжира и подземную мечеть Шакпак-Ата!" },
    { keywords: ["каньон", "чарын", "озеро"], response: "Природа Казахстана невероятна! Чарынский каньон поразит вас красными глиняными скалами. А озера Кольсай и уникальное озеро Каинды удивят бирюзовой водой и соснами, растущими прямо из воды." }
  ],
  kk: [
    { keywords: ["алматы", "маршрут", "күн"], response: "Алматыдағы тамаша 3 күндік маршрут:\n1-ші күн: Медеу биік таулы мұз айдыны және аспалы жолмен Шымбұлақ шипажайына шығу.\n2-ші күн: Шарын каньоны (Қамалдар аңғары) және Көлсай көлдеріне саяхат.\n3-ші күн: Көктөбе бөктерінен қала көрінісін тамашалау, Жасыл базардан қазы-қарта алу." },
    { keywords: ["астана", "бәйтерек", "елорда"], response: "Астана — Азияның футуристік жүрегі! Басты нысандары: биіктігі 97 метрлік Бәйтерек монументі, Әзірет Сұлтан мешіті және Норман Фостер жобалаған Хан Шатыр кешені." },
    { keywords: ["шымкент", "тағам", "жібек"], response: "Шымкент — оңтүстік қонақжайлылығы мен дәмді тағамдар мекені! Дендросаябақты аралап, аңызға айналған шымкенттік кәуаптың дәмін татыңыз және Түркістандағы Қожа Ахмет Яссауи кесенесіне барыңыз." },
    { keywords: ["ақтау", "каспий", "жағалау"], response: "Ақтау — Каспий жағалауындағы керемет қала. Кешке жарық диодты шамдары жанатын Жартасты соқпақты аралаңыз. Сондай-ақ Бозжыра шатқалы мен Шақпақ-Ата жерасты мешітіне баруға кеңес беремін!" },
    { keywords: ["каньон", "шарын", "көл"], response: "Қазақстанның табиғаты ғажап! Шарын каньоны қызыл сазды қамалдарымен таңғалдырады. Ал Көлсай мен ерекше Қайыңды көлдері су ішінен өсіп тұрған қарағайларымен ерекшеленеді." }
  ]
};

export const AIChatbot = () => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;
  const messagesEndRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Suggested prompt chips based on selected language
  const chips = {
    en: [
      { text: "3-day Almaty route", query: "Suggest a 3-day route in Almaty" },
      { text: "Futuristic Astana sights", query: "What are the sights in Astana?" },
      { text: "What to see in Aktau?", query: "Best sights in Aktau and Caspian?" }
    ],
    ru: [
      { text: "Маршрут по Алматы на 3 дня", query: "Порекомендуй маршрут по Алматы на 3 дня" },
      { text: "Что посмотреть в Астане?", query: "Какие достопримечательности в Астане?" },
      { text: "Гид по Каспию и Актау", query: "Что посмотреть в Актау и на Каспийском море?" }
    ],
    kk: [
      { text: "Алматыға 3 күндік маршрут", query: "Алматыға 3 күндік маршрут ұсыншы" },
      { text: "Астананың көрікті жерлері", query: "Астанада не көруге болады?" },
      { text: "Ақтау және Каспий гиді", query: "Ақтау және Каспий жағалауында не қызық бар?" }
    ]
  };

  // Initialize welcome greeting
  useEffect(() => {
    setMessages([
      {
        id: 'welcome',
        sender: 'ai',
        text: t('aiGreeting'),
        timestamp: new Date()
      }
    ]);
  }, [currentLang]);

  // Keep chat scrolled to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = (textToSend) => {
    const query = textToSend.trim();
    if (!query) return;

    // 1. Append user message
    const userMsg = {
      id: Math.random().toString(),
      sender: 'user',
      text: query,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');

    // 2. Trigger simulated typing process
    setIsTyping(true);

    setTimeout(() => {
      // 3. Resolve response from keywords
      const queryLower = query.toLowerCase();
      const db = AI_KNOWLEDGE_BASE[currentLang] || AI_KNOWLEDGE_BASE.en;
      
      let answer = "";
      
      // Look for keyword match
      const matched = db.find(item => 
        item.keywords.some(keyword => queryLower.includes(keyword))
      );

      if (matched) {
        answer = matched.response;
      } else {
        // Fallback default answer
        if (currentLang === 'kk') {
          answer = "Қызықты сұрақ! Мен Қазақстанның Астана, Алматы, Шымкент және Ақтау сияқты ірі қалалары туралы, сондай-ақ Шарын каньоны, Көлсай көлдері және Бозжыра шатқалдары сияқты табиғат ғажайыптары туралы толық ақпарат бере аламын. Жоғарыдағы сұрақ чиптерін басып көріңіз немесе басқа сұрақ қойыңыз!";
        } else if (currentLang === 'ru') {
          answer = "Интересный вопрос! Я могу предоставить подробную информацию о главных мегаполисах (Алматы, Астана, Шымкент, Актау), а также о природных парках (Чарын, Кольсай, Босжира). Попробуйте нажать на одну из подсказок выше или спросите конкретнее!";
        } else {
          answer = "Fascinating question! I can help you with specific details about major city hubs (Almaty, Astana, Shymkent, Aktau) or natural parks (Charyn Canyon, Kolsay Lakes, Boszhira). Try clicking one of the recommendation chips above or ask about specific cities!";
        }
      }

      // Append AI response
      const aiResponse = {
        id: Math.random().toString(),
        sender: 'ai',
        text: answer,
        timestamp: new Date()
      };
      
      setIsTyping(false);
      setMessages(prev => [...prev, aiResponse]);
    }, 1200);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      
      {/* 1. Chat Dialog Box Container */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
            className="w-[320px] md:w-[380px] h-[480px] md:h-[550px] glass-panel-glow border-cyan-500/20 rounded-2xl flex flex-col overflow-hidden shadow-glow-cyan mb-4"
          >
            {/* Header section with live indicator */}
            <div className="p-4 bg-gradient-to-r from-cyan-950/50 to-purple-950/50 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="relative">
                  <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-500/30 flex items-center justify-center">
                    <Bot className="w-5 h-5 text-cyber-accent animate-pulse" />
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-cyber-bg animate-ping"></div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-cyber-bg"></div>
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-bold text-white font-sans">{t('aiHelperTitle')}</h4>
                  <span className="text-[9px] font-mono text-emerald-400 uppercase tracking-widest">QAZAQ_AI_v1.02_ONLINE</span>
                </div>
              </div>
              
              <button 
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages scrolling container */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => {
                const isAI = msg.sender === 'ai';
                return (
                  <div key={msg.id} className={`flex ${isAI ? 'justify-start' : 'justify-end'} items-start space-x-2`}>
                    {isAI && (
                      <div className="w-6 h-6 rounded-md bg-cyan-950 border border-cyan-500/20 flex items-center justify-center shrink-0 mt-1">
                        <Bot className="w-3.5 h-3.5 text-cyber-accent" />
                      </div>
                    )}
                    
                    <div className={`max-w-[75%] p-3 text-xs leading-relaxed font-sans rounded-xl ${
                      isAI 
                        ? 'bg-white/[0.03] text-gray-200 border border-white/5 rounded-tl-none' 
                        : 'bg-gradient-to-br from-cyan-600/20 to-purple-600/20 text-white border border-cyan-500/20 rounded-tr-none'
                    }`}>
                      <p className="whitespace-pre-line">{msg.text}</p>
                    </div>

                    {!isAI && (
                      <div className="w-6 h-6 rounded-md bg-purple-950 border border-purple-500/20 flex items-center justify-center shrink-0 mt-1">
                        <User className="w-3.5 h-3.5 text-cyber-purple" />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* simulated typing bubbles */}
              {isTyping && (
                <div className="flex justify-start items-center space-x-2">
                  <div className="w-6 h-6 rounded-md bg-cyan-950 border border-cyan-500/20 flex items-center justify-center shrink-0">
                    <Bot className="w-3.5 h-3.5 text-cyber-accent" />
                  </div>
                  <div className="bg-white/[0.03] border border-white/5 py-2.5 px-4 rounded-xl rounded-tl-none flex space-x-1">
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef}></div>
            </div>

            {/* Quick recommendation chip prompts */}
            <div className="px-4 py-2 border-t border-white/5 flex flex-wrap gap-1.5">
              {(chips[currentLang] || chips.en).map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(chip.query)}
                  className="text-[9px] py-1 px-2.5 bg-white/[0.02] border border-white/5 hover:border-cyan-500/30 hover:bg-cyan-950/20 text-gray-400 hover:text-white rounded-full transition-all text-left truncate max-w-full flex items-center space-x-1"
                >
                  <Sparkles className="w-2.5 h-2.5 text-cyber-gold" />
                  <span>{chip.text}</span>
                </button>
              ))}
            </div>

            {/* Message input controls */}
            <div className="p-3 border-t border-white/5 bg-cyber-bg/50">
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputValue); }}
                className="flex items-center space-x-2"
              >
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={t('aiInputPlaceholder')}
                  className="flex-1 bg-white/[0.03] border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 transition-colors"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  className="p-2 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 disabled:from-gray-800 disabled:to-gray-800 disabled:opacity-50 text-white rounded-xl transition-all shadow-glow-cyan flex items-center justify-center"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Floating Action Bubble Switcher */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => setIsOpen(prev => !prev)}
        className="w-14 h-14 bg-gradient-to-tr from-cyan-500 to-purple-600 text-white rounded-2xl flex items-center justify-center shadow-glow-cyan hover:shadow-glow-purple transition-all duration-300 relative border border-white/20 group"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="close" initial={{ rotate: -45, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 45, opacity: 0 }}>
              <X className="w-6 h-6" />
            </motion.div>
          ) : (
            <motion.div key="chat" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }} className="relative">
              <Bot className="w-7 h-7 animate-pulse group-hover:scale-110 transition-transform" />
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400 border border-cyber-bg animate-ping"></div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
};
export default AIChatbot;
