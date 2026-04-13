/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, createContext, useContext, useRef, Component, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { 
  ShieldCheck, 
  RefreshCw, 
  AlertTriangle, 
  XCircle, 
  X, 
  Globe, 
  User as UserIcon, 
  LogOut, 
  LayoutDashboard,
  MessageSquare,
  Settings as SettingsIcon,
  Search,
  Plus,
  Trash2,
  Check,
  Send,
  Ban,
  Key,
  Star,
  Eye,
  EyeOff,
  CheckCircle2,
  Crown,
  Heart,
  Zap,
  Shield,
  Flame,
  Moon,
  Sun,
  Cloud,
  Umbrella,
  Coffee,
  Music,
  Camera,
  Gift,
  Bell,
  Lock,
  Unlock,
  Home,
  Briefcase,
  Award,
  Edit3,
  Box
} from 'lucide-react';
import * as db from './lib/localdb';
import './i18n';
import { GiveawaysPage } from './components/Giveaways';
import { CasesPage } from './components/Cases';
import { AdminGiveaways } from './components/AdminGiveaways';
import { AdminCases } from './components/AdminCases';
import { AdminApiKeys } from './components/AdminApiKeys';
import PayTRPayment from './components/PayTRPayment';

// --- Contexts ---
const AuthContext = createContext<{
  user: db.User | null;
  loading: boolean;
  isAdmin: boolean;
} | null>(null);

const useAuth = () => useContext(AuthContext);

// --- Captcha System ---
const CAPTCHA_ICONS = [
  { en: 'Crown', tr: 'Taç', Icon: Crown },
  { en: 'Heart', tr: 'Kalp', Icon: Heart },
  { en: 'Lightning', tr: 'Şimşek', Icon: Zap },
  { en: 'Shield', tr: 'Kalkan', Icon: Shield },
  { en: 'Flame', tr: 'Alev', Icon: Flame },
  { en: 'Moon', tr: 'Ay', Icon: Moon },
  { en: 'Sun', tr: 'Güneş', Icon: Sun },
  { en: 'Cloud', tr: 'Bulut', Icon: Cloud },
  { en: 'Umbrella', tr: 'Şemsiye', Icon: Umbrella },
  { en: 'Coffee', tr: 'Kahve', Icon: Coffee },
  { en: 'Music', tr: 'Müzik', Icon: Music },
  { en: 'Camera', tr: 'Kamera', Icon: Camera },
  { en: 'Gift', tr: 'Hediye', Icon: Gift },
  { en: 'Bell', tr: 'Zil', Icon: Bell },
  { en: 'Lock', tr: 'Kilit', Icon: Lock },
  { en: 'Star', tr: 'Yıldız', Icon: Star },
  { en: 'Home', tr: 'Ev', Icon: Home },
  { en: 'Briefcase', tr: 'Çanta', Icon: Briefcase },
  { en: 'Award', tr: 'Ödül', Icon: Award }
];

interface CaptchaIcon {
  id: string;
  Icon: any;
  isCorrect: boolean;
}

