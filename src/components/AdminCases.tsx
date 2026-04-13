import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit3, Box, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import * as db from '../lib/localdb';

const RARITY_OPTIONS = ['common', 'rare', 'epic', 'legendary'];

export const AdminCases: React.FC = () => {
  const { t } = useTranslation();
  const [cases, setCases] = useState<db.Case[]>([]);
  const [products, setProducts] = useState<db.Product[]>([]);
  const [editing, setEditing] = useState<db.Case | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [caseItems, setCaseItems] = useState<db.CaseItem[]>([]);

  useEffect(() => {
    const unsubscribe = db.subscribeToCases((c) => {
      setCases(c);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    setProducts(db.getProducts());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    
    const isFree = formData.get('isFree') === 'true';
    
    const caseData = {
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      imageUrl: formData.get('imageUrl') as string,
      price: isFree ? 0 : parseFloat(formData.get('price') as string),
      isFree,
      isActive: formData.get('isActive') === 'true',
      items: caseItems
    };

    if (editing) {
      db.updateCase(editing.id, caseData);
    } else {
      db.addCase(caseData);
    }

    setShowForm(false);
    setEditing(null);
    setCaseItems([]);
  };

  const handleEdit = (caseData: db.Case) => {
    setEditing(caseData);
    setCaseItems(caseData.items);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm(t('admin.deleteConfirm') + '?')) {
      db.deleteCase(id);
    }
  };

  const addCaseItem = () => {
    const newItem: db.CaseItem = {
      id: db.generateId(),
      type: 'product',
      imageUrl: '',
      rarity: 'common',
      chance: 10,
      licenseDuration: 30
    };
    setCaseItems([...caseItems, newItem]);
  };

  const updateCaseItem = (index: number, updates: Partial<db.CaseItem>) => {
    const updated = [...caseItems];
    updated[index] = { ...updated[index], ...updates };
    setCaseItems(updated);
  };

  const removeCaseItem = (index: number) => {
    setCaseItems(caseItems.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-display font-bold text-white">{t('admin.caseManagement') || 'Case Management'}</h2>
        <button
          onClick={() => {
            setEditing(null);
            setCaseItems([]);
            setShowForm(true);
          }}
          className="soft-button flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          {t('admin.addCase') || 'Add Case'}
        </button>
      </div>

      {showForm && (
        <div className="soft-card p-8 mb-8">
          <h3 className="text-xl font-bold text-white mb-6">
            {editing ? (t('admin.editCase') || 'Edit Case') : (t('admin.createCase') || 'Create New Case')}
          </h3>
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.title')}</label>
                <input
                  name="title"
                  defaultValue={editing?.title}
                  className="soft-input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.imageUrl')}</label>
                <input
                  name="imageUrl"
                  defaultValue={editing?.imageUrl}
                  className="soft-input"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.description')}</label>
              <textarea
                name="description"
                defaultValue={editing?.description}
                className="soft-input min-h-[100px]"
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.entryType')}</label>
                <select name="isFree" defaultValue={editing?.isFree ? 'true' : 'false'} className="soft-input">
                  <option value="true">{t('admin.free')}</option>
                  <option value="false">{t('admin.paid')}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.entryPrice')} ($)</label>
                <input
                  name="price"
                  type="number"
                  step="0.01"
                  defaultValue={editing?.price || 0}
                  className="soft-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">{t('admin.status')}</label>
                <select name="isActive" defaultValue={editing?.isActive ? 'true' : 'false'} className="soft-input">
                  <option value="true">{t('admin.active')}</option>
                  <option value="false">{t('admin.inactive')}</option>
                </select>
              </div>
            </div>

            {/* Case Items */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="block text-sm font-medium text-gray-400">{t('admin.caseItems')}</label>
                <button
                  type="button"
                  onClick={addCaseItem}
                  className="soft-button py-2 px-4 text-sm flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  {t('admin.addItem')}
                </button>
              </div>

              <div className="flex flex-col gap-4">
                {caseItems.map((item, index) => (
                  <div key={item.id} className="soft-glass p-4 rounded-xl">
                    <div className="grid grid-cols-7 gap-4">
                      <div>
                        <label className="block text-xs text-gray-500 mb-2">{t('admin.type')}</label>
                        <select
                          value={item.type}
                          onChange={(e) => updateCaseItem(index, { type: e.target.value as 'product' | 'balance' })}
                          className="soft-input text-sm"
                        >
                          <option value="product">{t('admin.product')}</option>
                          <option value="balance">{t('admin.balance')}</option>
                        </select>
                      </div>

                      {item.type === 'product' ? (
                        <>
                          <div>
                            <label className="block text-xs text-gray-500 mb-2">{t('admin.product')}</label>
                            <select
                              value={item.productId || ''}
                              onChange={(e) => {
                                const product = products.find(p => p.id === e.target.value);
                                updateCaseItem(index, {
                                  productId: e.target.value,
                                  productName: product?.name,
                                  imageUrl: product?.images?.[0] || ''
                                });
                              }}
                              className="soft-input text-sm"
                            >
                              <option value="">Select</option>
                              {products.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs text-gray-500 mb-2">{t('admin.licenseDays') || 'Days'}</label>
                            <input
                              type="number"
                              min="1"
                              value={item.licenseDuration || 30}
                              onChange={(e) => updateCaseItem(index, { licenseDuration: parseInt(e.target.value) })}
                              className="soft-input text-sm"
                              placeholder="30"
                            />
                          </div>
                        </>
                      ) : (
                        <>
                          <div>
                            <label className="block text-xs text-gray-500 mb-2">Amount ($)</label>
                            <input
                              type="number"
                              step="0.01"
                              value={item.balanceAmount || 0}
                              onChange={(e) => updateCaseItem(index, { balanceAmount: parseFloat(e.target.value) })}
                              className="soft-input text-sm"
                            />
                          </div>
                          <div></div>
                        </>
                      )}

                      <div>
                        <label className="block text-xs text-gray-500 mb-2">Image URL</label>
                        <input
                          type="text"
                          value={item.imageUrl}
                          onChange={(e) => updateCaseItem(index, { imageUrl: e.target.value })}
                          className="soft-input text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-gray-500 mb-2">{t('admin.rarity')}</label>
                        <select
                          value={item.rarity}
                          onChange={(e) => updateCaseItem(index, { rarity: e.target.value as any })}
                          className="soft-input text-sm"
                        >
                          {RARITY_OPTIONS.map(r => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs text-gray-500 mb-2">{t('admin.chance')} (%)</label>
                        <input
                          type="number"
                          step="0.1"
                          value={item.chance}
                          onChange={(e) => updateCaseItem(index, { chance: parseFloat(e.target.value) })}
                          className="soft-input text-sm"
                        />
                      </div>

                      <div className="flex items-end">
                        <button
                          type="button"
                          onClick={() => removeCaseItem(index)}
                          className="p-2 hover:bg-red-400/10 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {caseItems.length === 0 && (
                <div className="soft-glass p-8 text-center text-gray-500 text-sm">
                  No items added yet. Click "Add Item" to add items to this case.
                </div>
              )}
            </div>

            <div className="flex gap-4">
              <button type="submit" className="soft-button flex-1" disabled={caseItems.length === 0}>
                {editing ? 'Update Case' : 'Create Case'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditing(null);
                  setCaseItems([]);
                }}
                className="flex-1 py-3 rounded-full border border-white/10 text-gray-400 hover:text-white hover:border-white/20 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {cases.map(caseData => (
          <div key={caseData.id} className="soft-card p-6">
            <div className="flex items-start gap-6">
              <img
                src={caseData.imageUrl || 'https://picsum.photos/seed/case/200/200'}
                alt={caseData.title}
                className="w-32 h-32 rounded-xl object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">{caseData.title}</h3>
                    <p className="text-sm text-gray-400 mb-3">{caseData.description}</p>
                    <div className="flex items-center gap-4 text-sm">
                      <span className={`px-3 py-1 rounded-full ${caseData.isActive ? 'bg-green-400/20 text-green-400' : 'bg-gray-400/20 text-gray-400'}`}>
                        {caseData.isActive ? 'Active' : 'Inactive'}
                      </span>
                      <span className={`px-3 py-1 rounded-full ${caseData.isFree ? 'bg-blue-400/20 text-blue-400' : 'bg-accent/20 text-accent'}`}>
                        {caseData.isFree ? 'Free' : `$${caseData.price}`}
                      </span>
                      <span className="flex items-center gap-2 text-gray-400">
                        <Sparkles className="w-4 h-4" />
                        {caseData.items.length} items
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(caseData)}
                      className="p-2 hover:bg-white/5 rounded-full transition-colors"
                    >
                      <Edit3 className="w-5 h-5 text-gray-400" />
                    </button>
                    <button
                      onClick={() => handleDelete(caseData.id)}
                      className="p-2 hover:bg-white/5 rounded-full transition-colors"
                    >
                      <Trash2 className="w-5 h-5 text-red-400" />
                    </button>
                  </div>
                </div>

                {/* Items Preview */}
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {caseData.items.slice(0, 5).map((item, index) => (
                    <div key={index} className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden bg-white/5 border border-white/10">
                      <img
                        src={item.imageUrl || 'https://picsum.photos/seed/item/100/100'}
                        alt=""
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  ))}
                  {caseData.items.length > 5 && (
                    <div className="flex-shrink-0 w-20 h-20 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 text-sm">
                      +{caseData.items.length - 5}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {cases.length === 0 && (
        <div className="soft-glass p-20 text-center text-gray-500">
          No cases created yet
        </div>
      )}
    </div>
  );
};
