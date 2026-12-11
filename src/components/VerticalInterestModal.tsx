import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle, ArrowRight, Sparkles } from 'lucide-react';
import {
  saveVerticalWaitlistToFirestore,
  saveSponsorshipRequestToFirestore,
  VerticalKey,
} from '../lib/googleSheets';
import { NEW_VERTICALS, STATE_CITY_HUBS } from '../data/communities';

interface VerticalInterestModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: VerticalKey | 'sponsorship';
}

export const VerticalInterestModal: React.FC<VerticalInterestModalProps> = ({
  isOpen,
  onClose,
  defaultMode = 'city_experiences',
}) => {
  const [mode, setMode] = useState<VerticalKey | 'sponsorship'>(defaultMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [collegeName, setCollegeName] = useState('');
  const [instagram, setInstagram] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [detailField, setDetailField] = useState('');
  const [whyJoin, setWhyJoin] = useState('');
  // Sponsorship-specific
  const [roleInCollege, setRoleInCollege] = useState('Sponsorship / Fest Head');
  const [eventName, setEventName] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [expectedFootfall, setExpectedFootfall] = useState('1,000 - 3,000');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !whatsapp.trim() || !city.trim()) {
      setErrorMessage('Please complete your name, email, WhatsApp number, and city.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const now = new Date().toISOString();
      if (mode === 'sponsorship') {
        if (!collegeName.trim() || !eventName.trim()) {
          setErrorMessage('Please enter your college name and event/fest name.');
          setIsSubmitting(false);
          return;
        }
        const id = `spon_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        await saveSponsorshipRequestToFirestore({
          id,
          collegeName: collegeName.trim(),
          city: city.trim(),
          contactName: fullName.trim(),
          roleInCollege: roleInCollege.trim() || 'Student Representative',
          whatsapp: whatsapp.trim(),
          email: email.trim(),
          expectedFootfall,
          eventName: eventName.trim(),
          eventDate: eventDate.trim() || 'Upcoming Semester',
          sponsorshipType: detailField.trim() || 'Brand Stalls & Sampling',
          notes: whyJoin.trim() || undefined,
          source: typeof window !== 'undefined' ? window.location.pathname : '/',
          status: 'new',
          submittedAt: now,
          synced: false,
        });
      } else {
        const id = `vert_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        const rawUrl = portfolioUrl.trim();
        const safePortfolioUrl = rawUrl
          ? /^https?:\/\//i.test(rawUrl)
            ? rawUrl
            : `https://${rawUrl}`
          : undefined;
        await saveVerticalWaitlistToFirestore({
          id,
          vertical: mode,
          fullName: fullName.trim(),
          email: email.trim(),
          whatsapp: whatsapp.trim(),
          city: city.trim(),
          collegeName: collegeName.trim() || undefined,
          instagram: instagram.trim() || undefined,
          portfolioUrl: safePortfolioUrl,
          talentCategory: mode === 'talent_artist' ? detailField.trim() || 'Performer' : undefined,
          preferredDestination: mode === 'travel_trips' ? detailField.trim() || 'Goa / Mountains' : undefined,
          roleType: mode === 'career_connect' ? detailField.trim() || 'Internship' : undefined,
          whyJoin: whyJoin.trim() || undefined,
          source: typeof window !== 'undefined' ? window.location.pathname : '/',
          status: 'pending',
          submittedAt: now,
          synced: false,
        });
      }
      setIsSuccess(true);
    } catch (err) {
      console.error('Submission failed:', err);
      setErrorMessage('Could not submit right now. Please try again in a moment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[210] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            className="relative w-full max-w-2xl bg-[#08080C] text-white border border-[#FFB6D5]/30 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 my-8"
          >
            <button
              onClick={onClose}
              className="absolute top-6 right-6 p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
              aria-label="Close modal"
            >
              <X size={20} />
            </button>

            {!isSuccess ? (
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FFB6D5] bg-[#FFB6D5]/10 px-3 py-1 rounded-full mb-3 border border-[#FFB6D5]/20">
                  <Sparkles size={13} />
                  Genzverse 2026 Expansion Verticals
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
                  Request <span className="text-[#FFB6D5]">Early Access</span>
                </h2>

                <div className="flex flex-wrap gap-1.5 mb-5">
                  {NEW_VERTICALS.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setMode(v.id)}
                      className={`text-xs px-3 py-1.5 rounded-full border cursor-pointer transition-colors ${
                        mode === v.id
                          ? 'bg-[#FFB6D5] text-[#08080C] border-[#FFB6D5] font-bold'
                          : 'bg-[#12121A] text-zinc-400 border-white/10 hover:text-white'
                      }`}
                    >
                      {v.shortTitle}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setMode('sponsorship')}
                    className={`text-xs px-3 py-1.5 rounded-full border cursor-pointer transition-colors ${
                      mode === 'sponsorship'
                        ? 'bg-[#FFB6D5] text-[#08080C] border-[#FFB6D5] font-bold'
                        : 'bg-[#12121A] text-zinc-400 border-white/10 hover:text-white'
                    }`}
                  >
                    College Sponsorship
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full Name *"
                      className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                    />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email Address *"
                      className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                    />
                    <input
                      type="tel"
                      required
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="WhatsApp Number (+91...) *"
                      className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                    />
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FFB6D5]"
                    >
                      {STATE_CITY_HUBS.map((c) => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                      <option value="Other India">Other City (India)</option>
                    </select>
                    <input
                      type="text"
                      required={mode === 'sponsorship'}
                      value={collegeName}
                      onChange={(e) => setCollegeName(e.target.value)}
                      placeholder={mode === 'sponsorship' ? 'College / University Name *' : 'College Name (Optional)'}
                      className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                    />
                    {mode === 'sponsorship' ? (
                      <input
                        type="text"
                        required
                        value={eventName}
                        onChange={(e) => setEventName(e.target.value)}
                        placeholder="Fest / Event Name *"
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                      />
                    ) : (
                      <input
                        type="text"
                        value={instagram}
                        onChange={(e) => setInstagram(e.target.value)}
                        placeholder="Instagram / LinkedIn Handle"
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                      />
                    )}
                  </div>

                  {mode === 'sponsorship' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={roleInCollege}
                        onChange={(e) => setRoleInCollege(e.target.value)}
                        placeholder="Your Role (e.g. Sponsorship Head)"
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                      />
                      <input
                        type="text"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        placeholder="Tentative Dates"
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                      />
                      <input
                        type="text"
                        value={expectedFootfall}
                        onChange={(e) => setExpectedFootfall(e.target.value)}
                        placeholder="Expected Footfall"
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={detailField}
                        onChange={(e) => setDetailField(e.target.value)}
                        placeholder={
                          mode === 'talent_artist'
                            ? 'Talent Category (Singer, DHH, DJ, Standup...)'
                            : mode === 'travel_trips'
                            ? 'Dream Destination (Goa, Himachal, Rajasthan...)'
                            : mode === 'career_connect'
                            ? 'Target Role (Marketing, Tech, Design Intern...)'
                            : 'Preferred Vibe (Gigs, Meetups, Run Club, Games)'
                        }
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                      />
                      <input
                        type="text"
                        value={portfolioUrl}
                        onChange={(e) => setPortfolioUrl(e.target.value)}
                        placeholder="Portfolio / Reel / Resume Link (Optional)"
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                      />
                    </div>
                  )}

                  <textarea
                    rows={2}
                    value={whyJoin}
                    onChange={(e) => setWhyJoin(e.target.value)}
                    placeholder={
                      mode === 'city_experiences'
                        ? 'Why should you be on the invite list for Genzverse City Experiences?'
                        : 'Tell us a bit more about what you are looking for...'
                    }
                    className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                  />

                  {errorMessage && (
                    <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs">
                      {errorMessage}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#FFB6D5] text-[#08080C] hover:bg-white font-bold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? 'Submitting...' : <>Submit Request <ArrowRight size={16} /></>}
                  </button>
                </form>
              </div>
            ) : (
              <div className="py-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#FFB6D5]/15 border border-[#FFB6D5] mx-auto flex items-center justify-center text-[#FFB6D5]">
                  <CheckCircle size={32} />
                </div>
                <h3 className="text-2xl font-bold text-white">You’re on the List, {fullName}!</h3>
                <p className="text-sm text-zinc-400 max-w-md mx-auto">
                  Our city & vertical team reviews every invite manually. Watch your WhatsApp for early access drops.
                </p>
                <button
                  onClick={() => {
                    setIsSuccess(false);
                    onClose();
                  }}
                  className="bg-[#FFB6D5] text-[#08080C] font-bold px-6 py-3 rounded-xl text-sm cursor-pointer"
                >
                  Done
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