const CaptchaModal = ({ onSuccess, onClose }: { onSuccess: () => void; onClose: () => void }) => {
  const { t, i18n } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [icons, setIcons] = useState<CaptchaIcon[]>([]);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [targetIcon, setTargetIcon] = useState<typeof CAPTCHA_ICONS[0] | null>(null);
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);

  const loadCaptcha = () => {
    setLoading(true);
    setError('');
    setSelectedIcon(null);
    
    // Random 3 icon seç
    const shuffled = [...CAPTCHA_ICONS].sort(() => Math.random() - 0.5);
    const selectedIcons = shuffled.slice(0, 3);
    
    // Bunlardan birini target olarak seç
    const target = selectedIcons[Math.floor(Math.random() * selectedIcons.length)];
    setTargetIcon(target);
    
    // Icon listesini oluştur
    const iconList: CaptchaIcon[] = selectedIcons.map((iconData, index) => ({
      id: `icon-${index}`,
      Icon: iconData.Icon,
      isCorrect: iconData.en === target.en
    }));
    
    // Karıştır
    const shuffledIcons = iconList.sort(() => Math.random() - 0.5);
    setIcons(shuffledIcons);
    setLoading(false);
  };

  useEffect(() => {
    loadCaptcha();
  }, []);

  const selectIcon = (id: string) => {
    setSelectedIcon(id);
  };

  const verifyCaptcha = () => {
    if (!selectedIcon) return;
    
    setVerifying(true);
    setError('');
    
    const selectedIconData = icons.find(icon => icon.id === selectedIcon);
    
    if (selectedIconData?.isCorrect) {
      setTimeout(() => {
        onSuccess();
      }, 500);
    } else {
      setError(i18n.language === 'tr' ? 'Yanlış seçim! Lütfen tekrar deneyin.' : 'Wrong selection! Please try again.');
      setTimeout(() => {
        loadCaptcha();
        setVerifying(false);
      }, 1500);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="soft-card p-6 sm:p-8 max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-6 gap-4">
          <div className="flex-1">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-white mb-2">
              {i18n.language === 'tr' ? 'Güvenlik Doğrulaması' : 'Security Verification'}
            </h2>
            {targetIcon && (
              <p className="text-sm sm:text-base text-gray-400">
                {i18n.language === 'tr' 
                  ? `Lütfen ${targetIcon.tr} iconunu seçin` 
                  : `Please select the ${targetIcon.en} icon`
                }
              </p>
            )}
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-white/5 rounded-full transition-colors flex-shrink-0"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="flex flex-col items-center gap-4">
              <RefreshCw className="w-8 h-8 text-accent animate-spin" />
              <p className="text-gray-400 text-sm">
                {i18n.language === 'tr' ? 'Yükleniyor...' : 'Loading...'}
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex justify-center gap-4 sm:gap-6 mb-6">
              {icons.map((iconData) => {
                const IconComponent = iconData.Icon;
                return (
                  <motion.button
                    key={iconData.id}
                    onClick={() => selectIcon(iconData.id)}
                    className={`relative p-6 sm:p-8 rounded-2xl border-2 transition-all ${
                      selectedIcon === iconData.id
                        ? 'border-accent bg-accent/10 shadow-lg shadow-accent/20'
                        : 'border-white/10 hover:border-white/30 bg-white/5'
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <IconComponent className="w-12 h-12 sm:w-16 sm:h-16 text-white" />
                    {selectedIcon === iconData.id && (
                      <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-2 -right-2 bg-accent rounded-full p-1"
                      >
                        <Check className="w-4 h-4 text-white" />
                      </motion.div>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-400/10 border border-red-400/20 rounded-2xl p-3 sm:p-4 text-red-400 text-xs sm:text-sm mb-4 text-center"
              >
                {error}
              </motion.div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button 
                onClick={loadCaptcha}
                disabled={loading || verifying}
                className="flex-1 py-2.5 sm:py-3 rounded-full border border-white/10 text-gray-400 hover:text-white hover:border-white/20 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-sm sm:text-base"
              >
                <RefreshCw className="w-4 h-4" />
                {i18n.language === 'tr' ? 'Yenile' : 'Refresh'}
              </button>
              <button 
                onClick={verifyCaptcha}
                disabled={!selectedIcon || verifying}
                className="flex-1 soft-button py-2.5 sm:py-3 disabled:opacity-50 text-sm sm:text-base"
              >
                {verifying ? '...' : (i18n.language === 'tr' ? 'Doğrula' : 'Verify')}
              </button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
};

// --- Error Boundary ---
interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: any;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error('ErrorBoundary caught an error', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      const message = this.state.error.message || String(this.state.error);

      return (
        <div className="min-h-screen bg-[#0c0d0f] flex items-center justify-center p-6">
          <div className="soft-card p-8 max-w-md w-full text-center flex flex-col gap-4">
            <XCircle className="w-16 h-16 text-red-400 mx-auto" />
            <h2 className="text-2xl font-display font-bold text-white">Application Error</h2>
            <p className="text-gray-400 text-sm">{message}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="soft-button mt-4"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return (this as any).props.children;
  }
}

// --- Login/Register Component ---
const AuthModal = ({ onClose, initialMode = 'login' }: { onClose: () => void, initialMode?: 'login' | 'register' }) => {
  const { t } = useTranslation();
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [pendingFormData, setPendingFormData] = useState<{ username: string; email: string; password: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Hem login hem register için captcha göster
    if (isLogin) {
      setPendingFormData({ username, email: '', password });
      setShowCaptcha(true);
    } else {
      if (!email.endsWith('@gmail.com')) {
        setError(t('auth.gmailRequired') || 'Email must be a Gmail address');
        return;
      }
      setPendingFormData({ username, email, password });
      setShowCaptcha(true);
    }
  };

  const handleCaptchaSuccess = async () => {
    if (!pendingFormData) return;
    
    setShowCaptcha(false);
    setLoading(true);
    
    try {
      if (isLogin) {
        await db.signIn(pendingFormData.username, pendingFormData.password);
      } else {
        await db.signUp(pendingFormData.username, pendingFormData.email, pendingFormData.password);
      }
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
      setPendingFormData(null);
    }
  };

  return (
    <>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
        onClick={onClose}
      >
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="soft-card p-8 max-w-md w-full"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-display font-bold text-white">
              {isLogin ? t('auth.login') || 'Login' : t('auth.register') || 'Register'}
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors">
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                {t('auth.username') || 'Username'}
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="soft-input"
                required
                autoComplete="username"
              />
            </div>

            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  {t('auth.email') || 'Email'} (@gmail.com)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="soft-input"
                  required
                  placeholder="example@gmail.com"
                  autoComplete="email"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                {t('auth.password') || 'Password'}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="soft-input pr-12"
                  required
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-400/10 border border-red-400/20 rounded-2xl p-4 text-red-400 text-sm">
                {error}
              </div>
            )}

            <button 
              type="submit" 
              className="soft-button w-full py-3 mt-2"
              disabled={loading}
            >
              {loading ? '...' : (isLogin ? t('auth.login') || 'Login' : t('auth.register') || 'Register')}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }}
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              {isLogin 
                ? (t('auth.noAccount') || "Don't have an account? Register") 
                : (t('auth.haveAccount') || 'Already have an account? Login')
              }
            </button>
          </form>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {showCaptcha && (
          <CaptchaModal 
            onSuccess={handleCaptchaSuccess}
            onClose={() => {
              setShowCaptcha(false);
              setPendingFormData(null);
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
};

// --- Navbar Component ---
const Navbar = ({ setPage, settings }: { setPage: (p: string) => void, settings: db.Settings }) => {
  const { t, i18n } = useTranslation();
  const { user, isAdmin } = useAuth()!;
  const [showAuth, setShowAuth] = useState<'login' | 'register' | false>(false);

  const toggleLang = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'tr' : 'en');
  };

  const handleSignOut = async () => {
    await db.signOut();
    setPage('home');
  };

  const siteNameParts = (settings.siteName || 'BANGER.RIP').split('.');

  return (
    <>
      <div className="w-full flex justify-center pt-6 px-6">
        <nav className="max-w-5xl w-full bg-card/60 backdrop-blur-xl border border-white/10 rounded-[3rem] shadow-2xl">
          <div className="px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-8">
              <button onClick={() => setPage('home')} className="text-xl font-display font-bold tracking-tighter text-white hover:text-accent transition-colors">
                {siteNameParts[0]}<span className="text-accent">.{siteNameParts[1] || ''}</span>
              </button>
              
              <div className="hidden md:flex items-center gap-6">
                <button onClick={() => setPage('home')} className="text-sm font-medium text-gray-400 hover:text-white transition-colors">{t('nav.home')}</button>
                <button onClick={() => setPage('products')} className="text-sm font-medium text-gray-400 hover:text-white transition-colors">{t('nav.products')}</button>
                <button onClick={() => setPage('giveaways')} className="text-sm font-medium text-gray-400 hover:text-white transition-colors">{t('nav.giveaways')}</button>
                <button onClick={() => setPage('cases')} className="text-sm font-medium text-gray-400 hover:text-white transition-colors">{t('nav.cases')}</button>
                <button onClick={() => setPage('support')} className="text-sm font-medium text-gray-400 hover:text-white transition-colors">{t('nav.support')}</button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button onClick={toggleLang} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                <Globe className="w-5 h-5 text-gray-400" />
              </button>

              {user ? (
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setPage('addbalance')}
                    className="px-4 py-2 rounded-full bg-accent/10 border border-accent/20 flex items-center gap-2 hover:bg-accent/20 transition-colors cursor-pointer"
                    title={t('nav.addBalance')}
                  >
                    <span className="text-xs font-bold text-accent">${(user.balance || 0).toFixed(2)}</span>
                    <Plus className="w-3 h-3 text-accent" />
                  </button>
                  <button onClick={() => setPage('licenses')} className="p-2 hover:bg-white/5 rounded-full transition-colors" title="My Licenses">
                    <Key className="w-5 h-5 text-gray-400" />
                  </button>
                  {isAdmin && (
                    <button onClick={() => setPage('admin')} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                      <LayoutDashboard className="w-5 h-5 text-accent" />
                    </button>
                  )}
                  <button onClick={handleSignOut} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                    <LogOut className="w-5 h-5 text-gray-400" />
                  </button>
                  <img src={user.photoURL} alt="" className="w-8 h-8 rounded-full border border-white/10" />
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button onClick={() => setShowAuth('login')} className="py-2 px-5 text-sm font-medium text-gray-400 hover:text-white transition-colors">
                    {t('nav.login')}
                  </button>
                  <button onClick={() => setShowAuth('register')} className="soft-button py-2 px-5 text-sm">
                    {t('nav.register')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </nav>
      </div>

      <AnimatePresence>
        {showAuth && <AuthModal onClose={() => setShowAuth(false)} initialMode={showAuth} />}
      </AnimatePresence>
    </>
  );
};

// --- Status Badge ---
const StatusBadge = ({ status }: { status: string }) => {
  const { t } = useTranslation();
  const configs: any = {
    safe: { icon: ShieldCheck, color: 'text-green-400 bg-green-400/10', label: t('products.safe') },
    updating: { icon: RefreshCw, color: 'text-blue-400 bg-blue-400/10', label: t('products.updating') },
    risky: { icon: AlertTriangle, color: 'text-yellow-400 bg-yellow-400/10', label: t('products.risky') },
    detected: { icon: XCircle, color: 'text-red-400 bg-red-400/10', label: t('products.detected') },
  };
  const config = configs[status] || configs.safe;
  const Icon = config.icon;

  return (
    <div className={`status-badge ${config.color}`}>
      <Icon className="w-3.5 h-3.5" />
      <span>{config.label}</span>
    </div>
  );
};

// --- Product Card ---
const ProductCard = ({ product, onClick }: { product: db.Product, onClick: () => void }) => {
  const { t } = useTranslation();
  const dailyPrice = product.prices?.daily;
  const isDailyFree = product.freeOptions?.daily;
  const isDailyNotSold = dailyPrice === 0 && !isDailyFree;

  return (
    <motion.div 
      whileHover={{ y: -8 }}
      className="soft-card p-6 flex flex-col gap-4 group cursor-pointer"
      onClick={onClick}
    >
      <div className="relative aspect-video rounded-3xl overflow-hidden bg-white/5">
        <img src={product.images?.[0] || 'https://picsum.photos/seed/game/800/450'} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
        <div className="absolute top-4 left-4">
          <StatusBadge status={product.status} />
        </div>
      </div>

      <div>
        <h3 className="text-xl font-display font-bold text-white mb-1">{product.name}</h3>
        <p className="text-sm text-gray-400 line-clamp-2">{product.shortDescription}</p>
      </div>

      <div className="mt-auto flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-xs text-gray-500 uppercase tracking-wider font-bold">{t('details.daily')}</span>
          <span className={`text-lg font-display font-bold ${isDailyNotSold ? 'text-gray-500' : 'text-accent'}`}>
            {isDailyNotSold ? t('products.notSold') : isDailyFree ? t('products.free') : (dailyPrice !== undefined ? `$${dailyPrice.toFixed(2)}` : '')}
          </span>
        </div>
        <button className="soft-button py-2 px-4 text-sm">
          {t('products.details')}
        </button>
      </div>
    </motion.div>
  );
};

// --- Hero Section ---
const Hero = ({ settings }: { settings: db.Settings }) => {
  const { t, i18n } = useTranslation();
  
  const heroTitle = i18n.language === 'tr' 
    ? (settings.heroTitleTr || t('hero.title'))
    : (settings.heroTitleEn || t('hero.title'));
    
  const heroSubtitle = i18n.language === 'tr'
    ? (settings.heroSubtitleTr || t('hero.subtitle'))
    : (settings.heroSubtitleEn || t('hero.subtitle'));
  
  return (
    <section className="relative pt-32 pb-20 px-6 overflow-hidden">
      <div className="blob top-0 left-1/4" />
      <div className="blob bottom-0 right-1/4" style={{ animationDelay: '-10s' }} />
      
      <div className="max-w-7xl mx-auto text-center">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-7xl font-display font-bold tracking-tighter text-white mb-6"
        >
          {heroTitle.replace('Banger.rip', settings.siteName || 'Banger.rip')}
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10"
        >
          {heroSubtitle}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <button className="soft-button text-lg px-10 py-4">
            {t('hero.cta')}
          </button>
        </motion.div>
      </div>
    </section>
  );
};

// --- Product Grid ---
const ProductGrid = ({ onProductClick }: { onProductClick: (p: db.Product) => void }) => {
  const [products, setProducts] = useState<db.Product[]>([]);

  useEffect(() => {
    const unsubscribe = db.subscribeToProducts((prods) => {
      setProducts(prods);
    });
    return unsubscribe;
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {products.map(product => (
        <ProductCard key={product.id} product={product} onClick={() => onProductClick(product)} />
      ))}
      {products.length === 0 && (
        <div className="col-span-full soft-glass p-20 text-center text-gray-500">
          No products available yet.
        </div>
      )}
    </div>
  );
};

// --- Product Detail ---
const ProductDetail = ({ product, settings }: { product: db.Product, settings: db.Settings }) => {
  const { t } = useTranslation();
  const { user } = useAuth()!;
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedPrice, setSelectedPrice] = useState<'daily' | 'weekly' | 'monthly' | 'yearly' | 'lifetime'>('daily');
  const [hasLicense, setHasLicense] = useState(false);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [buying, setBuying] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [purchaseInfo, setPurchaseInfo] = useState<{ key: string; expiresAt: string } | null>(null);

  useEffect(() => {
    if (!user) return;
    const licenses = db.getLicenses(user.id);
    const hasActiveLicense = licenses.some(l => l.productId === product.id && l.status === 'active');
    setHasLicense(hasActiveLicense);
  }, [user, product.id]);

  const generateKey = (mask: string) => {
    return mask.replace(/X/g, () => Math.random().toString(36).substring(2, 3).toUpperCase());
  };

  const buyProduct = async () => {
    if (!user) {
      alert(t('products.loginRequired') || 'Please login to purchase');
      return;
    }
    
    // Check if price is free or not sold
    const price = product.prices[selectedPrice];
    const isFree = product.freeOptions?.[selectedPrice];
    const isNotSold = price === 0 && !isFree;
    
    if (isNotSold) {
      return;
    }
    
    // Check balance if not free
    if (!isFree && price > 0) {
      const userBalance = user.balance || 0;
      if (userBalance < price) {
        alert(t('products.insufficientBalance') || 'Insufficient balance! Please add funds to your account.');
        return;
      }
    }
    
    setBuying(true);
    try {
      // Deduct balance if not free
      if (!isFree && price > 0) {
        const success = db.deductBalance(user.id, price);
        if (!success) {
          alert(t('products.insufficientBalance') || 'Insufficient balance!');
          return;
        }
      }
      
      const mask = settings?.licenseMask || 'BANGER-XXXX-XXXX-RIP';
      const key = generateKey(mask);
      const durationMap = {
        daily: 1,
        weekly: 7,
        monthly: 30,
        yearly: 365,
        lifetime: 9999
      };
      
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + durationMap[selectedPrice]);

      db.addLicense({
        userId: user.id,
        userEmail: user.email,
        productId: product.id,
        productName: product.name,
        key: key,
        type: selectedPrice,
        expiresAt: expiresAt.toISOString(),
        status: 'active'
      });

      setHasLicense(true);
      setPurchaseInfo({ key, expiresAt: expiresAt.toISOString() });
      setShowSuccessModal(true);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setBuying(false);
    }
  };

  const price = product.prices[selectedPrice];
  const isFree = product.freeOptions?.[selectedPrice];
  const isNotSold = price === 0 && !isFree;

  const media = [
    ...(product.videoUrl ? [{ type: 'video', url: product.videoUrl }] : []),
    ...(product.images || []).map((url: string) => ({ type: 'image', url }))
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 pt-24 pb-20">
      {/* Success Modal */}
      <AnimatePresence>
        {showSuccessModal && purchaseInfo && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={() => setShowSuccessModal(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="soft-card p-8 max-w-lg w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col items-center gap-6">
                <div className="w-16 h-16 rounded-full bg-green-400/20 flex items-center justify-center">
                  <Check className="w-8 h-8 text-green-400" />
                </div>
                
                <div className="text-center">
                  <h3 className="text-2xl font-display font-bold text-white mb-2">{t('purchase.success')}</h3>
                  <p className="text-gray-400">{t('purchase.activated')}</p>
                </div>

                <div className="w-full soft-glass p-6 rounded-2xl space-y-4">
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold mb-2">{t('purchase.product')}</p>
                    <p className="text-white font-bold">{product.name}</p>
                  </div>
                  
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold mb-2">{t('purchase.licenseKey')}</p>
                    <div className="bg-black/20 p-3 rounded-xl">
                      <code className="text-accent font-mono text-sm break-all">{purchaseInfo.key}</code>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-bold mb-1">{t('purchase.duration')}</p>
                      <p className="text-white font-medium capitalize">{selectedPrice}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-bold mb-1">{t('purchase.expires')}</p>
                      <p className="text-white font-medium">{new Date(purchaseInfo.expiresAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 w-full">
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(purchaseInfo.key);
                      alert(t('purchase.keyCopied'));
                    }}
                    className="flex-1 py-3 rounded-full border border-white/10 text-gray-400 hover:text-white hover:border-white/20 transition-colors"
                  >
                    {t('purchase.copyKey')}
                  </button>
                  <button 
                    onClick={() => setShowSuccessModal(false)}
                    className="flex-1 soft-button py-3"
                  >
                    {t('purchase.close')}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Media Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
        {media.map((item, i) => (
          <div 
            key={i} 
            className={`relative rounded-3xl overflow-hidden bg-card border border-white/5 cursor-pointer group ${i === 0 ? 'md:col-span-2 md:row-span-2' : ''}`}
            onClick={() => item.type === 'image' && setZoomedImage(item.url)}
          >
            {item.type === 'video' ? (
              <div className="w-full h-full aspect-video">
                <iframe 
                  src={`https://www.youtube.com/embed/${item.url.split('v=')[1] || item.url.split('/').pop()}`}
                  className="w-full h-full"
                  allowFullScreen
                />
              </div>
            ) : (
              <img src={item.url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
            )}
            {item.type === 'image' && (
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Search className="w-8 h-8 text-white" />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h1 className="text-4xl font-display font-bold text-white">{product.name}</h1>
              <StatusBadge status={product.status} />
            </div>
            <p className="text-gray-400 text-lg leading-relaxed">{product.description}</p>
          </div>

          <div className="flex gap-4 border-b border-white/5">
            {['overview', 'reports'].map(tab => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-4 px-2 text-sm font-bold uppercase tracking-widest transition-colors relative ${activeTab === tab ? 'text-accent' : 'text-gray-500 hover:text-white'}`}
              >
                {t(`details.${tab}`)}
                {activeTab === tab && <motion.div layoutId="tab" className="absolute bottom-0 left-0 w-full h-0.5 bg-accent" />}
              </button>
            ))}
          </div>

          <div className="min-h-[400px]">
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {product.features?.map((f: string, i: number) => (
                  <div key={i} className="soft-glass p-4 flex items-center gap-3">
                    <Check className="w-5 h-5 text-accent" />
                    <span className="text-gray-300">{f}</span>
                  </div>
                ))}
              </div>
            )}
            {activeTab === 'reports' && (
              <div className="flex flex-col gap-8">
                {hasLicense ? (
                  <AddReview productId={product.id} />
                ) : (
                  <div className="soft-glass p-6 text-center text-gray-400">
                    Only users with an active license can leave a review.
                  </div>
                )}
                <Reviews productId={product.id} />
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="soft-card p-8">
            <h3 className="text-2xl font-display font-bold text-white mb-6">{t('details.pricing')}</h3>
            
            <div className="flex flex-col gap-3 mb-8">
              {(['daily', 'weekly', 'monthly', 'yearly', 'lifetime'] as const).map(key => {
                const price = product.prices[key];
                const isFree = product.freeOptions?.[key];
                const isNotSold = price === 0 && !isFree;
                
                return (
                  <button 
                    key={key}
                    onClick={() => !isNotSold && setSelectedPrice(key)}
                    disabled={isNotSold}
                    className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                      isNotSold 
                        ? 'bg-gray-400/5 border-gray-400/20 text-gray-600 cursor-not-allowed' 
                        : selectedPrice === key 
                          ? 'bg-accent/10 border-accent text-white' 
                          : 'bg-white/5 border-white/5 text-gray-400 hover:border-white/20'
                    }`}
                  >
                    <span className="font-medium">{t(`details.${key}`)}</span>
                    <span className="font-bold">
                      {isNotSold 
                        ? t('products.notSold') 
                        : isFree 
                          ? t('products.free') 
                          : `$${price}`
                      }
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">{t('details.total')}</span>
                <span className="text-2xl font-display font-bold text-white">
                  {isNotSold ? t('products.notSold') : isFree ? t('products.free') : `$${price}`}
                </span>
              </div>
              <button 
                className="soft-button w-full py-4 text-lg disabled:opacity-50"
                onClick={buyProduct}
                disabled={buying || isNotSold}
              >
                {isNotSold ? t('products.notAvailable') : buying ? '...' : t('products.buy')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Image Zoom Modal */}
      <AnimatePresence>
        {zoomedImage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-10"
            onClick={() => setZoomedImage(null)}
          >
            <button className="absolute top-10 right-10 p-4 text-white hover:bg-white/10 rounded-full">
              <X className="w-8 h-8" />
            </button>
            <motion.img 
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              src={zoomedImage} 
              className="max-w-full max-h-full rounded-3xl shadow-2xl" 
              referrerPolicy="no-referrer"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Add Review ---
const AddReview = ({ productId }: { productId: string }) => {
  const { user } = useAuth()!;
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || !user) return;
    setSubmitting(true);
    try {
      db.addReview({
        productId,
        userId: user.id,
        userName: user.displayName,
        rating,
        comment,
        status: 'pending'
      });
      setComment('');
      setRating(5);
      alert('Review submitted for moderation.');
    } catch (err) {
      console.error(err);
    }
    setSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="soft-card p-6 flex flex-col gap-4">
      <h3 className="text-lg font-bold text-white">Leave a Review</h3>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map(star => (
          <button 
            key={star} 
            type="button"
            onClick={() => setRating(star)}
            className={`p-1 transition-colors ${star <= rating ? 'text-yellow-400' : 'text-gray-600'}`}
          >
            <Star className={`w-6 h-6 ${star <= rating ? 'fill-yellow-400' : ''}`} />
          </button>
        ))}
      </div>
      <textarea 
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share your experience..."
        className="soft-input min-h-[100px]"
        required
      />
      <button type="submit" disabled={submitting} className="soft-button self-end">
        Submit Review
      </button>
    </form>
  );
};

// --- Reviews ---
const Reviews = ({ productId }: { productId: string }) => {
  const [reviews, setReviews] = useState<db.Review[]>([]);
  
  useEffect(() => {
    const unsubscribe = db.subscribeToReviews(productId, (revs) => {
      setReviews(revs);
    });
    return unsubscribe;
  }, [productId]);

  return (
    <div className="flex flex-col gap-4">
      {reviews.map(r => (
        <div key={r.id} className="soft-glass p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold">
                {r.userName[0]}
              </div>
              <div>
                <div className="font-bold text-white">{r.userName}</div>
                <div className="text-xs text-gray-500">{new Date(r.createdAt).toLocaleDateString()}</div>
              </div>
            </div>
            <div className="flex gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-4 h-4 ${i < r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`} />
              ))}
            </div>
          </div>
          <p className="text-gray-300">{r.comment}</p>
        </div>
      ))}
    </div>
  );
};

// --- Payment Success Page ---
const PaymentSuccessPage = ({ setPage }: { setPage: (p: string) => void }) => {
  const { t } = useTranslation();
  const { user } = useAuth()!;

  useEffect(() => {
    // Check for pending payment and add balance
    const pendingPaymentStr = sessionStorage.getItem('pendingPayment');
    if (pendingPaymentStr && user) {
      try {
        const pendingPayment = JSON.parse(pendingPaymentStr);
        if (pendingPayment.userId === user.id) {
          // Add balance to user
          db.addBalance(user.id, pendingPayment.amount);
          // Clear pending payment
          sessionStorage.removeItem('pendingPayment');
        }
      } catch (error) {
        console.error('Error processing payment:', error);
      }
    }
  }, [user]);

  return (
    <section className="max-w-4xl mx-auto px-6 pt-24 pb-20">
      <div className="soft-card p-12 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', duration: 0.5 }}
          className="w-24 h-24 rounded-full bg-green-400/20 flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle2 className="w-12 h-12 text-green-400" />
        </motion.div>
        
        <h2 className="text-3xl font-display font-bold text-white mb-4">
          {t('balance.paymentSuccess')}
        </h2>
        <p className="text-gray-400 mb-8">
          {t('balance.balanceAdded') || 'Your balance has been successfully added to your account.'}
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => setPage('addbalance')}
            className="soft-button py-3 px-8"
          >
            {t('balance.addMore') || 'Add More Balance'}
          </button>
          <button
            onClick={() => setPage('home')}
            className="py-3 px-8 rounded-full border border-white/10 text-gray-400 hover:text-white hover:border-white/20 transition-colors"
          >
            {t('nav.home')}
          </button>
        </div>
      </div>
    </section>
  );
};

// --- Payment Fail Page ---
const PaymentFailPage = ({ setPage }: { setPage: (p: string) => void }) => {
  const { t } = useTranslation();

  useEffect(() => {
    // Clear pending payment on failure
    sessionStorage.removeItem('pendingPayment');
  }, []);

  return (
    <section className="max-w-4xl mx-auto px-6 pt-24 pb-20">
      <div className="soft-card p-12 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', duration: 0.5 }}
          className="w-24 h-24 rounded-full bg-red-400/20 flex items-center justify-center mx-auto mb-6"
        >
          <XCircle className="w-12 h-12 text-red-400" />
        </motion.div>
        
        <h2 className="text-3xl font-display font-bold text-white mb-4">
          {t('balance.paymentFailed')}
        </h2>
        <p className="text-gray-400 mb-8">
          {t('balance.paymentFailedDesc') || 'Your payment could not be processed. Please try again or contact support.'}
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => setPage('addbalance')}
            className="soft-button py-3 px-8"
          >
            {t('balance.tryAgain') || 'Try Again'}
          </button>
          <button
            onClick={() => setPage('support')}
            className="py-3 px-8 rounded-full border border-white/10 text-gray-400 hover:text-white hover:border-white/20 transition-colors"
          >
            {t('nav.support')}
          </button>
        </div>
      </div>
    </section>
  );
};

// --- Add Balance Page ---
const AddBalancePage = ({ settings }: { settings: db.Settings }) => {
  const { t } = useTranslation();
  const { user } = useAuth()!;
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [processing, setProcessing] = useState(false);
  const [paytrToken, setPaytrToken] = useState<string | null>(null);
  const [paytrMerchantOid, setPaytrMerchantOid] = useState<string | null>(null);

  const predefinedAmounts = [10, 25, 50, 100, 250, 500];

  const handlePayment = async () => {
    const amount = selectedAmount || parseFloat(customAmount);
    
    if (!amount || amount <= 0) {
      alert(t('balance.enterAmount'));
      return;
    }

    if (!settings.paymentProvider || settings.paymentProvider === 'none') {
      alert(t('balance.noPaymentConfigured'));
      return;
    }

    setProcessing(true);

    try {
      const API_URL = 'http://localhost:3001'; // Backend API URL
      
      // PayTR iFrame API - Token al
      const response = await fetch(`${API_URL}/api/payment/paytr/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amount,
          userId: user!.id,
          userEmail: user!.email,
          userName: user!.name || user!.id,
          userPhone: '5555555555', // Kullanıcıdan alınabilir
          userAddress: 'Türkiye', // Kullanıcıdan alınabilir
          merchantId: settings.paytrMerchantId,
          merchantKey: settings.paytrMerchantKey,
          merchantSalt: settings.paytrMerchantSalt
        })
      });

      const data = await response.json();
      
      console.log('PayTR Token Response:', data);
      
      if (data.success === 'true' && data.token) {
        // Token başarılı - iFrame'i göster
        setPaytrToken(data.token);
        setPaytrMerchantOid(data.merchant_oid);
        
        // Pending payment bilgisini sakla
        sessionStorage.setItem('pendingPayment', JSON.stringify({
          userId: user!.id,
          amount: amount,
          merchant_oid: data.merchant_oid,
          provider: 'paytr'
        }));
      } else {
        alert('Ödeme başlatılamadı: ' + (data.reason || 'Bilinmeyen hata'));
      }
    } catch (error: any) {
      console.error('Payment error:', error);
      alert(t('balance.paymentFailed') + ': ' + error.message);
    } finally {
      setProcessing(false);
    }
  };

  const handlePaymentSuccess = async (merchantOid: string) => {
    console.log('Payment successful:', merchantOid);
    
    // Pending payment bilgisini al
    const pendingPaymentStr = sessionStorage.getItem('pendingPayment');
    if (pendingPaymentStr) {
      const pendingPayment = JSON.parse(pendingPaymentStr);
      
      // Backend'den güncel veritabanını çek (bakiye backend'de eklendi)
      try {
        const response = await fetch('http://localhost:3001/api/database');
        const result = await response.json();
        
        if (result.success) {
          // localStorage'ı güncelle
          localStorage.setItem('localdb', JSON.stringify(result.data));
          
          alert(`Ödeme başarılı! ${pendingPayment.amount} TL bakiyenize eklendi.`);
          
          // Pending payment'ı temizle
          sessionStorage.removeItem('pendingPayment');
          
          // Modal'ı kapat
          setPaytrToken(null);
          setPaytrMerchantOid(null);
          
          // Sayfayı yenile
          window.location.reload();
        }
      } catch (error) {
        console.error('Error fetching updated database:', error);
        alert('Ödeme başarılı ancak bakiye güncellenirken hata oluştu. Lütfen sayfayı yenileyin.');
      }
    }
  };

  const handlePaymentError = (error: string) => {
    console.error('Payment error:', error);
    alert('Ödeme başarısız: ' + error);
    
    // Modal'ı kapat
    setPaytrToken(null);
    setPaytrMerchantOid(null);
    
    // Pending payment'ı temizle
    sessionStorage.removeItem('pendingPayment');
  };

  const handlePaymentClose = () => {
    if (confirm('Ödeme işlemini iptal etmek istediğinizden emin misiniz?')) {
      setPaytrToken(null);
      setPaytrMerchantOid(null);
      sessionStorage.removeItem('pendingPayment');
    }
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-6 pt-24 pb-20 text-center">
        <p className="text-gray-400">{t('products.loginRequired')}</p>
      </div>
    );
  }

  return (
    <section className="max-w-4xl mx-auto px-6 pt-24 pb-20">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-display font-bold text-white mb-4">{t('balance.title')}</h2>
        <p className="text-gray-400 text-lg mb-6">{t('balance.subtitle')}</p>
        <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-accent/10 border border-accent/20">
          <span className="text-sm text-gray-400">{t('balance.currentBalance')}:</span>
          <span className="text-2xl font-bold text-accent">${(user.balance || 0).toFixed(2)}</span>
        </div>
      </div>

      <div className="soft-card p-8 mb-8">
        <h3 className="text-xl font-bold text-white mb-6">{t('balance.selectAmount')}</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {predefinedAmounts.map((amount) => (
            <button
              key={amount}
              onClick={() => {
                setSelectedAmount(amount);
                setCustomAmount('');
              }}
              className={`p-6 rounded-2xl border-2 transition-all ${
                selectedAmount === amount
                  ? 'border-accent bg-accent/10 shadow-lg shadow-accent/20'
                  : 'border-white/10 hover:border-white/30 bg-white/5'
              }`}
            >
              <div className="text-3xl font-bold text-white mb-1">${amount}</div>
              <div className="text-xs text-gray-500">USD</div>
            </button>
          ))}
        </div>

        <div className="mb-8">
          <label className="block text-sm font-bold text-gray-400 mb-3">{t('balance.customAmount')}</label>
          <input
            type="number"
            min="1"
            step="0.01"
            value={customAmount}
            onChange={(e) => {
              setCustomAmount(e.target.value);
              setSelectedAmount(null);
            }}
            placeholder={t('balance.enterAmount')}
            className="soft-input w-full text-lg"
          />
        </div>

        {settings.paymentProvider && settings.paymentProvider !== 'none' && (
          <div className="mb-8">
            <h4 className="text-sm font-bold text-gray-400 mb-4">{t('balance.paymentMethod')}</h4>
            <div className="flex flex-col gap-3">
              {settings.paymentProvider === 'paytr' && (
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-accent/20 flex items-center justify-center">
                    <span className="text-accent font-bold">PT</span>
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-white">PayTR</div>
                    <div className="text-xs text-gray-500">Güvenli ödeme için PayTR</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <button
          onClick={handlePayment}
          disabled={processing || (!selectedAmount && !customAmount) || (settings.paymentProvider === 'none')}
          className="soft-button w-full py-4 text-lg disabled:opacity-50"
        >
          {processing ? t('balance.processing') : `${t('products.buy')} $${(selectedAmount || parseFloat(customAmount) || 0).toFixed(2)}`}
        </button>
      </div>

      <div className="soft-glass p-6 text-center text-sm text-gray-400">
        <p>💳 {t('balance.paymentMethod')}: {settings.paymentProvider === 'paytr' ? 'PayTR' : t('admin.none')}</p>
      </div>

      {/* PayTR iFrame Modal */}
      {paytrToken && (
        <PayTRPayment
          token={paytrToken}
          onClose={handlePaymentClose}
          onSuccess={handlePaymentSuccess}
          onError={handlePaymentError}
        />
      )}
    </section>
  );
};

// --- User Licenses ---
const UserLicenses = () => {
  const { t } = useTranslation();
  const { user } = useAuth()!;
  const [licenses, setLicenses] = useState<db.License[]>([]);

  useEffect(() => {
    if (!user) return;
    setLicenses(db.getLicenses(user.id));
    
    const interval = setInterval(() => {
      setLicenses(db.getLicenses(user.id));
    }, 1000);
    
    return () => clearInterval(interval);
  }, [user]);

  const getRemainingTime = (expiresAt: string) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diff = expiry.getTime() - now.getTime();
    if (diff <= 0) return 'Expired';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days > 3650) return 'Lifetime';
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    return `${days}d ${hours}h`;
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-6 pt-24 pb-20 text-center">
        <p className="text-gray-400">Please login to view your licenses.</p>
      </div>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-6 pt-24 pb-20">
      <div className="flex items-center gap-4 mb-10">
        <Key className="w-8 h-8 text-accent" />
        <h2 className="text-3xl font-display font-bold text-white">{t('admin.licenses')}</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {licenses.map(license => (
          <div key={license.id} className="soft-card p-6 flex flex-col gap-4 border border-white/5 hover:border-accent/30 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-accent uppercase tracking-widest">{license.productName}</span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${license.status === 'active' ? 'bg-green-400/10 text-green-400' : 'bg-red-400/10 text-red-400'}`}>
                {license.status.toUpperCase()}
              </span>
            </div>
            
            <div className="bg-black/20 p-4 rounded-2xl border border-white/5">
              <span className="text-xs text-gray-500 uppercase font-bold mb-1 block">License Key</span>
              <code className="text-white font-mono break-all">{license.key}</code>
            </div>

            <div className="flex items-center justify-between text-sm">
              <div className="flex flex-col">
                <span className="text-gray-500">Duration</span>
                <span className="text-white font-medium capitalize">{license.type}</span>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-gray-500">Remaining</span>
                <span className="text-accent font-bold">{getRemainingTime(license.expiresAt)}</span>
              </div>
            </div>
          </div>
        ))}
        
        {licenses.length === 0 && (
          <div className="col-span-full soft-glass p-20 text-center text-gray-500">
            You don't have any active licenses yet.
          </div>
        )}
      </div>
    </section>
  );
};

