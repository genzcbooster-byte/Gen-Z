import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle, ArrowRight, MessageCircle, ShieldCheck } from 'lucide-react';
import { saveApplicationToFirestore } from '../lib/googleSheets';
import { INTEREST_COMMUNITIES, WHATSAPP_OFFICIAL_URL } from '../data/communities';
import { SparkleDoodle } from './Doodles';

interface ApplyModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultRole?: string;
}

const ROLES = [
  { id: 'ambassador', title: 'Campus Ambassador', desc: 'Represent top brands on your campus & lead movements.' },
  { id: 'creator', title: 'Student Creator / Reel Maker', desc: 'Monetize your content & partner with national brands.' },
  { id: 'activations', title: 'Brand Activations & Events', desc: 'Host high-energy campus fests & experiential zones.' },
  { id: 'promoter', title: 'Campus Promoter', desc: 'Drive app signups, student surveys & community engagement.' },
];

export const ApplyModal: React.FC<ApplyModalProps> = ({ isOpen, onClose, defaultRole = 'ambassador' }) => {
  const [selectedRole, setSelectedRole] = useState(defaultRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [city, setCity] = useState('');
  const [collegeYear, setCollegeYear] = useState('2nd Year');
  const [instagram, setInstagram] = useState('');
  const [selectedCommunities, setSelectedCommunities] = useState<string[]>(['Main Community']);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const toggleCommunity = (name: string) => {
    setSelectedCommunities((prev) =>
      prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const digitsOnly = whatsapp.replace(/\D/g, '');
    if (!fullName.trim() || digitsOnly.length < 10 || !collegeName.trim() || !city.trim()) {
      setErrorMessage('Please enter your name, a valid 10-digit WhatsApp number, college name, and city.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const applicationId = `app_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const payload = {
        id: applicationId,
        fullName: fullName.trim(),
        age: '18-24',
        email: email.trim() || `${digitsOnly}@student.genzverse.space`,
        collegeName: collegeName.trim(),
        collegeYear,
        subjects: selectedRole,
        whatsapp: whatsapp.trim(),
        instagram: instagram.trim() || 'N/A',
        city: city.trim(),
        communities: selectedCommunities.length > 0 ? selectedCommunities : ['Main Community'],
        superpower: `Applied for ${selectedRole} via Genzverse Website`,
        heardAboutUs: 'Genzverse Website',
        whyJoin: `Interested in ${selectedRole} opportunities.`,
        source: typeof window !== 'undefined' ? window.location.pathname : '/',
        submittedAt: new Date().toISOString(),
        synced: false,
      };

      await saveApplicationToFirestore(payload);
      setIsSuccess(true);
    } catch (err: any) {
      console.error('Failed to submit application:', err);
      setErrorMessage('Could not save your application online right now. Please tap "Fast-Track on WhatsApp" below so we do not miss you!');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setIsSuccess(false);
    setFullName('');
    setEmail('');
    setWhatsapp('');
    setCollegeName('');
    setCity('');
    setInstagram('');
    setSelectedCommunities(['Main Community']);
    onClose();
  };

  // Fixed: includes India country code +91 (919316106151) so wa.me works reliably across devices
  const waFastTrackUrl = `${WHATSAPP_OFFICIAL_URL}?text=${encodeURIComponent(
    `Hey Genzverse Team! 👋 I want to fast-track my application as a ${
      selectedRole === 'ambassador' ? 'Campus Ambassador' : selectedRole
    }!\n\nName: ${fullName || 'Student'}\nCollege: ${collegeName || 'My College'}\nCity: ${city || 'India'}\nCommunities: ${selectedCommunities.join(', ')}`
  )}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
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
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="relative w-full max-w-2xl bg-[#08080C] text-white border border-[#FFB6D5]/30 rounded-3xl p-6 sm:p-8 shadow-[0_25px_60px_-15px_rgba(255,182,213,0.15)] z-10 overflow-hidden my-8"
          >
            <div className="absolute top-0 right-0 w-72 h-72 bg-[#FFB6D5]/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#FFB6D5]/5 rounded-full blur-3xl pointer-events-none" />

            <button
              onClick={onClose}
              className="absolute top-6 right-6 p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer z-20"
              aria-label="Close modal"
            >
              <X size={20} />
            </button>

            {!isSuccess ? (
              <div>
                <div className="mb-6">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FFB6D5] bg-[#FFB6D5]/10 px-3 py-1 rounded-full mb-3 border border-[#FFB6D5]/20">
                    <SparkleDoodle className="w-3.5 h-3.5 text-[#FFB6D5]" />
                    Fast-Track 2026 Batch
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    Apply as a <span className="text-[#FFB6D5]">Campus Leader</span>
                  </h2>
                  <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed">
                    Zero fees. Work with Dell, Samsung, ASUS & top brands. Flexible hours around your exams.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                      Choose Your Primary Role
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {ROLES.map((role) => (
                        <button
                          key={role.id}
                          type="button"
                          onClick={() => setSelectedRole(role.id)}
                          className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                            selectedRole === role.id
                              ? 'bg-[#FFB6D5]/15 border-[#FFB6D5] text-white shadow-[0_0_15px_rgba(255,182,213,0.15)]'
                              : 'bg-[#12121A] border-white/10 text-zinc-400 hover:border-white/20 hover:text-white'
                          }`}
                        >
                          <div className="text-xs sm:text-sm font-bold text-white flex items-center justify-between">
                            {role.title}
                            {selectedRole === role.id && <span className="w-2 h-2 rounded-full bg-[#FFB6D5]" />}
                          </div>
                          <div className="text-[11px] text-zinc-400 mt-0.5 line-clamp-1">{role.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Interest Communities Selector (Aligned with Genzverse's 7 Communities) */}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                      Select Communities You Vibe With
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {INTEREST_COMMUNITIES.map((comm) => {
                        const active = selectedCommunities.includes(comm.name);
                        return (
                          <button
                            key={comm.id}
                            type="button"
                            onClick={() => toggleCommunity(comm.name)}
                            className={`text-xs px-3 py-1 rounded-full border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#FFB6D5] text-[#08080C] border-[#FFB6D5] font-bold'
                                : 'bg-[#12121A] text-zinc-400 border-white/10 hover:text-white'
                            }`}
                          >
                            {comm.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        Full Name <span className="text-[#FFB6D5]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Aryan Sharma"
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        WhatsApp Number <span className="text-[#FFB6D5]">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="e.g. +91 98765 43210"
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        Email Address <span className="text-zinc-500 text-[10px]">(Recommended)</span>
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@college.edu"
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        College / University Name <span className="text-[#FFB6D5]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={collegeName}
                        onChange={(e) => setCollegeName(e.target.value)}
                        placeholder="e.g. KJ Somaiya / DU / IIT / SRM"
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        City & State <span className="text-[#FFB6D5]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g. Mumbai, Delhi, Surat, Pune, Jaipur"
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">Year of College</label>
                      <select
                        value={collegeYear}
                        onChange={(e) => setCollegeYear(e.target.value)}
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FFB6D5] cursor-pointer"
                      >
                        <option value="1st Year">1st Year (Fresher)</option>
                        <option value="2nd Year">2nd Year (Sophomore)</option>
                        <option value="3rd Year">3rd Year (Junior)</option>
                        <option value="4th Year">4th Year (Senior)</option>
                        <option value="Post-Graduation">Post-Graduation / Masters</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        Instagram / Portfolio <span className="text-zinc-500 text-[10px]">(Optional)</span>
                      </label>
                      <input
                        type="text"
                        value={instagram}
                        onChange={(e) => setInstagram(e.target.value)}
                        placeholder="@yourhandle"
                        className="w-full bg-[#12121A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFB6D5]"
                      />
                    </div>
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
                      className="w-full sm:flex-1 bg-[#FFB6D5] text-[#08080C] hover:bg-white font-bold py-3.5 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(255,182,213,0.3)] disabled:opacity-50"
                    >
                      {isSubmitting ? <>Submitting Application...</> : <>Submit Application <ArrowRight size={16} /></>}
                    </button>

                    <a
                      href={waFastTrackUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#12121A] hover:bg-[#1A1A26] border border-white/15 text-white text-xs font-semibold py-3.5 px-4 rounded-xl transition-colors whitespace-nowrap"
                    >
                      <MessageCircle size={15} className="text-[#25D366]" />
                      Fast-Track on WhatsApp
                    </a>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-[11px] text-zinc-500 pt-1">
                    <ShieldCheck size={13} className="text-[#FFB6D5]" />
                    <span>Your details are 100% private. We respond within 24–48 hours.</span>
                  </div>
                </form>
              </div>
            ) : (
              <div className="py-8 text-center space-y-5">
                <div className="w-16 h-16 rounded-full bg-[#FFB6D5]/15 border border-[#FFB6D5] mx-auto flex items-center justify-center text-[#FFB6D5] shadow-[0_0_25px_rgba(255,182,213,0.3)]">
                  <CheckCircle size={32} />
                </div>

                <div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-white">
                    Application Received, {fullName || 'Campus Leader'}! 🎉
                  </h3>
                  <p className="text-sm text-zinc-400 max-w-md mx-auto mt-2 leading-relaxed">
                    You've taken the first step to joining India's #1 student marketing force. Our community team will review your profile and message you on WhatsApp.
                  </p>
                </div>

                <div className="bg-[#12121A] border border-white/10 rounded-2xl p-4 max-w-md mx-auto text-left text-xs space-y-2">
                  <div className="flex items-center justify-between text-zinc-400">
                    <span>Role Selected:</span>
                    <span className="text-white font-semibold capitalize">{selectedRole}</span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-400">
                    <span>College:</span>
                    <span className="text-white font-semibold">{collegeName}</span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-400">
                    <span>Communities:</span>
                    <span className="text-[#FFB6D5] font-semibold">{selectedCommunities.join(', ')}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                  <a
                    href={waFastTrackUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-black font-bold px-6 py-3 rounded-xl transition-colors text-sm"
                  >
                    <MessageCircle size={16} />
                    Open WhatsApp Fast-Track
                  </a>

                  <button
                    onClick={handleReset}
                    className="bg-white/10 hover:bg-white/15 text-white font-semibold px-6 py-3 rounded-xl transition-colors text-sm cursor-pointer"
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
