import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, Sparkles, CheckCircle2, Trophy, Users, Building, 
  TrendingUp, Award, Zap, Compass, ShieldCheck, ChevronRight, 
  ExternalLink, MessageCircle, Star, Target, Megaphone, Calendar
} from 'lucide-react';
import { Marquee } from '../components/Marquee';
import { SlotCounter } from '../components/SlotCounter';
import { BRANDS } from '../data/brands';
import { LEADERBOARD_DATA } from '../data/leaderboard';
import { useSEO } from '../hooks/useSEO';
import { ApplyModal } from '../components/ApplyModal';
import { BrandInquiryModal } from '../components/BrandInquiryModal';
import { 
  SparkleDoodle, ArrowDoodle, CrownDoodle 
} from '../components/Doodles';

// Verified Figures (Slot Machine Animation on 200+, 1,00,000+, 100+ Brand Campaigns)
const STATS = [
  {
    value: "200",
    suffix: "+",
    useSlotCounter: true,
    label: "Colleges Pan-India",
    context: "Campuses with active Genzverse student ambassadors"
  },
  {
    value: "1,00,000",
    suffix: "+",
    useSlotCounter: true,
    label: "Active Student Ambassadors",
    context: "Ambitious campus leaders and creators in our force"
  },
  {
    value: "100",
    suffix: "+",
    useSlotCounter: true,
    label: "Brand Campaigns Executed",
    context: "For Dell, Samsung, Gemini, ASUS, EatSure & more"
  },
  {
    value: "1,69,107",
    prefix: "₹",
    suffix: "+",
    useSlotCounter: true,
    label: "Highest Student Payout",
    context: "Transparent earnings credited via direct bank/UPI"
  }
];

// Why Join: 4 Core Benefits
const BENEFITS = [
  {
    id: "brand-exposure",
    number: "01",
    title: "Brand Exposure",
    headline: "Direct Partnerships with Global Giants",
    description: "Get appointed to lead high-profile initiatives on your campus for industry heavyweights like Dell Gaming, Samsung AI, Google Gemini, and ASUS ROG.",
    highlight: "Dell · Samsung · Gemini · ASUS · EatSure",
    badge: "Resume Gold"
  },
  {
    id: "skill-development",
    number: "02",
    title: "Skill Development",
    headline: "Real Experiential Marketing & Leadership",
    description: "Move beyond theoretical college clubs. Gain hands-on mastery in on-ground event management, micro-influencer scripting, viral distribution, and team leadership.",
    highlight: "Live Production · Budgeting · Public Speaking",
    badge: "Career Ready"
  },
  {
    id: "flexible-opportunities",
    number: "03",
    title: "Flexible Opportunities",
    headline: "Work Completely on Your Own Schedule",
    description: "Academics always come first. Choose projects that fit around your class timetable, semester exams, and assignment deadlines with zero penalties or mandatory hours.",
    highlight: "100% Student-First · Exam Friendly",
    badge: "Zero Stress"
  },
  {
    id: "community",
    number: "04",
    title: "Vibrant Community",
    headline: "National Network of 1,00,000+ Student Leaders",
    description: "Exchange ideas, collaborate on content, and build lifelong connections with the sharpest college creators, society heads, and student innovators across 50+ Indian cities.",
    highlight: "Delhi · Mumbai · Bengaluru · Pune · 50+ Cities",
    badge: "Elite Peers"
  }
];