// --- Support Page ---
const SupportPage = () => {
  const { t } = useTranslation();
  const { user } = useAuth()!;
  const [tickets, setTickets] = useState<db.Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<db.Ticket | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = db.subscribeToTickets(user.id, (tix) => {
      setTickets(tix);
    });
    return unsubscribe;
  }, [user]);

  const createTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    const formData = new FormData(e.target as HTMLFormElement);
    const subject = formData.get('subject') as string;
    const message = formData.get('message') as string;
    
    const ticket = db.addTicket({
      userId: user.id,
      userName: user.displayName,
      subject,
      status: 'open'
    });
    
    db.addTicketMessage({
      ticketId: ticket.id,
      userId: user.id,
      userName: user.displayName,
      text: message
    });
    
    setShowCreate(false);
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-6 pt-24 pb-20 text-center">
        <p className="text-gray-400">Please login to access support.</p>
      </div>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-6 pt-24 pb-20">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h2 className="text-3xl font-display font-bold text-white mb-2">Support Center</h2>
          <p className="text-gray-400">Need help? Our team is here to assist you.</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="soft-button flex items-center gap-2">
          <Plus className="w-5 h-5" /> New Ticket
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="flex flex-col gap-4">
          {tickets.map(t => (
            <button 
              key={t.id}
              onClick={() => setSelectedTicket(t)}
              className={`soft-card p-6 text-left transition-all border ${selectedTicket?.id === t.id ? 'border-accent bg-accent/5' : 'border-white/5 hover:border-white/10'}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${t.status === 'open' ? 'bg-green-400/10 text-green-400' : t.status === 'answered' ? 'bg-blue-400/10 text-blue-400' : 'bg-gray-400/10 text-gray-400'}`}>
                  {t.status}
                </span>
                <span className="text-xs text-gray-500">
                  {new Date(t.createdAt).toLocaleDateString()}
                </span>
              </div>
              <h3 className="text-white font-bold mb-1">{t.subject}</h3>
              <p className="text-xs text-gray-500 truncate">Ticket ID: {t.id}</p>
            </button>
          ))}
          {tickets.length === 0 && (
            <div className="soft-glass p-10 text-center text-gray-500">
              No tickets found.
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          {selectedTicket ? (
            <TicketChat ticket={selectedTicket} />
          ) : (
            <div className="soft-card h-[600px] flex flex-col items-center justify-center text-gray-500 gap-4">
              <MessageSquare className="w-12 h-12 opacity-20" />
              <p>Select a ticket to view conversation</p>
            </div>
          )}
        </div>
      </div>

      {/* Create Ticket Modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={() => setShowCreate(false)}
          >
            <motion.div 
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="soft-card p-8 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-2xl font-display font-bold text-white mb-6">Create New Ticket</h3>
              <form onSubmit={createTicket} className="flex flex-col gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Subject</label>
                  <input name="subject" className="soft-input" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Message</label>
                  <textarea name="message" className="soft-input min-h-[150px]" required />
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowCreate(false)} className="flex-1 py-3 rounded-full border border-white/10 text-gray-400 hover:text-white hover:border-white/20 transition-colors">
                    Cancel
                  </button>
                  <button type="submit" className="flex-1 soft-button py-3">
                    Create Ticket
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

// --- Ticket Chat ---
const TicketChat = ({ ticket }: { ticket: db.Ticket }) => {
  const { user, isAdmin } = useAuth()!;
  const [messages, setMessages] = useState<db.TicketMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = db.subscribeToTicketMessages(ticket.id, (msgs) => {
      setMessages(msgs);
      setTimeout(() => scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight), 100);
    });
    return unsubscribe;
  }, [ticket.id]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;
    
    db.addTicketMessage({
      ticketId: ticket.id,
      userId: user.id,
      userName: user.displayName,
      text: newMessage
    });
    
    if (isAdmin) {
      db.updateTicket(ticket.id, { status: 'answered' });
    }
    
    setNewMessage('');
  };

  return (
    <div className="soft-card h-[600px] flex flex-col overflow-hidden">
      <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
        <div>
          <h3 className="text-white font-bold">{ticket.subject}</h3>
          <p className="text-xs text-gray-500">Status: {ticket.status}</p>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
        {messages.map((m, i) => {
          const isMe = m.userId === user?.id;
          return (
            <div key={i} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${isMe ? 'bg-accent text-white rounded-tr-none' : 'bg-white/5 text-gray-300 rounded-tl-none'}`}>
                {m.text}
              </div>
              <span className="text-[10px] text-gray-500 mt-1 px-1">
                {m.userName} • {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          );
        })}
      </div>

      <form onSubmit={sendMessage} className="p-6 bg-white/5 border-t border-white/5 flex gap-4">
        <input 
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type your message..."
          className="soft-input flex-1"
        />
        <button type="submit" className="soft-button px-6">
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
};

// --- Footer ---
const Footer = ({ settings }: { settings: db.Settings }) => {
  const siteNameParts = (settings.siteName || 'BANGER.RIP').split('.');
  return (
    <footer className="bg-card border-t border-white/5 py-12 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex flex-col gap-2 items-center md:items-start">
          <div className="text-2xl font-display font-bold tracking-tighter text-white">
            {siteNameParts[0]}<span className="text-accent">.{siteNameParts[1] || ''}</span>
          </div>
          <p className="text-sm text-gray-500">© 2026 {settings.siteName || 'Banger.rip'}. All rights reserved.</p>
        </div>
        
        <div className="flex gap-8 text-sm font-medium text-gray-400">
          <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-white transition-colors">Discord</a>
        </div>
      </div>
    </footer>
  );
};

// --- ADMIN PANEL ---
const AdminPanel = ({ settings }: { settings: db.Settings }) => {
  const [activeTab, setActiveTab] = useState('products');
  const { t } = useTranslation();

  const menuItems = [
    { id: 'settings', icon: SettingsIcon, label: t('admin.settings') },
    { id: 'products', icon: Plus, label: t('admin.products') },
    { id: 'giveaways', icon: Gift, label: t('nav.giveaways') },
    { id: 'cases', icon: Box, label: t('nav.cases') },
    { id: 'reviews', icon: Star, label: t('admin.reviews') },
    { id: 'support', icon: MessageSquare, label: t('admin.support') },
    { id: 'users', icon: UserIcon, label: t('admin.users') },
    { id: 'licenses', icon: Key, label: t('admin.licenses') },
    { id: 'api', icon: Shield, label: 'API Keys' },
  ];

  return (
    <div className="pt-20 flex min-h-screen">
      <aside className="w-72 bg-card border-r border-white/5 p-6 flex flex-col gap-2">
        <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4 px-4">{t('admin.dashboard')}</h2>
        {menuItems.map(item => (
          <button 
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${activeTab === item.id ? 'bg-accent text-white shadow-lg shadow-accent/20' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </aside>
      <main className="flex-1 p-10 bg-bg/50">
        {activeTab === 'settings' && <AdminSettings settings={settings} />}
        {activeTab === 'products' && <AdminProducts />}
        {activeTab === 'giveaways' && <AdminGiveaways />}
        {activeTab === 'cases' && <AdminCases />}
        {activeTab === 'reviews' && <AdminReviews />}
        {activeTab === 'support' && <AdminSupport />}
        {activeTab === 'users' && <AdminUsers />}
        {activeTab === 'licenses' && <AdminLicenses settings={settings} />}
        {activeTab === 'api' && <AdminApiKeys settings={settings} />}
      </main>
    </div>
  );
};

// --- Admin Settings ---
const AdminSettings = ({ settings }: { settings: db.Settings }) => {
  const { t } = useTranslation();
  const [activeSettingsTab, setActiveSettingsTab] = useState('general');
  
  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    
    const updates: Partial<db.Settings> = {};
    
    // General settings
    if (formData.has('siteName')) updates.siteName = formData.get('siteName') as string;
    if (formData.has('licenseMask')) updates.licenseMask = formData.get('licenseMask') as string;
    if (formData.has('logoUrl')) updates.logoUrl = formData.get('logoUrl') as string;
    if (formData.has('discordUrl')) updates.discordUrl = formData.get('discordUrl') as string;
    
    // SEO settings
    if (formData.has('metaTitle')) updates.metaTitle = formData.get('metaTitle') as string;
    if (formData.has('metaDescription')) updates.metaDescription = formData.get('metaDescription') as string;
    if (formData.has('metaKeywords')) updates.metaKeywords = formData.get('metaKeywords') as string;
    
    // Hero settings
    if (formData.has('heroTitleEn')) updates.heroTitleEn = formData.get('heroTitleEn') as string;
    if (formData.has('heroTitleTr')) updates.heroTitleTr = formData.get('heroTitleTr') as string;
    if (formData.has('heroSubtitleEn')) updates.heroSubtitleEn = formData.get('heroSubtitleEn') as string;
    if (formData.has('heroSubtitleTr')) updates.heroSubtitleTr = formData.get('heroSubtitleTr') as string;
    
    // Theme settings
    if (formData.has('accentColor')) {
      updates.accentColor = formData.get('accentColor') as string;
      document.documentElement.style.setProperty('--color-accent', updates.accentColor);
    }
    if (formData.has('primaryColor')) updates.primaryColor = formData.get('primaryColor') as string;
    if (formData.has('secondaryColor')) updates.secondaryColor = formData.get('secondaryColor') as string;
    if (formData.has('backgroundColor')) updates.backgroundColor = formData.get('backgroundColor') as string;
    if (formData.has('cardColor')) updates.cardColor = formData.get('cardColor') as string;
    
    // Payment settings
    if (formData.has('paymentProvider')) updates.paymentProvider = formData.get('paymentProvider') as any;
    if (formData.has('paytrMerchantId')) updates.paytrMerchantId = formData.get('paytrMerchantId') as string;
    if (formData.has('paytrMerchantKey')) updates.paytrMerchantKey = formData.get('paytrMerchantKey') as string;
    if (formData.has('paytrMerchantSalt')) updates.paytrMerchantSalt = formData.get('paytrMerchantSalt') as string;
    
    // API settings
    if (formData.has('apiSecretKey')) updates.apiSecretKey = formData.get('apiSecretKey') as string;
    if (formData.has('apiMethod')) updates.apiMethod = formData.get('apiMethod') as any;
    
    db.updateSettings(updates);
    alert('Settings saved!');
  };

  return (
    <div className="max-w-4xl flex flex-col gap-8">
      <h2 className="text-2xl font-display font-bold text-white">Site Configuration</h2>
      
      {/* Settings Tabs */}
      <div className="flex gap-4 border-b border-white/5">
        {['general', 'seo', 'hero', 'theme', 'payment'].map(tab => (
          <button 
            key={tab}
            onClick={() => setActiveSettingsTab(tab)}
            className={`pb-4 px-2 text-sm font-bold uppercase tracking-widest transition-colors relative ${activeSettingsTab === tab ? 'text-accent' : 'text-gray-500 hover:text-white'}`}
          >
            {tab}
            {activeSettingsTab === tab && <motion.div layoutId="settings-tab" className="absolute bottom-0 left-0 w-full h-0.5 bg-accent" />}
          </button>
        ))}
      </div>
      
      <form onSubmit={saveSettings} className="soft-card p-8 flex flex-col gap-6">
        {/* General Settings */}
        {activeSettingsTab === 'general' && (
          <>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Site Name</label>
              <input name="siteName" defaultValue={settings.siteName} className="soft-input" />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">License Mask (use X for random chars)</label>
              <input name="licenseMask" defaultValue={settings.licenseMask || 'BANGER-XXXX-XXXX-RIP'} className="soft-input" />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Logo URL</label>
              <input name="logoUrl" defaultValue={settings.logoUrl} className="soft-input" placeholder="https://example.com/logo.png" />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Discord URL</label>
              <input name="discordUrl" defaultValue={settings.discordUrl} className="soft-input" placeholder="https://discord.gg/..." />
            </div>
          </>
        )}
        
        {/* SEO Settings */}
        {activeSettingsTab === 'seo' && (
          <>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Meta Title</label>
              <input name="metaTitle" defaultValue={settings.metaTitle} className="soft-input" placeholder="Your Site Title" />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Meta Description</label>
              <textarea name="metaDescription" defaultValue={settings.metaDescription} className="soft-input min-h-[100px]" placeholder="Your site description for search engines" />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Meta Keywords (comma separated)</label>
              <input name="metaKeywords" defaultValue={settings.metaKeywords} className="soft-input" placeholder="gaming, software, premium" />
            </div>
          </>
        )}
        
        {/* Hero Settings */}
        {activeSettingsTab === 'hero' && (
          <>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Hero Title (English)</label>
              <input name="heroTitleEn" defaultValue={settings.heroTitleEn} className="soft-input" placeholder="Dominate the Game with Banger.rip" />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Hero Title (Turkish)</label>
              <input name="heroTitleTr" defaultValue={settings.heroTitleTr} className="soft-input" placeholder="Banger.rip ile Oyuna Hükmet" />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Hero Subtitle (English)</label>
              <textarea name="heroSubtitleEn" defaultValue={settings.heroSubtitleEn} className="soft-input min-h-[80px]" placeholder="Premium gaming software with unmatched security and performance." />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Hero Subtitle (Turkish)</label>
              <textarea name="heroSubtitleTr" defaultValue={settings.heroSubtitleTr} className="soft-input min-h-[80px]" placeholder="Eşsiz güvenlik ve performansla üst düzey oyun yazılımları." />
            </div>
          </>
        )}
        
        {/* Theme Settings */}
        {activeSettingsTab === 'theme' && (
          <>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Accent Color</label>
              <div className="flex gap-4">
                <input name="accentColor" type="color" defaultValue={settings.accentColor || '#818cf8'} className="w-12 h-12 rounded-xl bg-transparent border-none cursor-pointer" />
                <input value={settings.accentColor} readOnly className="soft-input flex-1" />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Primary Color</label>
              <div className="flex gap-4">
                <input name="primaryColor" type="color" defaultValue={settings.primaryColor || '#818cf8'} className="w-12 h-12 rounded-xl bg-transparent border-none cursor-pointer" />
                <input value={settings.primaryColor} readOnly className="soft-input flex-1" />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Secondary Color</label>
              <div className="flex gap-4">
                <input name="secondaryColor" type="color" defaultValue={settings.secondaryColor || '#6366f1'} className="w-12 h-12 rounded-xl bg-transparent border-none cursor-pointer" />
                <input value={settings.secondaryColor} readOnly className="soft-input flex-1" />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Background Color</label>
              <div className="flex gap-4">
                <input name="backgroundColor" type="color" defaultValue={settings.backgroundColor || '#0c0d0f'} className="w-12 h-12 rounded-xl bg-transparent border-none cursor-pointer" />
                <input value={settings.backgroundColor} readOnly className="soft-input flex-1" />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Card Color</label>
              <div className="flex gap-4">
                <input name="cardColor" type="color" defaultValue={settings.cardColor || '#14161a'} className="w-12 h-12 rounded-xl bg-transparent border-none cursor-pointer" />
                <input value={settings.cardColor} readOnly className="soft-input flex-1" />
              </div>
            </div>
          </>
        )}
        
        {/* Payment Settings */}
        {activeSettingsTab === 'payment' && (
          <>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">{t('admin.paymentProvider')}</label>
              <select name="paymentProvider" defaultValue={settings.paymentProvider || 'none'} className="soft-input bg-card">
                <option value="none">{t('admin.none')}</option>
                <option value="paytr">{t('admin.paytr')}</option>
              </select>
            </div>
            
            <div className="border-t border-white/10 pt-6">
              <h4 className="text-sm font-bold text-gray-400 mb-4">{t('admin.paytrSettings')}</h4>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-gray-500">{t('admin.merchantId')}</label>
                  <input name="paytrMerchantId" defaultValue={settings.paytrMerchantId} className="soft-input" placeholder="123456" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-gray-500">{t('admin.merchantKey')}</label>
                  <input name="paytrMerchantKey" type="password" defaultValue={settings.paytrMerchantKey} className="soft-input" placeholder="xxxxxxxxxxxxxxxx" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-gray-500">{t('admin.merchantSalt')}</label>
                  <input name="paytrMerchantSalt" type="password" defaultValue={settings.paytrMerchantSalt} className="soft-input" placeholder="xxxxxxxxxxxxxxxx" />
                </div>
              </div>
            </div>
          </>
        )}
        
        <button type="submit" className="soft-button">Save Settings</button>
      </form>
    </div>
  );
};

