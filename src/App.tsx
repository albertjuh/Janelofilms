/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Lock, 
  X, 
  Play, 
  Instagram, 
  Twitter, 
  Mail, 
  ExternalLink,
  Menu,
  ChevronRight,
  Settings,
  Image as ImageIcon,
  Type,
  Video,
  Tag,
  RefreshCw
} from 'lucide-react';

// Types
interface Film {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  categories: string[];
}

interface SiteConfig {
  heroTitle: string;
  heroSubtitle: string;
  heroTagline: string;
  heroVideoUrl: string;
  aboutTitle: string;
  aboutText: string[];
  aboutImageUrl: string;
}

const INITIAL_FILMS: Film[] = [
  {
    id: '1',
    title: 'Cinematic Visuals I',
    description: 'An exploration of light and movement.',
    videoUrl: 'https://youtu.be/nhh7dm5Nc3w',
    thumbnailUrl: 'https://img.youtube.com/vi/nhh7dm5Nc3w/maxresdefault.jpg',
    categories: ['Drama', 'Short Film']
  },
  {
    id: '2',
    title: 'Cinematic Visuals II',
    description: 'The art of storytelling through the lens.',
    videoUrl: 'https://youtu.be/mqBk-YFpEmU',
    thumbnailUrl: 'https://img.youtube.com/vi/mqBk-YFpEmU/maxresdefault.jpg',
    categories: ['Documentary']
  },
  {
    id: '3',
    title: 'Cinematic Visuals III',
    description: 'Capturing the essence of the moment.',
    videoUrl: 'https://youtu.be/hlHBn1YRBMY',
    thumbnailUrl: 'https://img.youtube.com/vi/hlHBn1YRBMY/maxresdefault.jpg',
    categories: ['Short Film', 'Experimental']
  },
  {
    id: '4',
    title: 'Cinematic Visuals IV',
    description: 'A journey into the heart of cinema.',
    videoUrl: 'https://youtu.be/49Ve61U_s8o',
    thumbnailUrl: 'https://img.youtube.com/vi/49Ve61U_s8o/maxresdefault.jpg',
    categories: ['Drama']
  },
  {
    id: '5',
    title: 'Cinematic Visuals V',
    description: 'The rhythm of life in motion.',
    videoUrl: 'https://youtu.be/rsqD-RQ5fOI',
    thumbnailUrl: 'https://img.youtube.com/vi/rsqD-RQ5fOI/maxresdefault.jpg',
    categories: ['Documentary', 'Short Film']
  },
  {
    id: '6',
    title: 'Cinematic Visuals VI',
    description: 'Visual poetry in every frame.',
    videoUrl: 'https://youtu.be/AMRTt_mve2w',
    thumbnailUrl: 'https://img.youtube.com/vi/AMRTt_mve2w/maxresdefault.jpg',
    categories: ['Experimental']
  }
];

const INITIAL_CONFIG: SiteConfig = {
  heroTitle: 'Capturing the',
  heroSubtitle: 'Unseen Moments',
  heroTagline: 'Independent filmmaker based in the heart of the city. Crafting visual stories that resonate with the soul and challenge the perspective.',
  heroVideoUrl: 'https://youtu.be/49Ve61U_s8o',
  aboutTitle: 'Janelo',
  aboutText: [
    'I believe that every frame should tell a story. My journey in filmmaking started with a vintage 16mm camera and a curiosity for the human condition.',
    'Today, I work across genres, from intimate character studies to expansive visual poems. My goal is always the same: to find the truth in the moment and translate it into a cinematic experience.',
    'Based in London, available worldwide for projects that demand a unique perspective and a commitment to visual excellence.'
  ],
  aboutImageUrl: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=1000'
};

const ADMIN_PASSWORD = 'janelofilms2024';

// Helper to extract YouTube ID
const getYouTubeId = (url: string) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

