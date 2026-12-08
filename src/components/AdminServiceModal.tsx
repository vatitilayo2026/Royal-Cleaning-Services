import React, { useState, useEffect } from 'react';
import { CleaningService, ServiceCategory } from '../types';
import { X } from 'lucide-react';

interface AdminServiceModalProps {
  isOpen: boolean;
  serviceToEdit: CleaningService | null;
  onClose: () => void;
  onSave: (serviceData: Omit<CleaningService, 'createdAt' | 'updatedAt'>) => Promise<void>;
}

export const AdminServiceModal: React.FC<AdminServiceModalProps> = ({
  isOpen,
  serviceToEdit,
  onClose,
  onSave,
}) => {
  const [serviceName, setServiceName] = useState('');
  const [category, setCategory] = useState<ServiceCategory>('Residential');
  const [description, setDescription] = useState('');
  const [basePrice, setBasePrice] = useState(0);
  const [duration, setDuration] = useState('2-4 hours');
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (serviceToEdit) {
      setServiceName(serviceToEdit.serviceName);
      setCategory(serviceToEdit.category);
      setDescription(serviceToEdit.description);
      setBasePrice(serviceToEdit.basePrice);
      setDuration(serviceToEdit.duration);
      setActive(serviceToEdit.active);
    } else {
      setServiceName('');
      setCategory('Residential');
      setDescription('');
      setBasePrice(0);
      setDuration('2-4 hours');
      setActive(true);
    }
    setError(null);
  }, [serviceToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!serviceName.trim()) {
      setError('Service name is required.');
      return;
    }

    setSaving(true);
    try {
      const sId = serviceToEdit
        ? serviceToEdit.serviceId
        : `srv-${serviceName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now().toString().slice(-4)}`;

      await onSave({
        serviceId: sId,
        serviceName: serviceName.trim(),
        category,
        description: description.trim(),
        basePrice: Number(basePrice) || 0,
        duration: duration.trim(),
        active,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to save service.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1E22]/55 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-xl border border-[#E5E2D8] my-8">
        <div className="flex items-center justify-between pb-4 border-b border-stone-100">
          <div>
            <h3 className="font-display text-xl font-bold text-[#1C1E22]">
              {serviceToEdit ? 'Update Service & Pricing' : 'Add New Cleaning Service'}
            </h3>
            <p className="text-xs text-stone-500">
              Changes sync in real-time to the customer catalogue
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-[#1C1E22] hover:bg-stone-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-[#FEFCE8] border border-[#F5D949] rounded-xl text-xs text-[#1C1E22]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-stone-700 mb-1">
              Service Name *
            </label>
            <input
              type="text"
              required
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              placeholder="e.g. Duplex, Office, Deep Cleaning"
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#F2C900]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ServiceCategory)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:border-[#F2C900]"
              >
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Additional">Additional / Specialized</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">
                Starting Base Price (NGN ₦)
              </label>
              <input
                type="number"
                min="0"
                step="500"
                value={basePrice}
                onChange={(e) => setBasePrice(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm font-bold text-[#7A6600] focus:outline-none focus:border-[#F2C900]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">
              Estimated Duration
            </label>
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="e.g. 4-6 hours, 5-7 hours"
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#F2C900]"
            />
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of what is cleaned, key areas, or equipment..."
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#F2C900]"
            />
          </div>

          <div className="flex items-center gap-3 p-3 bg-[#FAF9F5] rounded-xl border border-[#E5E2D8]">
            <input
              type="checkbox"
              id="service-active"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="w-4 h-4 accent-[#1C1E22] rounded"
            />
            <label htmlFor="service-active" className="text-xs font-semibold text-[#1C1E22] cursor-pointer">
              Active in Customer Service Catalogue
            </label>
          </div>

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-stone-600 rounded-xl hover:bg-stone-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 rounded-xl bg-[#1C1E22] text-white text-xs font-bold hover:bg-[#111215] disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Service'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
