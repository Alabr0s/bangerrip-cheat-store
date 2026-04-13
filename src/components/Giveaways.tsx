import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gift, Clock, Users, Trophy, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import * as db from '../lib/localdb';

interface GiveawaysPageProps {
  user: db.User | null;
}

export const GiveawaysPage: React.FC<GiveawaysPageProps> = ({ user }) => {
  const { t } = useTranslation();
  const [giveaways, setGiveaways] = useState<db.Giveaway[]>([]);
  const [selectedGiveaway, setSelectedGiveaway] = useState<db.Giveaway | null>(null);

  useEffect(() => {
    const unsubscribe = db.subscribeToGiveaways((g) => {
      setGiveaways(g);
    });
    return unsubscribe;
  }, []);

  const getTimeRemaining = (endDate: string) => {
    const now = new Date().getTime();
    const end = new Date(endDate).getTime();
    const diff = end - now;

    if (diff <= 0) return t('giveaway.ended');

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const handleJoin = async (giveaway: db.Giveaway) => {
    if (!user) {
      alert(t('giveaway.loginRequired'));
      return;
    }

    // Check if free or paid
    if (!giveaway.isFree && giveaway.price > 0) {
      const userBalance = user.balance || 0;
      if (userBalance < giveaway.price) {
        alert(t('products.insufficientBalance'));
        return;
      }

      // Deduct balance
      const success = db.deductBalance(user.id, giveaway.price);
      if (!success) {
        alert(t('giveaway.joinError'));
        return;
      }
    }

    const success = db.joinGiveaway(giveaway.id, user.id);
    if (success) {
      alert(t('giveaway.joinSuccess'));
    } else {
      alert(t('giveaway.alreadyJoined'));
    }
  };

  const activeGiveaways = giveaways.filter(g => g.isActive && !g.isCompleted);
  const completedGiveaways = giveaways.filter(g => g.isCompleted);

  return (
    <section className="max-w-7xl mx-auto px-6 pt-24 pb-20">
      <div className="flex items-center gap-4 mb-10">
        <Gift className="w-8 h-8 text-accent" />
        <h2 className="text-3xl font-display font-bold text-white">{t('giveaway.title')}</h2>
      </div>

      {/* Active Giveaways */}
      <div className="mb-16">
        <h3 className="text-xl font-bold text-white mb-6">{t('giveaway.active')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeGiveaways.map(giveaway => {
            const hasJoined = user && giveaway.participants.includes(user.id);
            const timeRemaining = getTimeRemaining(giveaway.endDate);
            const isEnded = timeRemaining === t('giveaway.ended');

            return (
              <motion.div
                key={giveaway.id}
                whileHover={{ y: -8 }}
                className="soft-card p-6 flex flex-col gap-4"
              >
                <div className="relative aspect-video rounded-2xl overflow-hidden bg-white/5">
                  <img
                    src={giveaway.imageUrl || 'https://picsum.photos/seed/giveaway/800/450'}
                    alt={giveaway.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  {!giveaway.isFree && (
                    <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-accent/90 text-white text-sm font-bold">
                      ${giveaway.price}
                    </div>
                  )}
                  {giveaway.isFree && (
                    <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-green-400/90 text-white text-sm font-bold">
                      {t('giveaway.free')}
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="text-xl font-display font-bold text-white mb-2">{giveaway.title}</h3>
                  <p className="text-sm text-gray-400 line-clamp-2">{giveaway.description}</p>
                </div>

                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2 text-gray-400">
                    <Clock className="w-4 h-4" />
                    <span className={isEnded ? 'text-red-400' : 'text-accent'}>{timeRemaining}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-400">
                    <Users className="w-4 h-4" />
                    <span>{giveaway.participants.length}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5">
                  <div className="text-xs text-gray-500 uppercase font-bold mb-2">{t('giveaway.prize')}</div>
                  <div className="flex items-center gap-2">
                    {giveaway.prizeType === 'product' && (
                      <span className="text-white font-medium">{giveaway.productName}</span>
                    )}
                    {giveaway.prizeType === 'balance' && (
                      <span className="text-accent font-bold">${giveaway.balanceAmount}</span>
                    )}
                    {giveaway.prizeType === 'both' && (
                      <span className="text-white font-medium">
                        {giveaway.productName} + <span className="text-accent">${giveaway.balanceAmount}</span>
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => handleJoin(giveaway)}
                  disabled={hasJoined || isEnded || !user}
                  className={`soft-button w-full py-3 disabled:opacity-50 flex items-center justify-center gap-2 ${
                    hasJoined ? 'bg-green-400/20 border-green-400/30' : ''
                  }`}
                >
                  {hasJoined ? (
                    <>
                      <Check className="w-5 h-5" />
                      {t('giveaway.joined')}
                    </>
                  ) : isEnded ? (
                    t('giveaway.ended')
                  ) : !user ? (
                    t('giveaway.loginRequired')
                  ) : (
                    t('giveaway.join')
                  )}
                </button>
              </motion.div>
            );
          })}
        </div>

        {activeGiveaways.length === 0 && (
          <div className="soft-glass p-20 text-center text-gray-500">
            {t('giveaway.noActive') || 'No active giveaways at the moment'}
          </div>
        )}
      </div>

      {/* Completed Giveaways */}
      {completedGiveaways.length > 0 && (
        <div>
          <h3 className="text-xl font-bold text-white mb-6">{t('giveaway.completed')}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {completedGiveaways.map(giveaway => (
              <div key={giveaway.id} className="soft-card p-6 flex flex-col gap-4 opacity-60">
                <div className="relative aspect-video rounded-2xl overflow-hidden bg-white/5">
                  <img
                    src={giveaway.imageUrl || 'https://picsum.photos/seed/giveaway/800/450'}
                    alt={giveaway.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">{t('giveaway.completed').toUpperCase()}</span>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-display font-bold text-white mb-2">{giveaway.title}</h3>
                  <p className="text-sm text-gray-400 line-clamp-2">{giveaway.description}</p>
                </div>

                {giveaway.winners && giveaway.winners.length > 0 && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-accent/10 border border-accent/20">
                    <Trophy className="w-5 h-5 text-accent" />
                    <div className="flex-1">
                      <div className="text-xs text-gray-500 mb-1">
                        {giveaway.winners.length === 1 ? t('giveaway.winner') : t('giveaway.winners')}
                      </div>
                      <div className="text-white font-bold text-sm">
                        {giveaway.winners.map(w => w.userName).join(', ')}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