// Campaign Cards: 4 Core Campaign Types
const CAMPAIGN_TYPES = [
  {
    id: "brand-activations",
    title: "Brand Activations",
    tagline: "Immersive Campus Fests & Experiential Zones",
    description: "High-octane physical brand installations, gaming tournament arenas, and product experience centers built directly inside major university fests.",
    examples: [
      { name: "Dell Gaming Tour", stat: "750+ Campus Gamers", city: "10+ Cities" },
      { name: "ASUS ROG Fest", stat: "300+ Live Participants", city: "Multi-City" }
    ],
    accent: "from-[#FFB6D5]/20 to-transparent",
    deliverable: "Physical Product Demos & Footfall"
  },
  {
    id: "influencer-campaigns",
    title: "Influencer Campaigns",
    tagline: "High-Converting Student Creator Waves",
    description: "Hyper-local reels, TikTok-style UGC, and Instagram story takeovers produced by students who understand what genuinely resonates with Gen-Z peers.",
    examples: [
      { name: "District App Wave", stat: "4,000+ Stories Posted", city: "Pan-India" },
      { name: "Bombay Shaving Co", stat: "Viral College Reels", city: "Campus Wide" }
    ],
    accent: "from-[#FF80AB]/20 to-transparent",
    deliverable: "Organic Engagement & Social Hype"
  },
  {
    id: "campus-promotions",
    title: "Campus Promotions",
    tagline: "Targeted Student Actions & App Adoption",
    description: "Hyper-targeted student signup drives, event ticket reservations, food fest sampling, and verified app downloads driven by trusted campus peers.",
    examples: [
      { name: "Zuno Youth Rollout", stat: "5,000+ Verified Actions", city: "Top Universities" },
      { name: "EatSure Craving Wave", stat: "1,500+ Verified Orders", city: "Campus Clusters" }
    ],
    accent: "from-[#FFB6D5]/20 to-transparent",
    deliverable: "Measurable Conversions & Signups"
  },
  {
    id: "ambassador-programs",
    title: "Ambassador Programs",
    tagline: "Semester-Long Campus Representation",
    description: "Dedicated campus leadership councils who represent partner brands year-round, run collegiate tech chapters, and manage university partnerships.",
    examples: [
      { name: "Gemini AI Campus Hub", stat: "1,510 New Active Members", city: "Tech Campuses" },
      { name: "Royal Enfield Tour", stat: "5 North-East Colleges", city: "Guwahati" }
    ],
    accent: "from-[#FFA4C8]/20 to-transparent",
    deliverable: "Long-term Brand Loyalty"
  }
];

// Verified Student Testimonials from Actual Network
const TESTIMONIALS = [
  {
    name: "Surya",
    college: "Delhi University",
    city: "Delhi",
    role: "Top Campus Ambassador",
    earnings: "₹1,69,107 Earned",
    quote: "Representing tech and gaming brands on campus completely redefined my college journey. I gained hands-on marketing leadership, ran massive multi-college tournaments, and funded my entire final year."
  },
  {
    name: "Navya",
    college: "IP University",
    city: "Delhi",
    role: "Brand Activations Lead",
    earnings: "₹97,000 Earned",
    quote: "The flexibility is what makes Genzverse special. I scheduled brand activations between my classes and never missed an exam. Real brands, direct UPI payouts, and legitimate experience for my resume."
  },
  {
    name: "Kaustav",
    college: "Cotton University",
    city: "Guwahati",
    role: "Regional Campus Lead",
    earnings: "₹30,000 Earned",
    quote: "Managing the Royal Enfield Guwahati college expedition was incredible. Genzverse trusts students with real marketing autonomy, professional equipment, and prompt earnings."
  },
  {
    name: "Ganesh",
    college: "Mumbai University",
    city: "Mumbai",
    role: "Campus Event Host",
    earnings: "₹21,100 Earned",
    quote: "No joining fees, no false promises. You work on high-energy campaigns with brands like Dell and EatSure, and payouts hit your account transparently within days."
  },
  {
    name: "Sairaj",
    college: "Pune University",
    city: "Pune",
    role: "Student Creator",
    earnings: "₹12,260 Earned",
    quote: "I learned more about experiential marketing and creator distribution in 3 months with Genzverse than any textbook taught me. It's the ultimate launchpad for Indian students."
  }
];

