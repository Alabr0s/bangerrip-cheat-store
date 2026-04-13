import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Box, Sparkles, X, Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import * as db from '../lib/localdb';

interface CasesPageProps {
  user: db.User | null;
}

const RARITY_COLORS = {
  common: 'from-gray-400 to-gray-600',
  rare: 'from-blue-400 to-blue-600',
  epic: 'from-purple-400 to-purple-600',
  legendary: 'from-yellow-400 to-orange-600'
};

const RARITY_GLOW = {
  common: 'shadow-gray-400/50',
  rare: 'shadow-blue-400/50',
  epic: 'shadow-purple-400/50',
  legendary: 'shadow-yellow-400/50'
};

export const CasesPage: React.FC<CasesPageProps> = ({ user }) => {
  const { t } = useTranslation();
  const [cases, setCases] = useState<db.Case[]>([]);
  const [selectedCase, setSelectedCase] = useState<db.Case | null>(null);
  const [opening, setOpening] = useState(false);
  const [wonItem, setWonItem] = useState<db.CaseItem | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [rollingItems, setRollingItems] = useState<db.CaseItem[]>([]);

  useEffect(() => {
    const unsubscribe = db.subscribeToCases((c) => {
      setCases(c.filter(cs => cs.isActive));
    });
    return unsubscribe;
  }, []);

  const handleOpenCase = async (caseData: db.Case) => {
    if (!user) {
      alert(t('case.loginRequired'));
      return;
    }

    // Check balance
    if (!caseData.isFree && caseData.price > 0) {
      const userBalance = user.balance || 0;
      if (userBalance < caseData.price) {
        alert(t('case.insufficientBalance'));
        return;
      }

      // Deduct balance
      const success = db.deductBalance(user.id, caseData.price);
      if (!success) {
        alert(t('case.openError'));
        return;
      }
    }

    setSelectedCase(caseData);
    setOpening(true);
    setShowResult(false);

    // Open case and get result FIRST
    const result = db.openCase(caseData.id, user.id);
    if (!result) {
      alert(t('case.openError'));
      setOpening(false);
      return;
    }

    // Create rolling animation items
    const items: db.CaseItem[] = [];
    
    // Add random items before the winning item
    for (let i = 0; i < 40; i++) {
      const randomItem = caseData.items[Math.floor(Math.random() * caseData.items.length)];
      items.push(randomItem);
    }
    
    // Add the WINNING item at position 40 (this will be centered)
    items.push(result);
    
    // Add random items after the winning item
    for (let i = 0; i < 10; i++) {
      const randomItem = caseData.items[Math.floor(Math.random() * caseData.items.length)];
      items.push(randomItem);
    }

    setRollingItems(items);
    setWonItem(result);

    // Show result after animation
    setTimeout(() => {
      setOpening(false);
      setShowResult(true);
    }, 5000);
  };

  const closeResult = () => {
    setShowResult(false);
    setSelectedCase(null);
    setWonItem(null);
    setRollingItems([]);
  };

  return (
    <section className="max-w-7xl mx-auto px-6 pt-24 pb-20">
      <div className="flex items-center gap-4 mb-10">
        <Box className="w-8 h-8 text-accent" />
        <h2 className="text-3xl font-display font-bold text-white">{t('case.title')}</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cases.map(caseData => (
          <motion.div
            key={caseData.id}
            whileHover={{ y: -8 }}
            className="soft-card p-6 flex flex-col gap-4 group cursor-pointer"
            onClick={() => !opening && handleOpenCase(caseData)}
          >
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-gradient-to-br from-accent/20 to-purple-500/20">
              <img
                src={caseData.imageUrl || 'https://picsum.photos/seed/case/800/450'}
                alt={caseData.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <div className="flex items-center justify-between">
                  <span className="text-white font-bold text-lg">{caseData.title}</span>
                  {caseData.isFree ? (
                    <span className="px-3 py-1 rounded-full bg-green-400 text-white text-sm font-bold">
                      {t('case.free')}
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-accent text-white text-sm font-bold">
                      ${caseData.price}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <p className="text-sm text-gray-400 line-clamp-2">{caseData.description}</p>

            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Sparkles className="w-4 h-4" />
              <span>{t('case.contains')} {caseData.items.length} {t('case.items')}</span>
            </div>

            <button
              className="soft-button w-full py-3 disabled:opacity-50"
              disabled={opening || !user}
            >
              {!user ? t('case.loginRequired') : opening ? t('case.opening') : t('case.open')}
            </button>
          </motion.div>
        ))}
      </div>

      {cases.length === 0 && (
        <div className="soft-glass p-20 text-center text-gray-500">
          {t('case.noCases') || 'No cases available at the moment'}
        </div>
      )}

      {/* Opening Animation Modal */}
      <AnimatePresence>
        {opening && selectedCase && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center"
          >
            <div className="w-full max-w-6xl px-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-display font-bold text-white mb-2">
                  {t('case.opening')} {selectedCase.title}
                </h2>
                <p className="text-gray-400">{t('case.goodLuck') || 'Good luck!'}</p>
              </div>

              {/* Rolling Animation */}
              <div className="relative h-48 overflow-hidden rounded-3xl border-2 border-accent/50">
                <div className="absolute inset-y-0 left-1/2 w-1 bg-accent z-10" />
                <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-black z-10 pointer-events-none" />
                
                <motion.div
                  className="flex gap-4 h-full items-center px-4"
                  initial={{ x: 0 }}
                  animate={{ 
                    // Calculate position to center the winning item (index 40)
                    // Item width: 160px (w-40), gap: 16px (gap-4)
                    // Total per item: 176px
                    // Position: -(40 items * 176px) + (half screen width) - (half item width)
                    x: typeof window !== 'undefined' 
                      ? -(40 * 176) + (window.innerWidth / 2) - 80
                      : -7040
                  }}
                  transition={{ duration: 5, ease: [0.25, 0.1, 0.25, 1] }}
                >
                  {rollingItems.map((item, index) => (
                    <div
                      key={index}
                      className={`flex-shrink-0 w-40 h-40 rounded-2xl bg-gradient-to-br ${RARITY_COLORS[item.rarity]} p-1`}
                    >
                      <div className="w-full h-full rounded-xl bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center p-3">
                        <img
                          src={item.imageUrl || 'https://picsum.photos/seed/item/200/200'}
                          alt=""
                          className="w-20 h-20 object-cover rounded-lg mb-2"
                          referrerPolicy="no-referrer"
                        />
                        <span className="text-white text-xs font-bold text-center line-clamp-2">
                          {item.type === 'product' ? item.productName : `$${item.balanceAmount}`}
                        </span>
                      </div>
                    </div>
                  ))}
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result Modal */}
      <AnimatePresence>
        {showResult && wonItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={closeResult}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="soft-card p-8 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={closeResult}
                className="absolute top-4 right-4 p-2 hover:bg-white/5 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>

              <div className="flex flex-col items-center gap-6">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', duration: 0.8 }}
                  className="w-24 h-24 rounded-full bg-accent/20 flex items-center justify-center"
                >
                  <Trophy className="w-12 h-12 text-accent" />
                </motion.div>

                <div className="text-center">
                  <h3 className="text-2xl font-display font-bold text-white mb-2">{t('case.youWon')}</h3>
                  <p className="text-gray-400">{t('case.congratulations') || 'Congratulations on your prize'}</p>
                </div>

                <div className={`w-full p-6 rounded-2xl bg-gradient-to-br ${RARITY_COLORS[wonItem.rarity]} ${RARITY_GLOW[wonItem.rarity]} shadow-2xl`}>
                  <div className="bg-black/40 backdrop-blur-sm rounded-xl p-6 flex flex-col items-center gap-4">
                    <img
                      src={wonItem.imageUrl || 'https://picsum.photos/seed/prize/200/200'}
                      alt=""
                      className="w-32 h-32 object-cover rounded-lg"
                      referrerPolicy="no-referrer"
                    />
                    <div className="text-center">
                      <div className="text-xs text-gray-400 uppercase font-bold mb-1">
                        {wonItem.rarity}
                      </div>
                      <div className="text-white font-bold text-lg">
                        {wonItem.type === 'product' ? wonItem.productName : `$${wonItem.balanceAmount} ${t('products.balance')}`}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 w-full">
                  <button
                    onClick={closeResult}
                    className="flex-1 py-3 rounded-full border border-white/10 text-gray-400 hover:text-white hover:border-white/20 transition-colors"
                  >
                    {t('purchase.close')}
                  </button>
                  <button
                    onClick={() => {
                      closeResult();
                      if (selectedCase) handleOpenCase(selectedCase);
                    }}
                    className="flex-1 soft-button py-3"
                  >
                    {t('case.openAnother')}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
