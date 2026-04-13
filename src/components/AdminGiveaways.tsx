import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit3, Trophy, Users, Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import * as db from '../lib/localdb';

export const AdminGiveaways: React.FC = () => {
  const { t } = useTranslation();
  const [giveaways, setGiveaways] = useState<db.Giveaway[]>([]);
  const [products, setProducts] = useState<db.Product[]>([]);
  const [editing, setEditing] = useState<db.Giveaway | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const unsubscribe = db.subscribeToGiveaways((g) => {
      setGiveaways(g);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    setProducts(db.getProducts());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    
    const prizeType = formData.get('prizeType') as 'product' | 'balance' | 'both';
    const isFree = formData.get('isFree') === 'true';
    
    const giveawayData = {
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      imageUrl: formData.get('imageUrl') as string,
      prizeType,
      productId: prizeType !== 'balance' ? (formData.get('productId') as string) : undefined,
      productName: prizeType !== 'balance' ? (formData.get('productName') as string) : undefined,
      licenseDuration: prizeType !== 'balance' ? parseInt(formData.get('licenseDuration') as string) || 30 : undefined,
      balanceAmount: prizeType !== 'product' ? parseFloat(formData.get('balanceAmount') as string) : undefined,
      price: isFree ? 0 : parseFloat(formData.get('price') as string),
      isFree,
      maxWinners: parseInt(formData.get('maxWinners') as string) || 1,
      isActive: formData.get('isActive') === 'true',
      startDate: formData.get('startDate') as string,
      endDate: formData.get('endDate') as string
    };

    if (editing) {
      db.updateGiveaway(editing.id, giveawayData);
    } else {
      db.addGiveaway(giveawayData);
    }

    setShowForm(false);
    setEditing(null);
  };

  const handleEdit = (giveaway: db.Giveaway) => {
    setEditing(giveaway);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm(t('admin.deleteConfirm') + '?')) {
      db.deleteGiveaway(id);
    }
  };

  const handleDrawWinner = (id: string) => {
    if (confirm(t('admin.drawWinnerConfirm') || 'Draw a winner for this giveaway?')) {
      db.drawGiveawayWinner(id);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-display font-bold text-white">{t('admin.giveawayManagement') || 'Giveaway Management'}</h2>
        <button
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          className="soft-button flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          {t('admin.addGiveaway') || 'Add Giveaway'}
        </button>
      </div>

      {showForm && (
        <div className="soft-card p-8 mb-8">
          <h3 className="text-xl font-bold text-white mb-6">
            {editing ? (t('admin.editGiveaway') || 'Edit Giveaway') : (t('admin.createGiveaway') || 'Create New Giveaway')}
          </h3>
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.title') || 'Title'}</label>
                <input
                  name="title"
                  defaultValue={editing?.title}
                  className="soft-input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.imageUrl') || 'Image URL'}</label>
                <input
                  name="imageUrl"
                  defaultValue={editing?.imageUrl}
                  className="soft-input"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.description') || 'Description'}</label>
              <textarea
                name="description"
                defaultValue={editing?.description}
                className="soft-input min-h-[100px]"
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.prizeType') || 'Prize Type'}</label>
                <select name="prizeType" defaultValue={editing?.prizeType || 'product'} className="soft-input">
                  <option value="product">{t('admin.product') || 'Product'}</option>
                  <option value="balance">{t('admin.balance') || 'Balance'}</option>
                  <option value="both">{t('admin.both') || 'Both'}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.product') || 'Product'}</label>
                <select name="productId" defaultValue={editing?.productId} className="soft-input">
                  <option value="">{t('admin.selectProduct') || 'Select Product'}</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.licenseDuration') || 'License Duration (Days)'}</label>
                <input
                  name="licenseDuration"
                  type="number"
                  min="1"
                  defaultValue={editing?.licenseDuration || 30}
                  className="soft-input"
                  placeholder="30"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.balanceAmount') || 'Balance Amount'} ($)</label>
                <input
                  name="balanceAmount"
                  type="number"
                  step="0.01"
                  defaultValue={editing?.balanceAmount}
                  className="soft-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.entryType') || 'Entry Type'}</label>
                <select name="isFree" defaultValue={editing?.isFree ? 'true' : 'false'} className="soft-input">
                  <option value="true">{t('admin.free') || 'Free'}</option>
                  <option value="false">{t('admin.paid') || 'Paid'}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.entryPrice') || 'Entry Price'} ($)</label>
                <input
                  name="price"
                  type="number"
                  step="0.01"
                  defaultValue={editing?.price || 0}
                  className="soft-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.maxWinners') || 'Max Winners'}</label>
                <input
                  name="maxWinners"
                  type="number"
                  min="1"
                  defaultValue={editing?.maxWinners || 1}
                  className="soft-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.status') || 'Status'}</label>
                <select name="isActive" defaultValue={editing?.isActive ? 'true' : 'false'} className="soft-input">
                  <option value="true">{t('admin.active') || 'Active'}</option>
                  <option value="false">{t('admin.inactive') || 'Inactive'}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.startDate') || 'Start Date'}</label>
                <input
                  name="startDate"
                  type="datetime-local"
                  defaultValue={editing?.startDate?.slice(0, 16)}
                  className="soft-input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.endDate') || 'End Date'}</label>
                <input
                  name="endDate"
                  type="datetime-local"
                  defaultValue={editing?.endDate?.slice(0, 16)}
                  className="soft-input"
                  required
                />
              </div>
            </div>

            <input type="hidden" name="productName" value={products.find(p => p.id === editing?.productId)?.name || ''} />

            <div className="flex gap-4">
              <button type="submit" className="soft-button flex-1">
                {editing ? (t('admin.updateGiveaway') || 'Update Giveaway') : (t('admin.createGiveaway') || 'Create Giveaway')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditing(null);
                }}
                className="flex-1 py-3 rounded-full border border-white/10 text-gray-400 hover:text-white hover:border-white/20 transition-colors"
              >
                {t('admin.cancel')}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {giveaways.map(giveaway => (
          <div key={giveaway.id} className="soft-card p-6">
            <div className="flex items-start gap-6">
              <img
                src={giveaway.imageUrl || 'https://picsum.photos/seed/giveaway/200/200'}
                alt={giveaway.title}
                className="w-32 h-32 rounded-xl object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">{giveaway.title}</h3>
                    <p className="text-sm text-gray-400 mb-3">{giveaway.description}</p>
                    <div className="flex items-center gap-4 text-sm">
                      <span className={`px-3 py-1 rounded-full ${giveaway.isActive ? 'bg-green-400/20 text-green-400' : 'bg-gray-400/20 text-gray-400'}`}>
                        {giveaway.isActive ? (t('admin.active') || 'Active') : (t('admin.inactive') || 'Inactive')}
                      </span>
                      <span className={`px-3 py-1 rounded-full ${giveaway.isFree ? 'bg-blue-400/20 text-blue-400' : 'bg-accent/20 text-accent'}`}>
                        {giveaway.isFree ? (t('admin.free') || 'Free') : `$${giveaway.price}`}
                      </span>
                      {giveaway.isCompleted && (
                        <span className="px-3 py-1 rounded-full bg-purple-400/20 text-purple-400">
                          {t('giveaway.completed')}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(giveaway)}
                      className="p-2 hover:bg-white/5 rounded-full transition-colors"
                    >
                      <Edit3 className="w-5 h-5 text-gray-400" />
                    </button>
                    <button
                      onClick={() => handleDelete(giveaway.id)}
                      className="p-2 hover:bg-white/5 rounded-full transition-colors"
                    >
                      <Trash2 className="w-5 h-5 text-red-400" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-4 mb-4">
                  <div className="soft-glass p-3 rounded-xl">
                    <div className="flex items-center gap-2 text-gray-400 mb-1">
                      <Users className="w-4 h-4" />
                      <span className="text-xs">{t('giveaway.participants')}</span>
                    </div>
                    <div className="text-white font-bold">{giveaway.participants.length}</div>
                  </div>
                  <div className="soft-glass p-3 rounded-xl">
                    <div className="flex items-center gap-2 text-gray-400 mb-1">
                      <Clock className="w-4 h-4" />
                      <span className="text-xs">{t('admin.ends') || 'Ends'}</span>
                    </div>
                    <div className="text-white font-bold text-xs">
                      {new Date(giveaway.endDate).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="soft-glass p-3 rounded-xl">
                    <div className="text-xs text-gray-400 mb-1">{t('giveaway.prize')}</div>
                    <div className="text-white font-bold text-xs">
                      {giveaway.prizeType === 'product' && giveaway.productName}
                      {giveaway.prizeType === 'balance' && `$${giveaway.balanceAmount}`}
                      {giveaway.prizeType === 'both' && `${giveaway.productName} + $${giveaway.balanceAmount}`}
                    </div>
                  </div>
                  {giveaway.winners && giveaway.winners.length > 0 && (
                    <div className="soft-glass p-3 rounded-xl bg-accent/10">
                      <div className="flex items-center gap-2 text-accent mb-1">
                        <Trophy className="w-4 h-4" />
                        <span className="text-xs">{t('giveaway.winners') || 'Winners'} ({giveaway.winners.length})</span>
                      </div>
                      <div className="text-white font-bold text-xs">
                        {giveaway.winners.map(w => w.userName).join(', ')}
                      </div>
                    </div>
                  )}
                </div>

                {!giveaway.isCompleted && giveaway.participants.length > 0 && (
                  <button
                    onClick={() => handleDrawWinner(giveaway.id)}
                    className="soft-button py-2 px-4 text-sm"
                  >
                    <Trophy className="w-4 h-4 inline mr-2" />
                    {t('admin.drawWinner') || 'Draw Winner'}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {giveaways.length === 0 && (
        <div className="soft-glass p-20 text-center text-gray-500">
          {t('admin.noGiveaways') || 'No giveaways created yet'}
        </div>
      )}
    </div>
  );
};
