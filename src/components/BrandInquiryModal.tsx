import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle, ArrowRight, MessageCircle, Building2, ShieldCheck } from 'lucide-react';
import { saveBrandInquiryToFirestore } from '../lib/googleSheets';
import { STATE_CITY_HUBS, WHATSAPP_OFFICIAL_URL } from '../data/communities';

interface BrandInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCampaignType?: string;
}

const CAMPAIGN_TYPES = [
  'Campus Activations & Stalls',
  'Campus Ambassador Program',
  'Student Creator / UGC Wave',
  'Gaming & Esports Tournament',
  'Workshops & Study Abroad Fairs',
  'Youth User Acquisition & Signups',
  'Career & Campus Hiring Connect',
  'City Experiences / Sponsorship',
];

const BUDGET_TIERS = [
  'Under ₹1,00,000 (Pilot)',
  '₹1,00,000 – ₹3,00,000',
  '₹3,00,000 – ₹10,00,000 (Multi-City)',
  '₹10,00,000+ (Pan-India)',
];

export const BrandInquiryModal: React.FC<BrandInquiryModalProps> = ({
  isOpen,
  onClose,
  defaultCampaignType = 'Campus Activations & Stalls',
}) => {
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [campaignType, setCampaignType] = useState(defaultCampaignType);
  const [budgetRange, setBudgetRange] = useState(BUDGET_TIERS[1]);
  const [selectedCities, setSelectedCities] = useState<string[]>(['Mumbai', 'Delhi NCR']);
  const [timeline, setTimeline] = useState('Next 30 Days');
  const [brief, setBrief] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const toggleCity = (cityName: string) => {
    setSelectedCities((prev) =>
      prev.includes(cityName) ? prev.filter((c) => c !== cityName) : [...prev, cityName]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactName.trim() || !workEmail.trim() || !phone.trim()) {
      setErrorMessage('Please fill in company name, your name, work email, and phone number.');
      return;
    }
    if (selectedCities.length === 0) {
      setErrorMessage('Please select at least one target city or Pan-India.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const id = `brand_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      await saveBrandInquiryToFirestore({
        id,
        companyName: companyName.trim(),
        contactName: contactName.trim(),
        workEmail: workEmail.trim(),
        phone: phone.trim(),
        campaignType,
        budgetRange,
        targetCities: selectedCities,
        timeline: timeline.trim(),
        brief: brief.trim() || 'Requested campaign proposal & media kit.',
        source: typeof window !== 'undefined' ? window.location.pathname : '/',
        status: 'new',
        submittedAt: new Date().toISOString(),
        synced: false,
      });
      setIsSuccess(true);
    } catch (err: any) {
      console.error('Failed to submit brand inquiry:', err);
      setErrorMessage('Could not save your brief right now. Please retry or ping us directly on WhatsApp.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const waUrl = `${WHATSAPP_OFFICIAL_URL}?text=${encodeURIComponent(
    `Hi Genzverse Team! I'm ${contactName || 'reaching out'} from ${companyName || 'our brand'}.\nCampaign: ${campaignType}\nCities: ${selectedCities.join(', ')}\nBudget: ${budgetRange}\nLet's discuss a campaign proposal.`
  )}`;

  const handleClose = () => {
    setIsSuccess(false);
    setErrorMessage('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[210] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            className="relative w-full max-w-2xl bg-[#08080C] text-white border border-[#FFB6D5]/30 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 my-8"
          >
            <button
              onClick={handleClose}
              className="absolute top-6 right-6 p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
              aria-label="Close brand inquiry modal"
            >
              <X size={20} />
            </button>

            {!isSuccess ? (
              <div>
                <div className="mb-6">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FFB6D5] bg-[#FFB6D5]/10 px-3 py-1 rounded-full mb-3 border border-[#FFB6D5]/20">
                    <Building2 size={13} />
                    For Brands & Agencies · 24–48 Hr Proposal SLA
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    Launch a <span className="text-[#FFB6D5]">Gen Z Campaign</span>
                  </h2>
                  <p className="text-sm text-zinc-400 mt-1">
                    Trusted by Dell, Samsung, ASUS ROG, Reliance Digital, IKEA, Shein & 80+ brands across India.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        Brand / Company Name <span className="text-[#FFB6D5]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. Samsung / Croma / D2C Brand"
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        Your Name & Role <span className="text-[#FFB6D5]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="e.g. Priya Nair, Brand Manager"
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        Work Email <span className="text-[#FFB6D5]">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={workEmail}
                        onChange={(e) => setWorkEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        Phone / WhatsApp <span className="text-[#FFB6D5]">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">Campaign Type</label>
                      <select
                        value={campaignType}
                        onChange={(e) => setCampaignType(e.target.value)}
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FFB6D5]"
                      >
                        {CAMPAIGN_TYPES.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">Estimated Budget</label>
                      <select
                        value={budgetRange}
                        onChange={(e) => setBudgetRange(e.target.value)}
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FFB6D5]"
                      >
                        {BUDGET_TIERS.map((b) => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Target Cities / Hubs
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {['Pan-India', ...STATE_CITY_HUBS.map((c) => c.name)].map((city) => {
                        const active = selectedCities.includes(city);
                        return (
                          <button
                            key={city}
                            type="button"
                            onClick={() => toggleCity(city)}
                            className={`text-xs px-3 py-1 rounded-full border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#FFB6D5] text-[#08080C] border-[#FFB6D5] font-bold'
                                : 'bg-[#12121A] text-zinc-400 border-white/10 hover:border-white/30'
                            }`}
                          >
                            {city}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Campaign Objectives / Brief <span className="text-zinc-500">(Optional)</span>
                    </label>
                    <textarea
                      rows={3}
                      value={brief}
                      onChange={(e) => setBrief(e.target.value)}
                      placeholder="Target colleges, KPIs (signups, footfall, reels, sampling), or preferred launch dates..."
                      className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                    />
                  </div>

                  {errorMessage && (
                    <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs">
                      {errorMessage}
                    </div>
                  )}

                  <div className="pt-2 flex flex-col sm:flex-row gap-3 items-center">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full sm:flex-1 bg-[#FFB6D5] text-[#08080C] hover:bg-white font-bold py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isSubmitting ? 'Submitting Brief...' : <>Request Campaign Proposal <ArrowRight size={16} /></>}
                    </button>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#12121A] hover:bg-[#1A1A26] border border-white/15 text-white text-xs font-semibold py-3.5 px-4 rounded-xl whitespace-nowrap"
                    >
                      <MessageCircle size={15} className="text-[#25D366]" />
                      WhatsApp Founder Team
                    </a>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-[11px] text-zinc-500">
                    <ShieldCheck size={13} className="text-[#FFB6D5]" />
                    <span>Confidential brief handling. Response guaranteed within 24–48 business hours.</span>
                  </div>
                </form>
              </div>
            ) : (
              <div className="py-8 text-center space-y-5">
                <div className="w-16 h-16 rounded-full bg-[#FFB6D5]/15 border border-[#FFB6D5] mx-auto flex items-center justify-center text-[#FFB6D5]">
                  <CheckCircle size={32} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Brief Received, {contactName}!</h3>
                  <p className="text-sm text-zinc-400 max-w-md mx-auto mt-2">
                    Our partnerships team has logged your campaign brief for <strong>{companyName}</strong> and will send a custom plan + media kit within 24–48 hours.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-[#25D366] text-black font-bold px-6 py-3 rounded-xl text-sm"
                  >
                    <MessageCircle size={16} />
                    Fast-Track on WhatsApp
                  </a>
                  <button
                    onClick={handleClose}
                    className="bg-white/10 hover:bg-white/15 text-white font-semibold px-6 py-3 rounded-xl text-sm cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
