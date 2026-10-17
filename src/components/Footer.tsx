import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, MessageCircle, Linkedin, Mail, Phone, MapPin, Shield, FileText } from 'lucide-react';
import { Marquee } from './Marquee';
import { SparkleDoodle } from './Doodles';
import { parseMD } from '../lib/markdown';

// @ts-ignore
import rawFooter from '../content/footer.md?raw';
const { data: footerData } = parseMD(rawFooter);

export const Footer = () => {
  const [legalModal, setLegalModal] = useState<string | null>(null);

  return (
    <footer className="bg-[#08080C] text-white pt-16 sm:pt-20 overflow-hidden border-t border-white/10 relative transition-colors duration-300">
      {/* Background ambient pink glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#FFB6D5]/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-[80rem] mx-auto px-6 sm:px-8 lg:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 sm:gap-12 mb-16 relative z-10">
        {/* Col 1: Brand & Gen-Z Mission */}
        <div className="space-y-4">
          <Link to="/" className="text-2xl font-black tracking-tight text-white flex items-center group">
            <div className="flex items-center">
              <span>{footerData.logo_text || "GENZVERSE"}</span>
              <span className="text-[#FFB6D5] group-hover:scale-125 transition-transform duration-300">.</span>
            </div>
          </Link>
          <p className="text-sm text-zinc-400 leading-relaxed max-w-xs">
            India's #1 Student-First Marketing Ecosystem. Connecting ambitious college creators & campus ambassadors with global brands.
          </p>
          <div className="pt-2 flex items-center gap-2 text-xs text-[#FFB6D5] font-semibold">
            <SparkleDoodle className="w-3.5 h-3.5 text-[#FFB6D5]" />
            <span>200+ Campuses · 1,00,000+ Ambassadors</span>
          </div>
        </div>

        {/* Col 2: Navigation */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#FFB6D5]">
            Explore
          </h4>
          <nav className="flex flex-col space-y-2 text-sm text-zinc-400">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <Link to="/work" className="hover:text-white transition-colors">Our Work</Link>
            <Link to="/blog" className="hover:text-white transition-colors">Blog & Insights</Link>
            <Link to="/students" className="hover:text-white transition-colors">For Students</Link>
            <Link to="/brands" className="hover:text-white transition-colors">For Brands</Link>
            <a href="/#about" className="hover:text-white transition-colors">About Genzverse</a>
            <Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link>
          </nav>
        </div>

        {/* Col 3: Direct Contact */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#FFB6D5]">
            Connect
          </h4>
          <div className="space-y-2.5 text-sm text-zinc-400">
            <a 
              href="mailto:info@genzverse.space" 
              className="flex items-center gap-2.5 hover:text-white transition-colors group"
            >
              <Mail size={15} className="text-[#FFB6D5] shrink-0" />
              <span className="truncate">info@genzverse.space</span>
            </a>
            <a 
              href="https://wa.me/9316106151" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 hover:text-white transition-colors"
            >
              <Phone size={15} className="text-[#FFB6D5] shrink-0" />
              <span>+91 93161-06151</span>
            </a>
            <div className="flex items-start gap-2.5 text-xs text-zinc-500 pt-1">
              <MapPin size={15} className="text-[#FFB6D5] shrink-0 mt-0.5" />
              <span>HQ: Surat, Gujarat · Active Pan-India in 50+ Cities</span>
            </div>
          </div>

          {/* Social Icons */}
          <div className="flex gap-2.5 pt-3">
            <a 
              href={footerData.instagram_link || "https://www.instagram.com/genzverse.io/"} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="w-9 h-9 rounded-full bg-white/5 border border-white/10 hover:border-[#FFB6D5] hover:text-[#FFB6D5] text-zinc-400 flex items-center justify-center transition-all"
              aria-label="Instagram"
            >
              <Instagram size={15} />
            </a>
            <a 
              href={footerData.whatsapp_link || "https://wa.me/9316106151"} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="w-9 h-9 rounded-full bg-white/5 border border-white/10 hover:border-[#FFB6D5] hover:text-[#FFB6D5] text-zinc-400 flex items-center justify-center transition-all"
              aria-label="WhatsApp"
            >
              <MessageCircle size={15} />
            </a>
            <a 
              href={footerData.linkedin_link || "https://in.linkedin.com/company/genzverse"} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="w-9 h-9 rounded-full bg-white/5 border border-white/10 hover:border-[#FFB6D5] hover:text-[#FFB6D5] text-zinc-400 flex items-center justify-center transition-all"
              aria-label="LinkedIn"
            >
              <Linkedin size={15} />
            </a>
          </div>
        </div>

        {/* Col 4: Trust & Legal Links */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#FFB6D5]">
            Trust & Legal
          </h4>
          <div className="flex flex-col space-y-2 text-sm text-zinc-400">
            <button
              onClick={() => setLegalModal('privacy')}
              className="text-left hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => setLegalModal('terms')}
              className="text-left hover:text-white transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
            <button
              onClick={() => setLegalModal('code')}
              className="text-left hover:text-white transition-colors cursor-pointer"
            >
              Campus Ambassador Code
            </button>
            <Link to="/organizer" className="text-xs text-zinc-500 hover:text-zinc-300 pt-2">
              Organizer Login →
            </Link>
          </div>
        </div>
      </div>

      {/* Big Watermark Wordmark */}
      <div className="relative overflow-hidden select-none pointer-events-none opacity-[0.04]">
        <h1 className="text-[18vw] leading-none font-black text-center tracking-tighter translate-y-1/4">
          GENZVERSE
        </h1>
      </div>

      {/* Bottom Ticker */}
      <div className="bg-[#040406] border-t border-white/10 py-3 overflow-hidden text-zinc-400 text-xs">
        <Marquee text={footerData.bottom_marquee || "© GENZVERSE 2024–2026 • INDIA'S #1 STUDENT MARKETING ECOSYSTEM • NO CAP • REAL EARNINGS • VERIFIED RESULTS • "} speed={22} />
      </div>

      {/* Legal Dialog Modal */}
      {legalModal && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0E0E14] border border-[#FFB6D5]/30 rounded-2xl p-6 sm:p-8 max-w-lg w-full text-white shadow-2xl relative">
            <h3 className="text-xl font-bold text-[#FFB6D5] mb-2 flex items-center gap-2">
              <Shield size={18} />
              {legalModal === 'privacy' && 'Privacy Policy'}
              {legalModal === 'terms' && 'Terms of Service'}
              {legalModal === 'code' && 'Campus Ambassador Code'}
            </h3>
            <div className="text-xs text-zinc-300 space-y-3 max-h-72 overflow-y-auto pr-2 leading-relaxed">
              {legalModal === 'privacy' && (
                <>
                  <p>Genzverse respects your privacy. All student information collected during applications (Name, Phone, College, Social Profiles) is utilized exclusively for campaign matching, gig payouts, and community communication.</p>
                  <p>We never sell, rent, or disclose personal student contact information to unauthorized third-party advertisers. All data is securely stored.</p>
                </>
              )}
              {legalModal === 'terms' && (
                <>
                  <p>By joining the Genzverse ecosystem or applying as an ambassador, students agree to participate in voluntary brand campaigns, follow professional campus decorum, and deliver verified project milestones.</p>
                  <p>Payouts are credited directly to student bank accounts or UPI upon milestone verification within agreed campaign cycles.</p>
                </>
              )}
              {legalModal === 'code' && (
                <>
                  <p>Genzverse ambassadors represent our values of authenticity, integrity, and peer respect on college campuses across India.</p>
                  <p>Zero spam, no fraudulent actions, and respectful collaboration with campus authorities and faculty are strictly enforced.</p>
                </>
              )}
            </div>
            <button
              onClick={() => setLegalModal(null)}
              className="mt-6 w-full py-2.5 bg-[#FFB6D5] text-[#08080C] hover:bg-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </footer>
  );
};
