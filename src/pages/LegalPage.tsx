import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, FileText, Users, ArrowLeft } from 'lucide-react';
import { useSEO } from '../hooks/useSEO';

interface LegalPageProps {
  section: 'privacy' | 'terms' | 'ambassador-code';
}

const LEGAL_CONTENT = {
  privacy: {
    title: 'Privacy Policy | Genzverse',
    heading: 'Privacy Policy',
    description: 'How Genzverse collects, secures, and uses student ambassador and brand partner information under Indian data protection standards.',
    canonicalPath: '/privacy',
    updated: 'December 2026',
    paragraphs: [
      'Genzverse respects the privacy of every student ambassador, creator, event participant, and brand partner. Personal information submitted through our forms (including Name, Email, WhatsApp Number, College Name, City, and Social/Portfolio Handles) is used strictly for campaign matching, onboarding, verified milestone payouts, and community coordination.',
      'We never sell, rent, or trade student contact details to unauthorized third parties. Access to submitted application records is strictly restricted via server-enforced Cloud Firestore security rules to authorized Genzverse administrators.',
      'Data Deletion & Correction: Any student or brand representative may request access to, correction of, or complete deletion of their submitted records by emailing info@genzverse.space with the subject line "Data Removal Request". Requests are honored within 7 business days.',
      'Analytics & Cookies: We use privacy-conscious analytics (Google Analytics 4 and Microsoft Clarity) to understand aggregate website performance and improve page experience.',
    ],
  },
  terms: {
    title: 'Terms of Service | Genzverse',
    heading: 'Terms of Service',
    description: 'Terms governing participation in Genzverse campus campaigns, community programs, new verticals, and brand partnerships.',
    canonicalPath: '/terms',
    updated: 'December 2026',
    paragraphs: [
      'By accessing genzverse.space or submitting an application for campus ambassador programs, creator gigs, city experiences, or brand collaborations, you agree to provide accurate identity and college information.',
      'Student Participation: Joining Genzverse is 100% free with zero registration fees. All campaign tasks are voluntary and designed to remain flexible around college schedules and exams.',
      'Verified Payouts: Campaign payouts and milestone bonuses are communicated transparently upfront before task commencement and credited via direct bank transfer or UPI upon verified completion within the stated settlement cycle (typically 7–14 business days).',
      'Commercial Engagements: Brand campaigns, campus activations, workshops, and sponsorships are governed by mutually signed Statements of Work (SOWs) and brand guidelines.',
    ],
  },
  'ambassador-code': {
    title: 'Campus Ambassador Code of Conduct | Genzverse',
    heading: 'Campus Ambassador Code of Conduct',
    description: 'Community standards of authenticity, campus decorum, and zero-fraud execution expected across all Genzverse student chapters.',
    canonicalPath: '/ambassador-code',
    updated: 'December 2026',
    paragraphs: [
      'Genzverse ambassadors represent both our community and our partner brands across campuses in India. Every member is expected to uphold peer trust, transparency, and respect for college faculty and student councils.',
      'Zero Fraud & Authentic Engagement: Fabricated screenshots, bot signups, duplicate fake accounts, or deceptive claims are strictly prohibited and result in immediate disqualification from campaign payouts and community removal.',
      'Campus Permission & Safety: On-ground stalls, sampling drives, and experiential events must respect institutional permissions, safety norms, and local regulations.',
      'Inclusive Communities: Harassment, spam, or unauthorized commercial poaching inside Genzverse WhatsApp and city communities will result in permanent removal.',
    ],
  },
};

export const LegalPage: React.FC<LegalPageProps> = ({ section }) => {
  const doc = LEGAL_CONTENT[section];

  useSEO({
    title: doc.title,
    description: doc.description,
    canonicalPath: doc.canonicalPath,
  });

  const Icon = section === 'privacy' ? Shield : section === 'terms' ? FileText : Users;

  return (
    <div className="bg-[#08080C] text-white min-h-screen py-28 px-6 md:px-12">
      <div className="max-w-3xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-400 hover:text-[#FFB6D5] mb-8"
        >
          <ArrowLeft size={14} /> Back to Home
        </Link>

        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FFB6D5] bg-[#FFB6D5]/10 border border-[#FFB6D5]/20 rounded-full px-3.5 py-1 mb-4">
          <Icon size={13} />
          Last Updated: {doc.updated}
        </div>

        <h1 className="font-unbounded text-3xl sm:text-5xl font-black uppercase tracking-tight mb-8">
          {doc.heading}
        </h1>

        <div className="space-y-5 text-sm sm:text-base text-zinc-300 leading-relaxed bg-[#0F0F16] border border-white/10 rounded-3xl p-6 sm:p-10">
          {doc.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-4 text-xs text-zinc-400">
          <Link to="/privacy" className="hover:text-[#FFB6D5] underline">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-[#FFB6D5] underline">Terms of Service</Link>
          <Link to="/ambassador-code" className="hover:text-[#FFB6D5] underline">Campus Ambassador Code</Link>
        </div>
      </div>
    </div>
  );
};