export const Home = () => {
  useSEO({
    title: "Genzverse | Connecting Brands with India's Gen Z & Student Communities",
    description: "Connect with 80+ leading brands, lead campus ambassador campaigns, and earn verified student payouts across 200+ colleges and 50+ cities.",
    keywords: "genzverse, campus ambassador india, student marketing ecosystem, gen z marketing agency india, college brand activations",
    canonicalPath: "/",
    schema: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Is there any registration fee to apply as a Campus Ambassador?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "No! Joining the Genzverse student network is 100% free. We never charge students for registration, onboarding, portal access, or career opportunities."
          }
        },
        {
          "@type": "Question",
          "name": "How do payouts work and when do I get paid?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "All campaign payouts are agreed upon upfront and credited directly via bank transfer or UPI within 7–14 days of verified milestone completion."
          }
        },
        {
          "@type": "Question",
          "name": "Can I manage ambassador gigs during exam season?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Absolutely. Our platform is 100% student-first. All projects are voluntary and flexible—you choose only campaigns that match your semester workload."
          }
        },
        {
          "@type": "Question",
          "name": "How long does the application review process take?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "We review submissions on a rolling basis. You will typically receive an onboarding message from our community team on WhatsApp within 24–48 hours."
          }
        }
      ]
    }
  });

  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [selectedRoleForModal, setSelectedRoleForModal] = useState('ambassador');
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // Listen to global open-apply-modal event dispatched from Navbar/Footer
  useEffect(() => {
    const handleOpen = () => {
      setSelectedRoleForModal('ambassador');
      setIsApplyModalOpen(true);
    };
    window.addEventListener('open-apply-modal', handleOpen);
    return () => window.removeEventListener('open-apply-modal', handleOpen);
  }, []);

  const openApplyWithRole = (role: string) => {
    setSelectedRoleForModal(role);
    setIsApplyModalOpen(true);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-[#08080C] text-white selection:bg-[#FFB6D5] selection:text-[#08080C] min-h-screen overflow-x-hidden relative">
      {/* Blended Checks Background Layer */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute inset-0 bg-checks-blended opacity-40" />
        <div className="absolute inset-0 bg-checks-checkerboard opacity-60" />
        {/* Soft radial vignette blending checks smoothly across the dark canvas */}
        <div 
          className="absolute inset-0" 
          style={{
            background: 'radial-gradient(ellipse 90% 80% at 50% 20%, transparent 15%, rgba(8, 8, 12, 0.4) 55%, rgba(8, 8, 12, 0.85) 100%)'
          }}
        />
      </div>

      {/* =========================================================================
          SECTION 2: HERO SECTION
          "Welcome to Genzverse" on the left & Baby pink Genzverse Logo on the right
      ========================================================================= */}
      <section className="relative z-10 pt-16 pb-16 md:pt-24 md:pb-24 px-4 sm:px-6 md:px-12 overflow-hidden">
        {/* Subtle Ambient Pink Glow Backdrops */}
        <div className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[38rem] h-[38rem] bg-[#FFB6D5]/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-10 right-10 w-80 h-80 bg-[#FFB6D5]/15 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-[80rem] mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 xl:gap-20 items-center">
            
            {/* LEFT SIDE: "Welcome to Genzverse" headline, copy, and CTAs */}
            <div className="lg:col-span-7 flex flex-col items-start text-left">
              {/* Trust Kicker with Doodles */}
              <div className="inline-flex items-center gap-2 text-xs font-soehne font-bold uppercase tracking-wider text-[#FFB6D5] bg-[#FFB6D5]/10 border border-[#FFB6D5]/20 rounded-full px-4 py-1.5 mb-6 backdrop-blur-md">
                <SparkleDoodle className="w-3.5 h-3.5 text-[#FFB6D5]" />
                <span>India's #1 Student Marketing Ecosystem</span>
                <span className="text-zinc-500 font-normal">·</span>
                <span className="text-zinc-300">2026 Batch Live</span>
              </div>

              {/* Main Headline - Ultra Bold Maximalist Gen Z Aesthetic */}
              <div className="relative mb-6">
                {/* Floating Gen Z mini-tag */}
                <div className="inline-block mb-3">
                  <span className="text-[10px] sm:text-xs font-unbounded font-black tracking-widest uppercase bg-[#FFB6D5] text-[#08080C] px-3 py-1 rounded-sm rotate-[-2deg] shadow-[3px_3px_0px_#FFA4C8] inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#08080C] animate-ping" />
                    GEN-Z TAKEOVER
                  </span>
                </div>

                <h1 className="font-unbounded tracking-tight leading-[0.98] select-none">
                  {/* Line 1: CONNECTING BRANDS */}
                  <span className="block text-4xl sm:text-6xl md:text-7xl xl:text-8xl font-black uppercase text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)]">
                    Connecting <span className="text-zinc-100">Brands</span>
                  </span>
                  
                  {/* Line 2: WITH YOUTH - Maximalist Baby Pink & White Highlight */}
                  <span className="block mt-1 sm:mt-2 text-4xl sm:text-6xl md:text-7xl xl:text-8xl font-black uppercase">
                    <span className="text-white/80 font-bold lowercase tracking-normal italic font-accent text-3xl sm:text-5xl md:text-6xl mr-2 sm:mr-3 align-middle">
                      with
                    </span>
                    <span className="relative inline-block">
                      <span className="text-[#FFB6D5] drop-shadow-[0_0_30px_rgba(255,182,213,0.5)]">
                        YOUTH
                      </span>
                      {/* Maximalist Underline Doodle Accent */}
                      <svg className="absolute -bottom-2 sm:-bottom-3 left-0 w-full h-3 sm:h-4 text-[#FFA4C8]" viewBox="0 0 200 12" fill="none" preserveAspectRatio="none">
                        <path d="M2 9C50 2 150 2 198 8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                      </svg>
                    </span>
                    <span className="text-[#FFB6D5] ml-1">.</span>
                  </span>
                </h1>
              </div>

              {/* Concise Homepage Hero Copy in older body font (font-soehne) */}
              <p className="text-base sm:text-lg font-soehne text-zinc-300 max-w-xl leading-relaxed mb-8">
                Connect with India’s leading brands, lead campaigns on your campus, and earn real money while building your career. Join 1,00,000+ student ambassadors shaping youth culture across 200+ colleges.
              </p>

              {/* Explicit Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto relative">
                {/* 1. Primary Pink Apply Now Button */}
                <button
                  onClick={() => openApplyWithRole('ambassador')}
                  className="w-full sm:w-auto bg-[#FFB6D5] hover:bg-white text-[#08080C] font-soehne font-extrabold text-sm sm:text-base px-8 py-4 rounded-full transition-all duration-300 flex items-center justify-center gap-2.5 shadow-[0_0_25px_rgba(255,182,213,0.35)] hover:shadow-[0_0_35px_rgba(255,182,213,0.55)] hover:-translate-y-1 cursor-pointer group"
                >
                  <span>Apply Now</span>
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>

                {/* 2. For Brands B2B Lead Trigger */}
                <button
                  onClick={() => setIsBrandModalOpen(true)}
                  className="w-full sm:w-auto bg-[#12121A] hover:bg-[#1A1A24] text-white border border-white/20 hover:border-[#FFB6D5]/50 font-soehne font-bold text-sm sm:text-base px-7 py-4 rounded-full transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>For Brands</span>
                  <ChevronRight size={18} className="text-[#FFB6D5]" />
                </button>

                {/* Playful curved arrow doodle pointing to Apply Now */}
                <div className="hidden xl:block absolute -right-28 -top-8 pointer-events-none text-left">
                  <ArrowDoodle className="w-16 h-12 text-[#FFB6D5]" />
                  <span className="text-[11px] font-soehne font-bold text-[#FFB6D5] block -mt-1 ml-4 tracking-wider uppercase">
                    Zero Fees
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE: Baby Pink Genzverse Logo - sized harmoniously with generous breathing room */}
            <div className="lg:col-span-5 flex items-center justify-center lg:justify-end relative lg:pl-6">
              <div className="relative flex items-center justify-center group">
                <img 
                  src="/logo.png" 
                  alt="Genzverse Logo" 
                  className="relative w-52 sm:w-64 md:w-72 lg:w-[19rem] xl:w-[21.5rem] h-auto object-contain transition-transform duration-500 hover:scale-105" 
                />
              </div>
            </div>

          </div>
        </div>

        {/* Brand Partner Strip under Hero */}
        <div className="max-w-[80rem] mx-auto mt-16 sm:mt-20 pt-8 border-t border-white/10">
          <div className="text-center text-xs font-soehne font-semibold uppercase tracking-widest text-zinc-500 mb-6">
            Trusted by Leading Global & National Brands
          </div>
          <div className="bg-[#0C0C12] border border-white/10 rounded-2xl py-3 overflow-hidden">
            <Marquee 
              text={BRANDS.map(b => b.name).join("  •  ") + "  •  "} 
              speed={28} 
              className="text-sm font-soehne font-bold text-zinc-300 uppercase tracking-widest"
            />
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: IMPACT STATS
          Subheadings in older font (font-canela) & Body in older font (font-soehne)
      ========================================================================= */}
      <section className="py-16 md:py-24 px-4 sm:px-6 md:px-12 bg-[#0A0A0F] border-y border-white/10 relative">
        <div className="max-w-[80rem] mx-auto">
          
          <div className="text-center max-w-2xl mx-auto mb-14">
            <div className="inline-flex items-center gap-2 text-xs font-soehne font-bold uppercase tracking-wider text-[#FFB6D5] mb-2">
              <SparkleDoodle className="w-3.5 h-3.5 text-[#FFB6D5]" />
              Verified Community Impact
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-canela font-bold tracking-tight text-white">
              Numbers Backed by <span className="text-[#FFB6D5]">Real Results</span>
            </h2>
            <p className="text-sm font-soehne text-zinc-400 mt-2">
              Every figure published is directly verified across our campus rosters and transparent payout records.
            </p>
          </div>

          {/* 4 Impact Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STATS.map((stat, i) => (
              <div
                key={i}
                className="bg-[#0F0F16] border border-white/10 hover:border-[#FFB6D5]/40 rounded-3xl p-6 sm:p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(255,182,213,0.08)] flex flex-col justify-between group"
              >
                <div>
                  <div className="text-xs font-soehne font-semibold text-zinc-500 uppercase tracking-widest mb-3">
                    0{i + 1} · Metric
                  </div>
                  <div className="text-4xl sm:text-5xl font-soehne font-semibold tracking-tight text-white group-hover:text-[#FFB6D5] transition-colors">
                    {stat.useSlotCounter ? (
                      <SlotCounter value={stat.value} prefix={(stat as any).prefix} suffix={stat.suffix} />
                    ) : (
                      stat.value
                    )}
                  </div>
                  <div className="text-base font-soehne font-bold text-white mt-2">
                    {stat.label}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 text-xs font-soehne text-zinc-400 leading-relaxed">
                  {stat.context}
                </div>
              </div>
            ))}
          </div>

          {/* Payout Transparency Link */}
          <div className="mt-10 text-center">
            <Link
              to="/students"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-soehne font-bold text-[#FFB6D5] hover:text-white transition-colors"
            >
              <span>Explore Verified Hall of Fame & Top Earners</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: WHY JOIN
          Subheadings in older font (font-canela) & Body in older font (font-soehne)
      ========================================================================= */}
      <section className="py-20 md:py-28 px-4 sm:px-6 md:px-12 relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-0 w-80 h-80 bg-[#FFB6D5]/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-[80rem] mx-auto">
          
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6 border-b border-white/10 pb-8">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-soehne font-bold uppercase tracking-wider text-[#FFB6D5] mb-2">
                <SparkleDoodle className="w-3.5 h-3.5 text-[#FFB6D5]" />
                The Ambassador Advantage
              </div>
              <h2 className="text-3xl sm:text-5xl font-canela font-bold tracking-tight text-white">
                Why Top Students <span className="text-[#FFB6D5]">Join Genzverse</span>
              </h2>
            </div>
            <p className="text-sm font-soehne text-zinc-400 max-w-md">
              We bridge the divide between theoretical academics and practical, paid marketing careers before graduation.
            </p>
          </div>

          {/* 4 Core Benefits Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {BENEFITS.map((benefit) => (
              <div
                key={benefit.id}
                className="bg-[#0F0F16] border border-white/10 hover:border-[#FFB6D5]/40 rounded-3xl p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(255,182,213,0.08)] flex flex-col justify-between group relative overflow-hidden"
              >
                {/* Top Subtle Gradient Edge */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#FFB6D5]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-2xl font-soehne font-bold text-[#FFB6D5]/40 group-hover:text-[#FFB6D5] transition-colors">
                      {benefit.number}
                    </span>
                    <span className="text-xs font-soehne font-semibold text-zinc-400 uppercase tracking-wider bg-white/5 border border-white/10 px-3 py-1 rounded-full">
                      {benefit.badge}
                    </span>
                  </div>

                  <h3 className="text-2xl font-canela font-bold text-white mb-2 group-hover:text-[#FFB6D5] transition-colors">
                    {benefit.title}
                  </h3>
                  <div className="text-sm font-soehne font-semibold text-zinc-300 mb-3">
                    {benefit.headline}
                  </div>
                  <p className="text-sm font-soehne text-zinc-400 leading-relaxed">
                    {benefit.description}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-soehne">
                  <span className="font-semibold text-zinc-300">{benefit.highlight}</span>
                  <button
                    onClick={() => openApplyWithRole('ambassador')}
                    className="text-[#FFB6D5] hover:text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    Apply Now <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* =========================================================================
          SECTION 5: CAMPAIGN CARDS
          Subheadings in older font (font-canela) & Body in older font (font-soehne)
      ========================================================================= */}
      <section id="campaigns" className="py-20 md:py-28 px-4 sm:px-6 md:px-12 bg-[#0A0A0F] border-y border-white/10 relative">
        <div className="max-w-[80rem] mx-auto">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 text-xs font-soehne font-bold uppercase tracking-wider text-[#FFB6D5] mb-2">
              <SparkleDoodle className="w-3.5 h-3.5 text-[#FFB6D5]" />
              Campaign Architecture
            </div>
            <h2 className="text-3xl sm:text-5xl font-canela font-bold tracking-tight text-white">
              The 4 Core <span className="text-[#FFB6D5]">Campaign Pillars</span>
            </h2>
            <p className="text-sm font-soehne text-zinc-400 mt-2">
              From high-octane fest takeovers to viral creator waves, explore how student ambassadors power movements for India's best brands.
            </p>
          </div>

          {/* 4 Campaign Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {CAMPAIGN_TYPES.map((campaign, i) => (
              <div
                key={campaign.id}
                className="bg-[#0F0F16] border border-white/10 hover:border-[#FFB6D5]/40 rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_15px_30px_rgba(255,182,213,0.1)] group"
              >
                <div>
                  <div className="text-xs font-soehne font-bold uppercase tracking-wider text-[#FFB6D5] mb-2">
                    Pillar 0{i + 1}
                  </div>
                  <h3 className="text-2xl font-canela font-bold text-white mb-1">
                    {campaign.title}
                  </h3>
                  <div className="text-xs font-soehne text-zinc-400 font-medium mb-4">
                    {campaign.tagline}
                  </div>
                  <p className="text-xs sm:text-sm font-soehne text-zinc-400 leading-relaxed mb-6">
                    {campaign.description}
                  </p>
                </div>

                <div>
                  {/* Verified Examples list */}
                  <div className="space-y-2 mb-6">
                    <div className="text-[11px] font-soehne font-bold text-zinc-500 uppercase tracking-wider">
                      Verified Case Examples
                    </div>
                    {campaign.examples.map((ex, idx) => (
                      <div key={idx} className="bg-[#14141E] border border-white/5 rounded-xl p-2.5 text-xs font-soehne flex justify-between items-center">
                        <span className="font-semibold text-white">{ex.name}</span>
                        <span className="text-[#FFB6D5] font-bold text-[11px]">{ex.stat}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => openApplyWithRole(campaign.id === 'influencer-campaigns' ? 'creator' : 'ambassador')}
                    className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-[#FFB6D5] hover:text-[#08080C] text-xs font-soehne font-bold text-white transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    Join {campaign.title} <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Work Case Studies Link */}
          <div className="mt-12 text-center">
            <Link
              to="/work"
              className="inline-flex items-center gap-2 text-sm font-soehne font-bold text-white hover:text-[#FFB6D5] transition-colors"
            >
              <span>Explore All Verified Work & Campaigns</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 6: AMBASSADOR CTA
          Subheadings in older font (font-canela) & Body in older font (font-soehne)
      ========================================================================= */}
      <section className="py-20 md:py-28 px-4 sm:px-6 md:px-12 relative overflow-hidden">
        <div className="max-w-[76rem] mx-auto">
          
          {/* Main Black & Pink Container */}
          <div className="relative rounded-[2.5rem] bg-gradient-to-br from-[#12121C] via-[#0D0D14] to-[#08080C] border-2 border-[#FFB6D5]/40 p-8 sm:p-12 md:p-16 shadow-[0_0_60px_rgba(255,182,213,0.15)] overflow-hidden">
            
            {/* Ambient Pink Glow Backdrops */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-[#FFB6D5]/15 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#FF80AB]/10 rounded-full blur-[90px] pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              
              {/* Copy Side */}
              <div className="lg:col-span-8 text-left">
                <div className="inline-flex items-center gap-2 text-xs font-soehne font-bold uppercase tracking-wider text-[#FFB6D5] bg-[#FFB6D5]/15 border border-[#FFB6D5]/30 rounded-full px-3.5 py-1 mb-4">
                  <CrownDoodle className="w-3.5 h-3.5 text-[#FFB6D5]" />
                  <span>2026 Campus Ambassador Recruitment</span>
                </div>

                <h2 className="text-3xl sm:text-5xl md:text-6xl font-canela font-bold tracking-tight text-white leading-[1.05] mb-4">
                  Become a Genzverse <br />
                  <span className="text-[#FFB6D5]">Campus Ambassador</span>
                </h2>

                <p className="text-sm sm:text-base font-soehne text-zinc-300 max-w-xl leading-relaxed mb-8">
                  Step up as the official voice of India's biggest brands on your campus. Earn real gig payouts, organize premier fests, build an unmatched resume, and join the top 1% student leaders.
                </p>

                {/* Perks Checklist */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-soehne text-zinc-200">
                    <CheckCircle2 size={16} className="text-[#FFB6D5] shrink-0" />
                    <span>Direct UPI Payouts for Every Milestone</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-soehne text-zinc-200">
                    <CheckCircle2 size={16} className="text-[#FFB6D5] shrink-0" />
                    <span>Official Letter of Recommendation (LOR)</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-soehne text-zinc-200">
                    <CheckCircle2 size={16} className="text-[#FFB6D5] shrink-0" />
                    <span>Free Brand Merchandise & VIP Fest Passes</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-soehne text-zinc-200">
                    <CheckCircle2 size={16} className="text-[#FFB6D5] shrink-0" />
                    <span>100% Free to Join · Zero Upfront Fees</span>
                  </div>
                </div>

                {/* Actions Row */}
                <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
                  <button
                    onClick={() => openApplyWithRole('ambassador')}
                    className="bg-[#FFB6D5] hover:bg-white text-[#08080C] font-soehne font-extrabold text-sm sm:text-base px-8 py-4 rounded-full transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(255,182,213,0.4)] hover:shadow-[0_0_35px_rgba(255,182,213,0.6)] cursor-pointer group"
                  >
                    <span>Apply Now</span>
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </button>

                  <a
                    href="https://wa.me/919316106151?text=Hi%20Genzverse!%20I%20want%20to%20apply%20as%20a%20Campus%20Ambassador%20for%20my%20college"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#14141E] hover:bg-[#1A1A28] border border-white/20 text-white font-soehne font-bold text-sm px-6 py-4 rounded-full transition-colors flex items-center justify-center gap-2"
                  >
                    <MessageCircle size={17} className="text-[#25D366]" />
                    <span>Fast-Track on WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Side Accent Box */}
              <div className="lg:col-span-4 bg-[#08080C]/80 border border-white/10 rounded-3xl p-6 sm:p-7 backdrop-blur-md">
                <div className="text-xs font-soehne font-bold text-[#FFB6D5] uppercase tracking-wider mb-2">
                  Selection Snapshot
                </div>
                <div className="text-xl font-canela font-bold text-white mb-4">
                  What We Look For:
                </div>
                <ul className="space-y-3 text-xs font-soehne text-zinc-300">
                  <li className="flex items-start gap-2">
                    <span className="text-[#FFB6D5] font-bold">1.</span>
                    <span>Active college student in any Indian university or institute.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#FFB6D5] font-bold">2.</span>
                    <span>Passionate about marketing, event planning, or content creation.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#FFB6D5] font-bold">3.</span>
                    <span>Good communication skills & campus connections.</span>
                  </li>
                </ul>

                <div className="mt-6 pt-4 border-t border-white/10 text-[11px] font-soehne text-zinc-400">
                  ⚡ Applications reviewed within 24–48 hours. Limited seats per campus.
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* =========================================================================
          SECTION 7: TESTIMONIALS
          Subheadings in older font (font-canela) & Body in older font (font-soehne)
      ========================================================================= */}
      <section className="py-20 md:py-28 px-4 sm:px-6 md:px-12 bg-[#0A0A0F] border-t border-white/10 relative">
        <div className="max-w-[80rem] mx-auto">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6 border-b border-white/10 pb-8">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-soehne font-bold uppercase tracking-wider text-[#FFB6D5] mb-2">
                <SparkleDoodle className="w-3.5 h-3.5 text-[#FFB6D5]" />
                Student Voices
              </div>
              <h2 className="text-3xl sm:text-5xl font-canela font-bold tracking-tight text-white">
                Real Reviews from <span className="text-[#FFB6D5]">Real Ambassadors</span>
              </h2>
            </div>
            <p className="text-sm font-soehne text-zinc-400 max-w-md">
              Hear directly from college students across India who scaled their skills and earned genuine payouts with Genzverse.
            </p>
          </div>

          {/* Testimonial Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, idx) => (
              <div
                key={idx}
                className="bg-[#0F0F16] border border-white/10 hover:border-[#FFB6D5]/40 rounded-3xl p-7 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(255,182,213,0.08)] group"
              >
                <div>
                  {/* Rating & Earnings Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex text-[#FFB6D5] gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={14} fill="currentColor" />
                      ))}
                    </div>
                    <span className="text-xs font-soehne font-bold text-[#FFB6D5] bg-[#FFB6D5]/10 px-2.5 py-0.5 rounded-full border border-[#FFB6D5]/20">
                      {t.earnings}
                    </span>
                  </div>

                  {/* Review Text */}
                  <p className="text-sm font-soehne text-zinc-300 leading-relaxed italic mb-6">
                    "{t.quote}"
                  </p>
                </div>

                {/* Author Info */}
                <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                  <div>
                    <h4 className="font-canela font-bold text-white text-base group-hover:text-[#FFB6D5] transition-colors">
                      {t.name}
                    </h4>
                    <div className="text-xs font-soehne text-zinc-400">
                      {t.college} · {t.city}
                    </div>
                  </div>
                  <div className="text-[11px] font-soehne font-semibold text-zinc-500 uppercase tracking-wider">
                    {t.role}
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* =========================================================================
          ABOUT & FAQ SECTION (Supports navigation to /#about)
          (The movement built by genz for genz and its paragraph KEPT AS IS per user request)
      ========================================================================= */}
      <section id="about" className="py-20 md:py-28 px-4 sm:px-6 md:px-12 relative overflow-hidden">
        <div className="max-w-[64rem] mx-auto">
          
          {/* About Movement Intro (DO NOT CHANGE: whole one part of the movement built by genz for genz and its paragraph) */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FFB6D5] mb-2">
              <SparkleDoodle className="w-3.5 h-3.5 text-[#FFB6D5]" />
              The Movement
            </div>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white mb-6">
              Built by Gen Z, <span className="text-[#FFB6D5]">For Gen Z</span>
            </h2>
            <p className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-2xl mx-auto">
              Genzverse was founded in 2024 with a singular mission: empower Indian college students to monetize their skills, lead campus movements, and collaborate with world-class brands without compromising on their education.
            </p>
          </div>

          {/* Quick FAQ Accordion */}
          <div className="space-y-4">
            <div className="text-xs font-soehne font-bold text-[#FFB6D5] uppercase tracking-wider mb-2">
              Frequently Asked Questions
            </div>

            {[
              {
                q: "Is there any registration fee to apply as a Campus Ambassador?",
                a: "No! Joining the Genzverse student network is 100% free. We never charge students for registration, onboarding, portal access, or career opportunities."
              },
              {
                q: "How do payouts work and when do I get paid?",
                a: "All campaign payouts are agreed upon upfront and credited directly via bank transfer or UPI within 7–14 days of verified milestone completion."
              },
              {
                q: "Can I manage ambassador gigs during exam season?",
                a: "Absolutely. Our platform is 100% student-first. All projects are voluntary and flexible—you choose only campaigns that match your semester workload."
              },
              {
                q: "How long does the application review process take?",
                a: "We review submissions on a rolling basis. You will typically receive an onboarding message from our community team on WhatsApp within 24–48 hours."
              }
            ].map((faq, i) => (
              <div 
                key={i}
                className="bg-[#0F0F16] border border-white/10 rounded-2xl overflow-hidden transition-colors"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                  className="w-full p-5 text-left flex justify-between items-center gap-4 cursor-pointer hover:bg-white/5 transition-colors"
                >
                  <span className="font-canela font-bold text-base sm:text-lg text-white">{faq.q}</span>
                  <span className={`text-[#FFB6D5] font-bold text-xl transition-transform ${activeFaq === i ? 'rotate-45' : ''}`}>
                    +
                  </span>
                </button>
                {activeFaq === i && (
                  <div className="px-5 pb-5 text-sm font-soehne text-zinc-400 leading-relaxed border-t border-white/5 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Bottom Fast Track Banner */}
          <div className="mt-16 bg-[#12121C] border border-[#FFB6D5]/30 rounded-3xl p-8 text-center flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="text-left">
              <h3 className="text-xl sm:text-2xl font-canela font-bold text-white">Ready to represent your campus?</h3>
              <p className="text-xs font-soehne text-zinc-400 mt-1">Applications for the 2026 batch are open across 200+ colleges.</p>
            </div>
            <button
              onClick={() => openApplyWithRole('ambassador')}
              className="bg-[#FFB6D5] hover:bg-white text-[#08080C] font-soehne font-bold px-6 py-3.5 rounded-full text-xs uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer shadow-[0_0_15px_rgba(255,182,213,0.3)]"
            >
              Apply as Ambassador →
            </button>
          </div>

        </div>
      </section>

      {/* Explicit Apply Now & B2B Brand Brief Modal Dialogs */}
      <ApplyModal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        defaultRole={selectedRoleForModal}
      />
      <BrandInquiryModal
        isOpen={isBrandModalOpen}
        onClose={() => setIsBrandModalOpen(false)}
      />
    </div>
  );
};
