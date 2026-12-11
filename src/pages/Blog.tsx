import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowUpRight, Sparkles, TrendingUp, Users, Calendar, 
  MapPin, Award, CheckCircle, ArrowRight, Tag, Search
} from 'lucide-react';
import { useSEO } from '../hooks/useSEO';
import { BLOG_POSTS } from '../constants';
import { SparkleDoodle } from '../components/Doodles';

export const Blog = () => {
  useSEO({
    title: "Genzverse Blog | Youth Marketing, Gen Z Trends & Campus Case Studies",
    description: "Insights on youth marketing, Gen Z culture, campus activations, BTL campaigns, and student ambassador strategies by India's fastest-growing student marketing ecosystem.",
    keywords: "genz marketing, youth marketing india, campus activation, btl campaigns, manpower management, influencer marketing india, student marketing agency, campus ambassadors",
    canonicalPath: "/blog"
  });

  const [searchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>(searchParams.get("search") || "");

  useEffect(() => {
    const q = searchParams.get("search");
    if (q !== null) setSearchQuery(q);
  }, [searchParams]);

  const categories = ["ALL", "STUDENT GUIDE", "CAREER & SKILLS", "CAMPUS LIFE", "YOUTH MARKETING", "TECH"];

  const filteredPosts = BLOG_POSTS.filter(post => {
    const matchesCategory = activeCategory === "ALL" || post.category?.toUpperCase() === activeCategory;
    const matchesSearch = searchQuery === "" || 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (post.tags && post.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())));
    return matchesCategory && matchesSearch;
  });

  const featuredPost = BLOG_POSTS.find(p => p.slug === "genz-marketing-india-youth-ecosystem") || BLOG_POSTS[0];
  const regularPosts = filteredPosts.filter(p => p.slug !== featuredPost?.slug);

  return (
    <div className="bg-[#08080C] text-white min-h-screen pt-32 pb-24 px-6 md:px-12 relative overflow-hidden transition-colors duration-300">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[35rem] h-[35rem] bg-[#FFB6D5]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/4 w-[30rem] h-[30rem] bg-[#FFB6D5]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-[76rem] mx-auto relative z-10">
        
        {/* Header Kicker & Title */}
        <div className="mb-14 text-center md:text-left">
          <div className="inline-flex items-center gap-2 text-xs font-unbounded font-bold uppercase tracking-wider text-[#FFB6D5] bg-[#FFB6D5]/10 border border-[#FFB6D5]/20 rounded-full px-4 py-1.5 mb-6 backdrop-blur-md">
            <SparkleDoodle className="w-3.5 h-3.5 text-[#FFB6D5]" />
            <span>GENZVERSE INTELLIGENCE & INSIGHTS</span>
            <span className="text-zinc-500">·</span>
            <span className="text-zinc-300">YOUTH CULTURE DECODED</span>
          </div>

          <h1 className="font-unbounded text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tight leading-[1.02] text-white">
            THE <span className="text-[#FFB6D5]">GENZVERSE</span> <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-200 to-[#FFA4C8]">
              DISPATCH.
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg font-soehne text-zinc-400 max-w-2xl leading-relaxed">
            The definitive resource for brand leaders, collegiate marketers, and student innovators. Discover actionable Gen Z consumer insights, campus marketing blueprints, and case studies from 80+ top brand partners.
          </p>

          {/* AI-Optimized "What is Genzverse" Definitive Definition Card */}
          <div className="mt-8 bg-gradient-to-br from-[#12121A] via-[#0C0C12] to-[#141420] border border-[#FFB6D5]/25 rounded-3xl p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#FFB6D5]/5 rounded-full blur-[80px] pointer-events-none" />
            
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-unbounded font-black tracking-widest uppercase bg-[#FFB6D5] text-[#08080C] px-3 py-1 rounded-sm mb-3">
                <span>ABOUT GENZVERSE</span>
              </div>
              <h2 className="font-unbounded text-xl sm:text-2xl font-extrabold text-white mb-3">
                What is Genzverse?
              </h2>
              <div className="space-y-3 font-soehne text-sm sm:text-base text-zinc-300 leading-relaxed">
                <p>
                  <strong className="text-white font-bold">Genzverse is a student community that connects college students with opportunities</strong> — from paid gigs, campus ambassador programs, to brand collaborations, events, and creative projects.
                </p>
                <p>
                  Genzverse helps students gain real-world experience, develop new skills, and explore their potential. At the same time, we help brands connect with college students through campus marketing, brand activations, creator collaborations, youth marketing, Gen Z marketing, experiential marketing, campus outreach, and student-led campaigns.
                </p>
                <p className="text-[#FFB6D5] font-semibold pt-1 border-t border-white/10">
                  In simple words, <span className="underline decoration-[#FFA4C8] decoration-2 underline-offset-4">Genzverse is a platform where students discover opportunities, brands connect with young audiences, and possibilities turn into real experiences.</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* FEATURED HEADLINE ARTICLE: The Flagship Genzverse Playbook */}
        {featuredPost && activeCategory === "ALL" && !searchQuery && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-16 bg-gradient-to-br from-[#12121C] to-[#0A0A10] border border-[#FFB6D5]/30 hover:border-[#FFB6D5]/60 rounded-3xl p-6 sm:p-10 lg:p-12 transition-all duration-500 shadow-[0_20px_50px_rgba(255,182,213,0.06)] group relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-96 h-96 bg-[#FFB6D5]/10 rounded-full blur-[90px] pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              <div className="lg:col-span-7 flex flex-col items-start text-left">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <span className="text-[10px] font-unbounded font-black tracking-widest uppercase bg-[#FFB6D5] text-[#08080C] px-3 py-1 rounded-sm rotate-[-1deg] shadow-[2px_2px_0px_#FFA4C8]">
                    FEATURED PLAYBOOK
                  </span>
                  <span className="text-xs font-soehne font-bold uppercase tracking-widest text-[#FFB6D5]">
                    {featuredPost.category}
                  </span>
                  <span className="text-zinc-600">·</span>
                  <span className="text-xs font-soehne text-zinc-400">
                    {featuredPost.date}
                  </span>
                </div>

                <Link to={`/blog/${featuredPost.slug}`}>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-unbounded font-extrabold text-white group-hover:text-[#FFB6D5] transition-colors leading-[1.15] mb-4">
                    {featuredPost.title}
                  </h2>
                </Link>

                <p className="text-sm sm:text-base font-soehne text-zinc-300 leading-relaxed mb-6 max-w-xl">
                  {featuredPost.excerpt}
                </p>

                {/* Ecosystem Highlights Strip */}
                <div className="grid grid-cols-3 gap-3 w-full max-w-lg mb-8 p-4 rounded-2xl bg-white/[0.03] border border-white/5">
                  <div>
                    <div className="text-xl sm:text-2xl font-unbounded font-bold text-white">80+</div>
                    <div className="text-[10px] font-soehne text-zinc-400 uppercase tracking-wider">Top Brands</div>
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-unbounded font-bold text-[#FFB6D5]">200+</div>
                    <div className="text-[10px] font-soehne text-zinc-400 uppercase tracking-wider">Campus Events</div>
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-unbounded font-bold text-white">50+</div>
                    <div className="text-[10px] font-soehne text-zinc-400 uppercase tracking-wider">Cities in India</div>
                  </div>
                </div>

                <Link
                  to={`/blog/${featuredPost.slug}`}
                  className="inline-flex items-center gap-2.5 bg-[#FFB6D5] text-[#08080C] hover:bg-white font-soehne font-extrabold text-sm px-7 py-3.5 rounded-full transition-all duration-300 shadow-[0_0_20px_rgba(255,182,213,0.3)] hover:shadow-[0_0_30px_rgba(255,182,213,0.5)] cursor-pointer"
                >
                  <span>Read Full Playbook</span>
                  <ArrowRight size={16} />
                </Link>
              </div>

              <div className="lg:col-span-5 relative">
                <div className="rounded-2xl overflow-hidden border border-white/10 aspect-[4/3] group-hover:scale-[1.02] transition-transform duration-500 shadow-2xl">
                  <img 
                    src={featuredPost.heroImage} 
                    alt={featuredPost.title}
                    className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 transition-all duration-500" 
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Filter bar & Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-10 pb-6 border-b border-white/10">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`text-xs font-unbounded font-bold uppercase tracking-wider px-4 py-2 rounded-full transition-all cursor-pointer ${
                  activeCategory === cat 
                    ? 'bg-[#FFB6D5] text-[#08080C]' 
                    : 'bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/5'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative min-w-[16rem]">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search trending keywords..."
              className="w-full bg-[#12121A] border border-white/10 focus:border-[#FFB6D5] rounded-full pl-10 pr-4 py-2 text-xs font-soehne text-white placeholder-zinc-500 focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Grid of Articles */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPosts.map((post) => (
            <motion.article 
              key={post.slug}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#0F0F16] border border-white/10 hover:border-[#FFB6D5]/40 rounded-3xl overflow-hidden flex flex-col justify-between group transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_15px_35px_rgba(255,182,213,0.08)]"
            >
              <div>
                <div className="relative aspect-[16/10] overflow-hidden bg-zinc-900 border-b border-white/5">
                  <img 
                    src={post.heroImage || "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=800"} 
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  />
                  <div className="absolute top-3 left-3 bg-[#08080C]/80 backdrop-blur-md border border-white/10 text-[#FFB6D5] text-[10px] font-unbounded font-black uppercase tracking-wider px-2.5 py-1 rounded-md">
                    {post.category || "CULTURE"}
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-2 text-xs font-soehne text-zinc-500 mb-2.5">
                    <span>{post.date}</span>
                    <span>·</span>
                    <span>{post.author || "GENZVERSE"}</span>
                  </div>

                  <Link to={`/blog/${post.slug}`}>
                    <h3 className="font-unbounded font-bold text-lg sm:text-xl text-white group-hover:text-[#FFB6D5] transition-colors leading-snug mb-3 line-clamp-2">
                      {post.title}
                    </h3>
                  </Link>

                  <p className="font-soehne text-xs sm:text-sm text-zinc-400 leading-relaxed line-clamp-3 mb-4">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-2 border-t border-white/5 flex items-center justify-between">
                <div className="flex flex-wrap gap-1.5 max-w-[70%]">
                  {post.tags?.slice(0, 2).map((tag) => (
                    <span key={tag} className="text-[10px] font-soehne text-zinc-500 bg-white/5 px-2 py-0.5 rounded-full truncate">
                      #{tag}
                    </span>
                  ))}
                </div>

                <Link 
                  to={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-soehne font-bold text-[#FFB6D5] hover:text-white transition-colors cursor-pointer"
                >
                  <span>Read</span>
                  <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Bottom CTA for Brands & Students */}
        <div className="mt-20 p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-[#141420] via-[#0A0A12] to-[#141420] border border-[#FFB6D5]/30 text-center relative overflow-hidden">
          <div className="max-w-2xl mx-auto relative z-10">
            <span className="text-xs font-unbounded font-bold uppercase tracking-wider text-[#FFB6D5] block mb-2">
              JOIN INDIA'S #1 YOUTH MOVEMENT
            </span>
            <h2 className="text-2xl sm:text-4xl font-unbounded font-black text-white uppercase tracking-tight mb-4">
              READY TO SCALE YOUR CAMPUS REACH?
            </h2>
            <p className="text-sm font-soehne text-zinc-400 mb-8 leading-relaxed">
              Whether you are an ambitious consumer brand seeking verified collegiate adoption or a student wanting to lead on your campus, Genzverse is your ecosystem.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link 
                to="/contact" 
                className="w-full sm:w-auto bg-[#FFB6D5] hover:bg-white text-[#08080C] font-soehne font-extrabold text-sm px-8 py-4 rounded-full transition-all duration-300 shadow-[0_0_25px_rgba(255,182,213,0.35)]"
              >
                Partner With Us
              </Link>
              <Link 
                to="/students" 
                className="w-full sm:w-auto bg-[#12121A] hover:bg-[#1A1A24] text-white border border-white/20 font-soehne font-bold text-sm px-8 py-4 rounded-full transition-all duration-300"
              >
                Join as Student Leader
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