export default function App() {
  const [films, setFilms] = useState<Film[]>([]);
  const [config, setConfig] = useState<SiteConfig>(INITIAL_CONFIG);
  const [view, setView] = useState<'public' | 'admin'>('public');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // New Film Form State
  const [newFilm, setNewFilm] = useState({
    title: '',
    description: '',
    videoUrl: '',
    thumbnailUrl: '',
    categories: [] as string[]
  });

  // Initialize data
  useEffect(() => {
    const storedFilms = localStorage.getItem('janelofilms_data');
    const storedConfig = localStorage.getItem('janelofilms_config');
    
    if (storedFilms) {
      const parsed = JSON.parse(storedFilms);
      // If the user has the old default set (3 films), update to the new set
      if (parsed.length === 3 && parsed[0].title === 'The Silent Echo') {
        setFilms(INITIAL_FILMS);
        localStorage.setItem('janelofilms_data', JSON.stringify(INITIAL_FILMS));
      } else {
        setFilms(parsed);
      }
    } else {
      setFilms(INITIAL_FILMS);
      localStorage.setItem('janelofilms_data', JSON.stringify(INITIAL_FILMS));
    }

    if (storedConfig) {
      const parsed = JSON.parse(storedConfig);
      // Migrate to new YouTube hero video if using old defaults
      if (parsed.heroVideoUrl === 'https://player.vimeo.com/external/370331493.sd.mp4?s=7b0438b62382cf39a6906657699e1a8bba3e031c&profile_id=139&oauth2_token_id=57447761' || 
          parsed.heroVideoUrl === 'https://player.vimeo.com/external/434045526.sd.mp4?s=c27db0739343949980b39563273e04543781229e&profile_id=139&oauth2_token_id=57447761') {
        parsed.heroVideoUrl = INITIAL_CONFIG.heroVideoUrl;
        localStorage.setItem('janelofilms_config', JSON.stringify(parsed));
      }
      setConfig(parsed);
    } else {
      setConfig(INITIAL_CONFIG);
      localStorage.setItem('janelofilms_config', JSON.stringify(INITIAL_CONFIG));
    }

    // Loading simulation
    setTimeout(() => setIsLoading(false), 2000);

    // Mouse tracker
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Check hash for admin access
    const handleHashChange = () => {
      if (window.location.hash === '#admin') setView('admin');
      else setView('public');
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  // Persist data
  useEffect(() => {
    if (films.length > 0) localStorage.setItem('janelofilms_data', JSON.stringify(films));
  }, [films]);

  useEffect(() => {
    localStorage.setItem('janelofilms_config', JSON.stringify(config));
  }, [config]);

  const handleLogoClick = () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);
    if (newCount >= 3) {
      window.location.hash = 'admin';
      setClickCount(0);
    }
    setTimeout(() => setClickCount(0), 2000);
  };

  const handleAdminLogin = (e: FormEvent) => {
    e.preventDefault();
    if (passwordInput === ADMIN_PASSWORD) {
      setIsAdminAuthenticated(true);
      setPasswordInput('');
    } else {
      alert('Incorrect password');
    }
  };

  const addFilm = (e: FormEvent) => {
    e.preventDefault();
    const film: Film = { ...newFilm, id: Date.now().toString() };
    setFilms([...films, film]);
    setNewFilm({ title: '', description: '', videoUrl: '', thumbnailUrl: '', categories: [] });
  };

  const deleteFilm = (id: string) => {
    if (window.confirm('Are you sure you want to delete this film?')) {
      setFilms(films.filter(f => f.id !== id));
    }
  };

  const updateConfig = (key: keyof SiteConfig, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const resetToDefaults = () => {
    if (window.confirm('This will reset all films and site configuration to defaults. Continue?')) {
      setFilms(INITIAL_FILMS);
      setConfig(INITIAL_CONFIG);
      localStorage.setItem('janelofilms_data', JSON.stringify(INITIAL_FILMS));
      localStorage.setItem('janelofilms_config', JSON.stringify(INITIAL_CONFIG));
    }
  };

  return (
    <div className="h-screen bg-[#0a0a0a] text-zinc-100 font-sans selection:bg-zinc-800 selection:text-white overflow-hidden relative">
      {/* Film Grain Overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] brightness-100 contrast-150"></div>

      {/* Custom Cursor */}
      <motion.div 
        className="fixed top-0 left-0 w-8 h-8 border border-white rounded-full pointer-events-none z-[100] mix-blend-difference hidden md:block"
        animate={{ 
          x: mousePos.x - 16, 
          y: mousePos.y - 16,
          scale: isHovering ? 2.5 : 1,
          backgroundColor: isHovering ? "rgba(255,255,255,1)" : "rgba(255,255,255,0)"
        }}
        transition={{ type: "spring", damping: 20, stiffness: 250, mass: 0.5 }}
      />

      {/* Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1000] bg-black flex items-center justify-center"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, repeat: Infinity, repeatType: "reverse" }}
              className="text-2xl font-serif italic tracking-[0.5em]"
            >
              JANELOFILMS
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Film Grain Overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.04] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 w-full z-50 px-6 py-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <motion.h1 
            onClick={handleLogoClick}
            className="text-2xl font-serif italic tracking-tighter cursor-pointer z-50"
            whileHover={{ scale: 1.05 }}
          >
            JANELOFILMS
          </motion.h1>
          
          <div className="hidden md:flex gap-12 text-[10px] uppercase tracking-[0.4em] font-bold items-center">
            <button onClick={() => setView('public')} className="hover:text-zinc-400 transition-colors">Portfolio</button>
            <button onClick={() => setView('admin')} className="hover:text-zinc-400 transition-colors">Admin</button>
          </div>

          <button 
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-black/95 pt-32 px-6 flex flex-col space-y-8 text-2xl font-serif italic"
          >
            <button onClick={() => { setView('public'); setIsMenuOpen(false); }} className="text-left">Portfolio</button>
            <button onClick={() => { setView('admin'); setIsMenuOpen(false); }} className="text-left">Admin</button>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="h-full">
        <AnimatePresence mode="wait">
          {view === 'public' ? (
            <motion.div
              key="public"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="h-full flex flex-col lg:grid lg:grid-cols-12 relative overflow-hidden"
            >
              {/* Left Column: Hero, About & Contact */}
              <div className="h-[45%] lg:h-full lg:col-span-4 flex flex-col justify-between py-12 lg:py-24 px-8 lg:px-20 z-10 bg-black border-b lg:border-b-0 lg:border-r border-white/5">
                <div className="space-y-8 lg:space-y-16">
                  <motion.div
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 1 }}
                  >
                    <h2 className="text-3xl lg:text-7xl font-serif italic leading-[1.1] tracking-tight mb-6">
                      {config.heroTitle}
                      <span className="text-zinc-500 block lg:inline lg:ml-4">{config.heroSubtitle}</span>
                    </h2>
                    <p className="text-zinc-400 font-light tracking-wide max-w-xs leading-relaxed text-[10px] lg:text-sm">
                      {config.heroTagline}
                    </p>
                  </motion.div>

                  <motion.div
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 1, delay: 0.2 }}
                    className="hidden lg:block space-y-6 max-w-xs"
                  >
                    <span className="text-[9px] uppercase tracking-[0.5em] text-zinc-600 block">The Vision</span>
                    <div className="text-zinc-500 text-[10px] lg:text-xs leading-relaxed space-y-6">
                      {config.aboutText.map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className="space-y-4"
                  >
                    <span className="text-[9px] uppercase tracking-[0.5em] text-zinc-600 block">Filter by Category</span>
                    <div className="flex flex-wrap gap-2">
                      {['All', ...Array.from(new Set(films.flatMap(f => f.categories)))].map(cat => (
                        <button
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`text-[10px] uppercase tracking-widest px-3 py-1 border transition-all ${
                            selectedCategory === cat 
                              ? 'bg-white text-black border-white' 
                              : 'text-zinc-500 border-zinc-800 hover:border-zinc-500'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </div>

                <motion.div
                  initial={{ x: -50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ duration: 1, delay: 0.4 }}
                  className="pt-8 border-t border-white/5 space-y-8"
                >
                  <div className="space-y-4">
                    <span className="text-[9px] uppercase tracking-[0.5em] text-zinc-600 block">Connect</span>
                    <a 
                      href="mailto:hello@janelofilms.com" 
                      className="text-lg lg:text-2xl font-serif italic hover:text-zinc-400 transition-colors block"
                    >
                      hello@janelofilms.com
                    </a>
                  </div>
                  <div className="flex gap-8 items-center">
                    <a href="#" className="text-zinc-500 hover:text-white transition-colors"><Instagram size={18} /></a>
                    <a href="#" className="text-zinc-500 hover:text-white transition-colors"><Twitter size={18} /></a>
                    <a href="#" className="text-zinc-500 hover:text-white transition-colors"><Mail size={18} /></a>
                  </div>
                </motion.div>

                {/* Footer Info (Desktop) */}
                <div className="hidden lg:flex absolute bottom-8 left-20 z-10 gap-12 text-[9px] uppercase tracking-[0.3em] text-zinc-800">
                  <span>© 2026 Janelofilms</span>
                  <span>London</span>
                </div>
              </div>

              {/* Right Column: Work List (Horizontal Strips) */}
              <div className="h-[55%] lg:h-full lg:col-span-8 flex z-10 overflow-hidden bg-zinc-950">
                {films
                  .filter(film => selectedCategory === 'All' || film.categories.includes(selectedCategory))
                  .map((film, index) => (
                  <motion.div
                    key={film.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: index * 0.1 }}
                    onMouseEnter={() => { setIsHovering(true); }}
                    onMouseLeave={() => { setIsHovering(false); }}
                    className="relative h-full flex-1 hover:flex-[5] transition-all duration-700 ease-[0.22, 1, 0.36, 1] group overflow-hidden border-l border-white/5 first:border-l-0"
                  >
                    {/* Autoplaying Video */}
                    <div className="absolute inset-0 z-0">
                      {getYouTubeId(film.videoUrl) ? (
                        <iframe 
                          src={`https://www.youtube.com/embed/${getYouTubeId(film.videoUrl)}?autoplay=1&mute=1&controls=0&loop=1&playlist=${getYouTubeId(film.videoUrl)}&modestbranding=1&rel=0&iv_load_policy=3&disablekb=1`}
                          className="w-full h-full pointer-events-none scale-[5] grayscale group-hover:grayscale-0 group-hover:scale-[1.1] transition-all duration-1000"
                          allow="autoplay; encrypted-media"
                          title={film.title}
                        />
                      ) : (
                        <video 
                          autoPlay 
                          muted 
                          loop 
                          playsInline
                          className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-1000"
                        >
                          <source src={film.videoUrl} type="video/mp4" />
                        </video>
                      )}
                      <div className="absolute inset-0 bg-black/70 group-hover:bg-black/30 transition-colors duration-700"></div>
                    </div>

                    {/* Content Overlay */}
                    <div className="absolute inset-0 z-10 p-6 lg:p-12 flex flex-col justify-end">
                      <div className="mb-4 lg:mb-8">
                        <span className="text-zinc-500 font-serif italic text-sm lg:text-3xl block mb-2 opacity-50 group-hover:opacity-100 transition-opacity">
                          0{index + 1}
                        </span>
                        <h3 className="text-[10px] lg:text-4xl font-serif italic text-white leading-tight group-hover:translate-x-2 transition-transform duration-500 line-clamp-2 lg:line-clamp-none">
                          {film.title}
                        </h3>
                      </div>

                      <div className="max-h-0 group-hover:max-h-60 transition-all duration-700 overflow-hidden opacity-0 group-hover:opacity-100">
                        <p className="hidden lg:block text-zinc-400 text-xs lg:text-sm leading-relaxed mb-8 max-w-sm font-light">
                          {film.description}
                        </p>
                        <a 
                          href={film.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-4 text-[9px] lg:text-[10px] uppercase tracking-[0.4em] font-bold text-white hover:text-zinc-400 transition-colors group/link"
                        >
                          <div className="w-6 h-6 lg:w-8 lg:h-8 rounded-full border border-white/20 flex items-center justify-center group-hover/link:bg-white group-hover/link:text-black transition-all">
                            <Play size={8} className="lg:w-[10px] lg:h-[10px]" fill="currentColor" />
                          </div>
                          Watch Film
                        </a>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="h-full pt-32 pb-20 px-6 max-w-7xl mx-auto overflow-y-auto no-scrollbar"
            >
              {!isAdminAuthenticated ? (
                <div className="flex flex-col items-center justify-center h-[70vh]">
                  <motion.div 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-20 h-20 rounded-full bg-zinc-900 flex items-center justify-center mb-12 border border-white/5"
                  >
                    <Lock size={28} className="text-zinc-500" />
                  </motion.div>
                  <h2 className="text-4xl font-serif italic mb-12">Vault Access</h2>
                  <form onSubmit={handleAdminLogin} className="w-full max-w-sm space-y-6">
                    <input 
                      type="password" 
                      placeholder="Enter password"
                      autoFocus
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 px-8 py-5 rounded-none focus:outline-none focus:border-white transition-all text-center tracking-[0.5em]"
                    />
                    <button 
                      type="submit"
                      className="w-full bg-white text-black font-bold uppercase tracking-[0.3em] py-5 hover:bg-zinc-200 transition-all active:scale-[0.98]"
                    >
                      Unlock
                    </button>
                    <button 
                      type="button"
                      onClick={() => { window.location.hash = ''; setView('public'); }}
                      className="w-full text-zinc-600 text-xs uppercase tracking-[0.3em] py-4 hover:text-white transition-colors"
                    >
                      Return to Portfolio
                    </button>
                  </form>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                  <div className="lg:col-span-2 space-y-12">
                    <div className="flex justify-between items-center bg-zinc-950 p-8 border border-white/5">
                      <div>
                        <h2 className="text-3xl font-serif italic">Studio Dashboard</h2>
                        <p className="text-zinc-500 text-xs uppercase tracking-widest mt-1">Manage your cinematic presence</p>
                      </div>
                      <button 
                        onClick={() => { setIsAdminAuthenticated(false); window.location.hash = ''; }}
                        className="px-6 py-2 border border-zinc-800 text-zinc-500 hover:text-white hover:border-white transition-all text-[10px] uppercase tracking-widest"
                      >
                        Secure Logout
                      </button>
                    </div>

                    {/* Site Configuration */}
                    <div className="bg-zinc-950 border border-white/5 p-10">
                      <h3 className="text-xl font-serif italic mb-10 flex items-center gap-4">
                        <Settings size={20} className="text-zinc-500" /> Site Identity & Hero
                      </h3>
                      <div className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-3">
                            <label className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 flex items-center gap-2">
                              <Type size={12} /> Hero Title
                            </label>
                            <input 
                              value={config.heroTitle}
                              onChange={e => updateConfig('heroTitle', e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-800 p-4 focus:outline-none focus:border-zinc-500 text-sm"
                            />
                          </div>
                          <div className="space-y-3">
                            <label className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 flex items-center gap-2">
                              <Type size={12} /> Hero Subtitle
                            </label>
                            <input 
                              value={config.heroSubtitle}
                              onChange={e => updateConfig('heroSubtitle', e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-800 p-4 focus:outline-none focus:border-zinc-500 text-sm"
                            />
                          </div>
                        </div>
                        <div className="space-y-3">
                          <label className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 flex items-center gap-2">
                            <Video size={12} /> Hero Background Video URL (YouTube or Direct MP4)
                          </label>
                          <input 
                            value={config.heroVideoUrl}
                            onChange={e => updateConfig('heroVideoUrl', e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 p-4 focus:outline-none focus:border-zinc-500 text-sm"
                          />
                        </div>
                        <div className="space-y-3">
                          <label className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 flex items-center gap-2">
                            <Type size={12} /> Hero Tagline
                          </label>
                          <textarea 
                            value={config.heroTagline}
                            onChange={e => updateConfig('heroTagline', e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 p-4 h-24 focus:outline-none focus:border-zinc-500 text-sm"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Films List */}
                    <div className="space-y-8">
                      <h3 className="text-xl font-serif italic flex items-center gap-4">
                        <Play size={20} className="text-zinc-500" /> Film Collection ({films.length})
                      </h3>
                      <div className="grid grid-cols-1 gap-4">
                        {films.map(film => (
                          <motion.div 
                            layout
                            key={film.id} 
                            className="flex items-center gap-8 bg-zinc-900/30 border border-white/5 p-6 group hover:bg-zinc-900/50 transition-all"
                          >
                            <div className="relative w-40 aspect-video overflow-hidden">
                              <img src={film.thumbnailUrl} alt="" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" />
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Play size={20} />
                              </div>
                            </div>
                            <div className="flex-1">
                              <h4 className="font-serif italic text-xl mb-1">{film.title}</h4>
                              <p className="text-zinc-500 text-xs line-clamp-1 font-light mb-2">{film.description}</p>
                              <div className="flex flex-wrap gap-2">
                                {film.categories.map(cat => (
                                  <span key={cat} className="text-[8px] uppercase tracking-widest px-2 py-0.5 bg-zinc-800 text-zinc-400 border border-zinc-700">
                                    {cat}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <a href={film.videoUrl} target="_blank" rel="noreferrer" className="p-3 text-zinc-600 hover:text-white transition-colors">
                                <ExternalLink size={18} />
                              </a>
                              <button 
                                onClick={() => deleteFilm(film.id)}
                                className="p-3 text-zinc-600 hover:text-red-500 transition-colors"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Sidebar: Add Film */}
                  <div className="space-y-12">
                    <div className="bg-zinc-950 border border-white/5 p-8 sticky top-32">
                      <h3 className="text-xl font-serif italic mb-8 flex items-center gap-3">
                        <Plus size={20} className="text-zinc-500" /> New Production
                      </h3>
                      <form onSubmit={addFilm} className="space-y-6">
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase tracking-widest text-zinc-500">Title</label>
                          <input 
                            required
                            value={newFilm.title}
                            onChange={e => setNewFilm({...newFilm, title: e.target.value})}
                            className="w-full bg-zinc-900 border border-zinc-800 p-4 focus:outline-none focus:border-white text-sm"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase tracking-widest text-zinc-500">Video Link</label>
                          <input 
                            required
                            placeholder="YouTube / Vimeo"
                            value={newFilm.videoUrl}
                            onChange={e => setNewFilm({...newFilm, videoUrl: e.target.value})}
                            className="w-full bg-zinc-900 border border-zinc-800 p-4 focus:outline-none focus:border-white text-sm"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase tracking-widest text-zinc-500">Thumbnail URL</label>
                          <input 
                            required
                            value={newFilm.thumbnailUrl}
                            onChange={e => setNewFilm({...newFilm, thumbnailUrl: e.target.value})}
                            className="w-full bg-zinc-900 border border-zinc-800 p-4 focus:outline-none focus:border-white text-sm"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                            <Tag size={12} /> Categories (comma separated)
                          </label>
                          <input 
                            placeholder="Drama, Documentary, Short Film"
                            value={newFilm.categories.join(', ')}
                            onChange={e => setNewFilm({...newFilm, categories: e.target.value.split(',').map(s => s.trim()).filter(s => s !== '')})}
                            className="w-full bg-zinc-900 border border-zinc-800 p-4 focus:outline-none focus:border-white text-sm"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase tracking-widest text-zinc-500">Logline / Description</label>
                          <textarea 
                            required
                            value={newFilm.description}
                            onChange={e => setNewFilm({...newFilm, description: e.target.value})}
                            className="w-full bg-zinc-900 border border-zinc-800 p-4 h-32 focus:outline-none focus:border-white text-sm resize-none"
                          />
                        </div>
                        <button 
                          type="submit"
                          className="w-full bg-white text-black font-bold uppercase tracking-[0.2em] py-5 hover:bg-zinc-200 transition-all text-xs"
                        >
                          Publish to Portfolio
                        </button>
                      </form>
                    </div>

                    <div className="bg-zinc-950 border border-white/5 p-8">
                      <h3 className="text-xl font-serif italic mb-8 flex items-center gap-3">
                        <ImageIcon size={20} className="text-zinc-500" /> About Imagery
                      </h3>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase tracking-widest text-zinc-500">Profile Image URL</label>
                          <input 
                            value={config.aboutImageUrl}
                            onChange={e => updateConfig('aboutImageUrl', e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 p-4 focus:outline-none focus:border-white text-sm"
                          />
                        </div>
                        <div className="aspect-[4/5] bg-zinc-900 overflow-hidden border border-white/5">
                          <img src={config.aboutImageUrl} alt="Preview" className="w-full h-full object-cover grayscale" />
                        </div>
                      </div>
                    </div>

                    <div className="bg-zinc-950 border border-red-900/20 p-8">
                      <h3 className="text-xl font-serif italic mb-6 flex items-center gap-3 text-red-500">
                        <Settings size={20} /> Danger Zone
                      </h3>
                      <button 
                        onClick={resetToDefaults}
                        className="w-full flex items-center justify-center gap-3 border border-red-900/40 text-red-500 py-4 hover:bg-red-500 hover:text-white transition-all text-xs uppercase tracking-widest"
                      >
                        <RefreshCw size={14} /> Reset to Defaults
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