// --- Admin Products ---
const AdminProducts = () => {
  const { t } = useTranslation();
  const [products, setProducts] = useState<db.Product[]>([]);
  const [editing, setEditing] = useState<db.Product | null>(null);
  const [imageUrls, setImageUrls] = useState<string[]>([]);

  useEffect(() => {
    setProducts(db.getProducts());
    const interval = setInterval(() => {
      setProducts(db.getProducts());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (editing) {
      setImageUrls(editing.images || []);
    } else {
      setImageUrls([]);
    }
  }, [editing]);

  const addImageUrl = () => {
    setImageUrls([...imageUrls, '']);
  };

  const updateImageUrl = (index: number, value: string) => {
    const newUrls = [...imageUrls];
    newUrls[index] = value;
    setImageUrls(newUrls);
  };

  const removeImageUrl = (index: number) => {
    const newUrls = imageUrls.filter((_, i) => i !== index);
    setImageUrls(newUrls);
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const data = {
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      shortDescription: formData.get('shortDescription') as string,
      status: formData.get('status') as 'safe' | 'updating' | 'risky' | 'detected',
      videoUrl: formData.get('videoUrl') as string,
      prices: {
        daily: Number(formData.get('daily')),
        weekly: Number(formData.get('weekly')),
        monthly: Number(formData.get('monthly')),
        yearly: Number(formData.get('yearly')),
        lifetime: Number(formData.get('lifetime')),
      },
      freeOptions: {
        daily: formData.get('free_daily') === 'on',
        weekly: formData.get('free_weekly') === 'on',
        monthly: formData.get('free_monthly') === 'on',
        yearly: formData.get('free_yearly') === 'on',
        lifetime: formData.get('free_lifetime') === 'on',
      },
      features: (formData.get('features') as string).split('\n').filter(f => f.trim()),
      images: imageUrls.filter(url => url.trim()),
    };

    if (editing?.id) {
      db.updateProduct(editing.id, data);
    } else {
      db.addProduct(data);
    }
    setEditing(null);
    setImageUrls([]);
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-display font-bold text-white">Products</h2>
        <button onClick={() => setEditing({} as db.Product)} className="soft-button flex items-center gap-2">
          <Plus className="w-5 h-5" /> {t('admin.addProduct')}
        </button>
      </div>

      {editing && (
        <div className="soft-card p-8">
          <form onSubmit={saveProduct} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Name</label>
              <input name="name" defaultValue={editing.name} className="soft-input" required />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Status</label>
              <select name="status" defaultValue={editing.status || 'safe'} className="soft-input bg-card">
                <option value="safe">Safe</option>
                <option value="updating">Updating</option>
                <option value="risky">Risky</option>
                <option value="detected">Detected</option>
              </select>
            </div>
            <div className="md:col-span-2 flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Short Description</label>
              <input name="shortDescription" defaultValue={editing.shortDescription} className="soft-input" />
            </div>
            <div className="md:col-span-2 flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Full Description</label>
              <textarea name="description" defaultValue={editing.description} className="soft-input min-h-[100px]" />
            </div>
            <div className="grid grid-cols-5 gap-4 md:col-span-2">
              {['daily', 'weekly', 'monthly', 'yearly', 'lifetime'].map(p => (
                <div key={p} className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-gray-500 uppercase">{p}</label>
                  <input name={p} type="number" step="0.01" defaultValue={editing.prices?.[p as keyof typeof editing.prices] || 0} className="soft-input px-3" />
                  <label className="flex items-center gap-2 text-[10px] text-gray-500 cursor-pointer">
                    <input type="checkbox" name={`free_${p}`} defaultChecked={editing.freeOptions?.[p as keyof typeof editing.freeOptions]} />
                    Free
                  </label>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Features (one per line)</label>
              <textarea name="features" defaultValue={editing.features?.join('\n')} className="soft-input min-h-[100px]" />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-500">Images</label>
              <div className="flex flex-col gap-3">
                {imageUrls.map((url, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="url"
                      value={url}
                      onChange={(e) => updateImageUrl(index, e.target.value)}
                      placeholder="https://example.com/image.jpg"
                      className="soft-input flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => removeImageUrl(index)}
                      className="p-2 hover:bg-red-400/10 rounded-full text-red-400 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addImageUrl}
                  className="soft-glass px-4 py-2 text-accent hover:text-white transition-colors flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" /> {t('admin.addImage')}
                </button>
              </div>
            </div>
            <div className="flex flex-col gap-2 md:col-span-2">
              <label className="text-sm font-bold text-gray-500">YouTube Video URL</label>
              <input name="videoUrl" defaultValue={editing.videoUrl} className="soft-input" />
            </div>
            <div className="md:col-span-2 flex gap-4">
              <button type="submit" className="soft-button flex-1">{t('admin.saveProduct')}</button>
              <button type="button" onClick={() => { setEditing(null); setImageUrls([]); }} className="soft-glass px-8 text-white">{t('admin.cancel')}</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {products.map(p => (
          <div key={p.id} className="soft-glass p-6 flex items-center justify-between">
            <div className="flex items-center gap-6">
              <img src={p.images?.[0] || 'https://picsum.photos/seed/game/100/100'} alt="" className="w-16 h-16 rounded-2xl object-cover border border-white/10" referrerPolicy="no-referrer" />
              <div>
                <h4 className="text-lg font-bold text-white">{p.name}</h4>
                <div className="flex items-center gap-2 mt-1">
                  <StatusBadge status={p.status} />
                  <span className="text-xs text-gray-500">Created {new Date(p.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={() => setEditing(p)} className="p-2 hover:bg-white/5 rounded-full text-gray-400 hover:text-white transition-colors">
                <SettingsIcon className="w-5 h-5" />
              </button>
              <button onClick={() => db.deleteProduct(p.id)} className="p-2 hover:bg-red-400/10 rounded-full text-gray-400 hover:text-red-400 transition-colors">
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Admin Users ---
const AdminUsers = () => {
  const { t } = useTranslation();
  const [users, setUsers] = useState<db.User[]>([]);
  const [editingUser, setEditingUser] = useState<db.User | null>(null);
  const { user: currentUser } = useAuth()!;
  
  useEffect(() => {
    setUsers(db.getUsers());
    const interval = setInterval(() => {
      setUsers(db.getUsers());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleAdmin = async (u: db.User) => {
    db.updateUser(u.id, { role: u.role === 'admin' ? 'user' : 'admin' });
  };

  const toggleBan = async (u: db.User) => {
    db.updateUser(u.id, { isBanned: !u.isBanned });
  };

  const deleteUserAccount = async (u: db.User) => {
    if (u.id === currentUser?.id) {
      alert(t('admin.cannotDeleteSelf'));
      return;
    }
    
    if (confirm(`${t('admin.deleteConfirm')} "${u.email}"? ${t('admin.deleteWarning')}`)) {
      db.deleteUser(u.id);
    }
  };

  const saveUserEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    
    const formData = new FormData(e.target as HTMLFormElement);
    const newPassword = formData.get('password') as string;
    const newBalance = parseFloat(formData.get('balance') as string);
    
    const updates: Partial<db.User> = {
      username: formData.get('username') as string,
      email: formData.get('email') as string,
      displayName: formData.get('displayName') as string,
      balance: newBalance,
    };
    
    // Only update password if a new one is provided
    if (newPassword && newPassword.trim()) {
      updates.password = newPassword;
    }
    
    db.updateUser(editingUser.id, updates);
    setEditingUser(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-2xl font-display font-bold text-white">User Registry</h2>
      
      {/* Edit User Modal */}
      <AnimatePresence>
        {editingUser && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={() => setEditingUser(null)}
          >
            <motion.div 
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="soft-card p-8 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-2xl font-display font-bold text-white mb-6">{t('admin.editUser')}</h3>
              <form onSubmit={saveUserEdit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">{t('auth.username')}</label>
                  <input name="username" defaultValue={editingUser.username} className="soft-input" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">{t('auth.email')}</label>
                  <input name="email" type="email" defaultValue={editingUser.email} className="soft-input" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.displayName')}</label>
                  <input name="displayName" defaultValue={editingUser.displayName} className="soft-input" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.userBalance')}</label>
                  <input 
                    name="balance" 
                    type="number" 
                    step="0.01"
                    defaultValue={editingUser.balance || 0} 
                    className="soft-input" 
                    required 
                  />
                  <p className="text-xs text-gray-500 mt-1">{t('admin.currentBalance')}: ${(editingUser.balance || 0).toFixed(2)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.newPassword')}</label>
                  <div className="relative">
                    <input 
                      name="password" 
                      type="password" 
                      className="soft-input" 
                      placeholder="Enter new password or leave empty"
                      autoComplete="new-password"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{t('admin.passwordHint')}</p>
                </div>
                <div className="flex gap-3 mt-4">
                  <button type="button" onClick={() => setEditingUser(null)} className="flex-1 py-3 rounded-full border border-white/10 text-gray-400 hover:text-white hover:border-white/20 transition-colors">
                    {t('admin.cancel')}
                  </button>
                  <button type="submit" className="flex-1 soft-button py-3">
                    {t('admin.saveChanges')}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <div className="soft-card overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-white/5 text-gray-500 text-xs font-bold uppercase tracking-widest">
            <tr>
              <th className="px-6 py-4">User</th>
              <th className="px-6 py-4">Balance</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-white/5 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-medium text-white">{u.email}</div>
                  <div className="text-xs text-gray-500">@{u.username} • ID: {u.id}</div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-accent font-bold">${(u.balance || 0).toFixed(2)}</span>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest ${u.role === 'admin' ? 'bg-accent/20 text-accent' : 'bg-gray-400/10 text-gray-400'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {u.isBanned ? (
                    <span className="text-red-400 flex items-center gap-1 text-xs font-bold uppercase"><Ban className="w-3 h-3" /> Banned</span>
                  ) : (
                    <span className="text-green-400 flex items-center gap-1 text-xs font-bold uppercase"><Check className="w-3 h-3" /> Active</span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      onClick={() => setEditingUser(u)}
                      className="p-2 hover:bg-white/5 rounded-full text-gray-400 hover:text-white transition-colors" 
                      title="Edit User"
                    >
                      <SettingsIcon className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => toggleAdmin(u)} 
                      className="p-2 hover:bg-white/5 rounded-full text-gray-400 hover:text-accent transition-colors" 
                      title="Toggle Admin"
                    >
                      <ShieldCheck className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => toggleBan(u)} 
                      className="p-2 hover:bg-white/5 rounded-full text-gray-400 hover:text-red-400 transition-colors" 
                      title="Toggle Ban"
                    >
                      <Ban className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => deleteUserAccount(u)}
                      disabled={u.id === currentUser?.id}
                      className={`p-2 hover:bg-white/5 rounded-full transition-colors ${u.id === currentUser?.id ? 'text-gray-600 cursor-not-allowed' : 'text-gray-400 hover:text-red-400'}`}
                      title={u.id === currentUser?.id ? 'Cannot delete yourself' : 'Delete User'}
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- Admin Reviews ---
const AdminReviews = () => {
  const [reviews, setReviews] = useState<db.Review[]>([]);
  
  useEffect(() => {
    setReviews(db.getReviews());
    const interval = setInterval(() => {
      setReviews(db.getReviews());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const setStatus = async (id: string, status: 'approved' | 'rejected' | 'pending') => {
    db.updateReview(id, { status });
  };

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-2xl font-display font-bold text-white">Review Moderation</h2>
      <div className="grid grid-cols-1 gap-4">
        {reviews.map(r => (
          <div key={r.id} className="soft-glass p-6 flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-bold text-white">{r.userName}</span>
                <span className="text-xs text-gray-500">on Product ID: {r.productId}</span>
                <div className="flex gap-0.5 ml-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-3 h-3 ${i < r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`} />
                  ))}
                </div>
              </div>
              <p className="text-gray-400 text-sm">{r.comment}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md mr-4 ${r.status === 'approved' ? 'bg-green-400/10 text-green-400' : r.status === 'rejected' ? 'bg-red-400/10 text-red-400' : 'bg-yellow-400/10 text-yellow-400'}`}>
                {r.status}
              </span>
              <button onClick={() => setStatus(r.id, 'approved')} className="p-2 hover:bg-green-400/10 rounded-full text-green-400 transition-colors"><Check className="w-5 h-5" /></button>
              <button onClick={() => setStatus(r.id, 'rejected')} className="p-2 hover:bg-red-400/10 rounded-full text-red-400 transition-colors"><X className="w-5 h-5" /></button>
              <button onClick={() => db.deleteReview(r.id)} className="p-2 hover:bg-white/5 rounded-full text-gray-400 transition-colors"><Trash2 className="w-5 h-5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Admin Support ---
const AdminSupport = () => {
  const [tickets, setTickets] = useState<db.Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<db.Ticket | null>(null);

  useEffect(() => {
    setTickets(db.getTickets());
    const interval = setInterval(() => {
      setTickets(db.getTickets());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col gap-8">
      <h2 className="text-2xl font-display font-bold text-white">Support Management</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="flex flex-col gap-4">
          {tickets.map(t => (
            <button 
              key={t.id}
              onClick={() => setSelectedTicket(t)}
              className={`soft-card p-6 text-left border ${selectedTicket?.id === t.id ? 'border-accent bg-accent/5' : 'border-white/5'}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${t.status === 'open' ? 'bg-green-400/10 text-green-400' : t.status === 'answered' ? 'bg-blue-400/10 text-blue-400' : 'bg-gray-400/10 text-gray-400'}`}>
                  {t.status}
                </span>
              </div>
              <h4 className="text-white font-bold">{t.subject}</h4>
              <p className="text-xs text-gray-500">{t.userName}</p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-2">
          {selectedTicket ? (
            <TicketChat ticket={selectedTicket} />
          ) : (
            <div className="soft-card h-[600px] flex items-center justify-center text-gray-500">
              Select a ticket to reply
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Admin Licenses ---
const AdminLicenses = ({ settings }: { settings: db.Settings }) => {
  const [licenses, setLicenses] = useState<db.License[]>([]);
  const [products, setProducts] = useState<db.Product[]>([]);
  const [users, setUsers] = useState<db.User[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);

  useEffect(() => {
    setLicenses(db.getLicenses());
    setProducts(db.getProducts());
    setUsers(db.getUsers());
    
    const interval = setInterval(() => {
      setLicenses(db.getLicenses());
      setProducts(db.getProducts());
      setUsers(db.getUsers());
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);

  const generateKey = (mask: string) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    return mask.replace(/X/g, () => chars.charAt(Math.floor(Math.random() * chars.length)));
  };

  const addLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const productId = formData.get('productId') as string;
    const userId = formData.get('userId') as string;
    const userObj = users.find(u => u.id === userId);
    const productObj = products.find(p => p.id === productId);
    const key = formData.get('key') as string;
    const duration = formData.get('duration') as 'daily' | 'weekly' | 'monthly' | 'yearly' | 'lifetime';

    const durationMap = {
      daily: 1,
      weekly: 7,
      monthly: 30,
      yearly: 365,
      lifetime: 9999
    };
    
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + durationMap[duration]);

    db.addLicense({
      productId,
      userId,
      userEmail: userObj?.email || 'Unknown',
      productName: productObj?.name || 'Unknown',
      key,
      type: duration,
      expiresAt: expiresAt.toISOString(),
      status: 'active'
    });
    
    setShowAdd(false);
  };

  const usersWithLicenses = users.filter(u => licenses.some(l => l.userId === u.id));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-display font-bold text-white">License Management</h2>
        <button onClick={() => setShowAdd(true)} className="soft-button flex items-center gap-2">
          <Plus className="w-5 h-5" /> Add License
        </button>
      </div>

      {showAdd && (
        <form onSubmit={addLicense} className="soft-card p-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-gray-500">User</label>
            <select name="userId" className="soft-input bg-card">
              {users.map(u => <option key={u.id} value={u.id}>{u.email}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-gray-500">Product</label>
            <select name="productId" className="soft-input bg-card">
              {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-gray-500">License Key</label>
            <div className="flex gap-2">
              <input name="key" id="licenseKeyInput" placeholder="License Key" className="soft-input flex-1" required />
              <button 
                type="button" 
                onClick={() => {
                  const input = document.getElementById('licenseKeyInput') as HTMLInputElement;
                  if (input) input.value = generateKey(settings.licenseMask || 'BANGER-XXXX-XXXX-RIP');
                }}
                className="soft-glass px-4 text-accent hover:text-white transition-colors"
              >
                Generate
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-gray-500">Duration</label>
            <select name="duration" className="soft-input bg-card">
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
              <option value="lifetime">Lifetime</option>
            </select>
          </div>
          <div className="md:col-span-2 flex gap-4">
            <button type="submit" className="soft-button flex-1">Assign License</button>
            <button type="button" onClick={() => setShowAdd(false)} className="soft-glass px-8 text-white">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="flex flex-col gap-4">
          <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest">Active Users</h3>
          {usersWithLicenses.map(u => (
            <button 
              key={u.id}
              onClick={() => setSelectedUser(u.id)}
              className={`soft-card p-4 text-left border ${selectedUser === u.id ? 'border-accent bg-accent/5' : 'border-white/5'}`}
            >
              <div className="font-bold text-white">{u.email}</div>
              <div className="text-xs text-gray-500">
                {licenses.filter(l => l.userId === u.id).length} Licenses
              </div>
            </button>
          ))}
        </div>

        <div className="md:col-span-2 flex flex-col gap-4">
          <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest">User Licenses</h3>
          {selectedUser ? (
            <div className="flex flex-col gap-4">
              {licenses.filter(l => l.userId === selectedUser).map(l => (
                <div key={l.id} className="soft-glass p-6 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-accent font-mono mb-1">{l.key}</div>
                    <div className="font-bold text-white">{products.find(p => p.id === l.productId)?.name}</div>
                    <div className="text-[10px] text-gray-500 uppercase font-bold">{l.type}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => db.deleteLicense(l.id)} className="p-2 hover:bg-red-400/10 rounded-full text-red-400">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="soft-card h-40 flex items-center justify-center text-gray-500">
              Select a user to view their licenses
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Main App Component ---
export default function App() {
  const [page, setPage] = useState('home');
  const [selectedProduct, setSelectedProduct] = useState<db.Product | null>(null);
  const [user, setUser] = useState<db.User | null>(null);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<db.Settings>({
    siteName: 'BANGER.RIP',
    accentColor: '#818cf8',
    licenseMask: 'BANGER-XXXX-XXXX-RIP',
    heroTitleEn: 'Dominate the Game with Banger.rip',
    heroTitleTr: 'Banger.rip ile Oyuna Hükmet',
    heroSubtitleEn: 'Premium gaming software with unmatched security and performance.',
    heroSubtitleTr: 'Eşsiz güvenlik ve performansla üst düzey oyun yazılımları.'
  });
  const { t } = useTranslation();

  // Handle URL routing for payment callbacks
  useEffect(() => {
    const path = window.location.pathname;
    if (path === '/payment/success') {
      setPage('payment-success');
      // Clean URL
      window.history.replaceState({}, '', '/');
    } else if (path === '/payment/fail') {
      setPage('payment-fail');
      // Clean URL
      window.history.replaceState({}, '', '/');
    }
  }, []);

  useEffect(() => {
    const unsubscribe = db.onAuthStateChanged((u) => {
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Poll for user data changes (for real-time balance updates from admin)
  useEffect(() => {
    const pollUserData = () => {
      db.refreshCurrentUser();
    };

    // Check every 2 seconds for user data changes
    const interval = setInterval(pollUserData, 2000);

    // Also listen for storage events (changes from other tabs/windows)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'localdb') {
        db.refreshCurrentUser();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Auto-draw giveaway winners
  useEffect(() => {
    const checkGiveaways = () => {
      const giveaways = db.getGiveaways();
      if (!giveaways || !Array.isArray(giveaways)) return;
      
      const now = new Date();
      
      giveaways.forEach(giveaway => {
        if (giveaway.isActive && !giveaway.isCompleted && new Date(giveaway.endDate) < now) {
          db.drawGiveawayWinner(giveaway.id);
        }
      });
    };

    // Check every minute
    const interval = setInterval(checkGiveaways, 60000);
    checkGiveaways(); // Check immediately

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const unsubscribe = db.subscribeToSettings((s) => {
      setSettings(s);
      
      // Update document title
      if (s.metaTitle) {
        document.title = s.metaTitle;
      }
      
      // Update meta description
      if (s.metaDescription) {
        let metaDesc = document.querySelector('meta[name="description"]');
        if (!metaDesc) {
          metaDesc = document.createElement('meta');
          metaDesc.setAttribute('name', 'description');
          document.head.appendChild(metaDesc);
        }
        metaDesc.setAttribute('content', s.metaDescription);
      }
      
      // Update meta keywords
      if (s.metaKeywords) {
        let metaKeys = document.querySelector('meta[name="keywords"]');
        if (!metaKeys) {
          metaKeys = document.createElement('meta');
          metaKeys.setAttribute('name', 'keywords');
          document.head.appendChild(metaKeys);
        }
        metaKeys.setAttribute('content', s.metaKeywords);
      }
      
      // Update accent color
      if (s.accentColor) {
        document.documentElement.style.setProperty('--color-accent', s.accentColor);
      }
    });
    return unsubscribe;
  }, []);

  const isAdmin = user?.role === 'admin';

  const renderPage = () => {
    switch (page) {
      case 'home':
        return (
          <>
            <Hero settings={settings} />
            <section className="max-w-7xl mx-auto px-6 py-20">
              <h2 className="text-3xl font-display font-bold text-white mb-10">{t('products.featured')}</h2>
              <ProductGrid onProductClick={(p) => { setSelectedProduct(p); setPage('detail'); }} />
            </section>
          </>
        );
      case 'products':
        return (
          <section className="max-w-7xl mx-auto px-6 pt-24 pb-20">
            <h2 className="text-3xl font-display font-bold text-white mb-10">{t('nav.products')}</h2>
            <ProductGrid onProductClick={(p) => { setSelectedProduct(p); setPage('detail'); }} />
          </section>
        );
      case 'giveaways':
        return <GiveawaysPage user={user} />;
      case 'cases':
        return <CasesPage user={user} />;
      case 'detail':
        return selectedProduct ? <ProductDetail product={selectedProduct} settings={settings} /> : null;
      case 'licenses':
        return <UserLicenses />;
      case 'addbalance':
        return <AddBalancePage settings={settings} />;
      case 'payment-success':
        return <PaymentSuccessPage setPage={setPage} />;
      case 'payment-fail':
        return <PaymentFailPage setPage={setPage} />;
      case 'admin':
        return isAdmin ? <AdminPanel settings={settings} /> : <div className="pt-40 text-center text-gray-400">Access Denied</div>;
      case 'support':
        return <SupportPage />;
      default:
        return <Hero settings={settings} />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0c0d0f] flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin }}>
      <ErrorBoundary>
        <div className="min-h-screen relative">
          <Navbar setPage={setPage} settings={settings} />
          <main>
            {renderPage()}
          </main>
          <Footer settings={settings} />
        </div>
      </ErrorBoundary>
    </AuthContext.Provider>
  );
}
