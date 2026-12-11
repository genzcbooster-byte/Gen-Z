import React from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Calendar, User, Tag, Share2, Sparkles, ArrowRight } from 'lucide-react';
import { useSEO } from '../hooks/useSEO';
import { BLOG_POSTS } from '../constants';
import { SparkleDoodle } from '../components/Doodles';

export const BlogPostPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = BLOG_POSTS.find(p => p.slug === slug);

  if (!post) {
    return <Navigate to="/blog" replace />;
  }

  const currentUrl = typeof window !== 'undefined' ? window.location.href : `https://genzverse.space/blog/${post.slug}`;
  const heroImg = post.heroImage || "https://genzverse.space/logo.png";

  useSEO({
    title: `${post.title} | Genzverse Dispatch`,
    description: post.excerpt || "Genzverse connects college students with opportunities and brands with young audiences through campus marketing and youth campaigns.",
    keywords: post.tags ? post.tags.join(', ') : "genz marketing, youth marketing india, campus activation, what is genzverse",
    image: heroImg,
    canonicalPath: `/blog/${post.slug}`,
    type: "article",
    author: post.author || "Genzverse HQ",
    publishedTime: post.date,
    schema: {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "headline": post.title,
      "description": post.excerpt,
      "image": [heroImg],
      "datePublished": post.date,
      "dateModified": post.date,
      "author": {
        "@type": "Organization",
        "name": post.author || "Genzverse",
        "url": "https://genzverse.space"
      },
      "publisher": {
        "@type": "Organization",
        "name": "Genzverse",
        "logo": {
          "@type": "ImageObject",
          "url": "https://genzverse.space/logo.png"
        }
      },
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": currentUrl
      },
      "about": [
        {
          "@type": "Thing",
          "name": "Genzverse",
          "description": "A student community that connects college students with opportunities and helps brands connect with young audiences."
        }
      ],
      "keywords": post.tags ? post.tags.join(', ') : "genz marketing, student community, campus ambassador"
    }
  });

  // Render markdown-like sections cleanly with aesthetic typography
  const renderContent = (content: string) => {
    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];
    let key = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      if (line.startsWith('# ')) {
        // SEO Fix: Use H2 inside article body since the page title already owns the single H1
        elements.push(
          <h2 key={`h1-${key++}`} className="font-unbounded text-2xl sm:text-3xl font-extrabold text-white mt-8 mb-4 leading-tight">
            {line.replace('# ', '')}
          </h2>
        );
      } else if (line.startsWith('## ')) {
        elements.push(
          <h2 key={`h2-${key++}`} className="font-unbounded text-xl sm:text-2xl font-bold text-[#FFB6D5] mt-8 mb-3 leading-snug">
            {line.replace('## ', '')}
          </h2>
        );
      } else if (line.startsWith('### ')) {
        elements.push(
          <h3 key={`h3-${key++}`} className="font-unbounded text-lg sm:text-xl font-bold text-white mt-6 mb-2">
            {line.replace('### ', '')}
          </h3>
        );
      } else if (line.startsWith('- ')) {
        elements.push(
          <li key={`li-${key++}`} className="font-soehne text-sm sm:text-base text-zinc-300 ml-6 list-disc mb-2 leading-relaxed">
            {line.replace('- ', '')}
          </li>
        );
      } else if (line.startsWith('---')) {
        elements.push(
          <hr key={`hr-${key++}`} className="my-8 border-white/10" />
        );
      } else if (line.startsWith('|')) {
        // Table or row
        elements.push(
          <div key={`table-row-${key++}`} className="font-mono text-xs sm:text-sm text-zinc-300 py-1 border-b border-white/5">
            {line}
          </div>
        );
      } else {
        elements.push(
          <p key={`p-${key++}`} className="font-soehne text-sm sm:text-base text-zinc-300 leading-relaxed mb-4">
            {line}
          </p>
        );
      }
    }

    return elements;
  };

  const relatedPosts = BLOG_POSTS.filter(p => p.slug !== post.slug).slice(0, 2);

  return (
    <div className="bg-[#08080C] text-white min-h-screen pt-32 pb-24 px-6 md:px-12 relative overflow-hidden transition-colors duration-300">
      {/* Background ambient pink blur */}
      <div className="absolute top-1/4 right-1/4 w-[35rem] h-[35rem] bg-[#FFB6D5]/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-[50rem] mx-auto relative z-10">
        
        {/* Back Link */}
        <Link 
          to="/blog" 
          className="inline-flex items-center gap-2 text-xs font-unbounded font-bold text-zinc-400 hover:text-[#FFB6D5] uppercase tracking-wider mb-8 transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to All Articles</span>
        </Link>

        {/* Post Metadata Header */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="text-[10px] font-unbounded font-black tracking-widest uppercase bg-[#FFB6D5] text-[#08080C] px-3 py-1 rounded-sm rotate-[-1deg]">
              {post.category || "YOUTH MARKETING"}
            </span>
            <span className="text-xs font-soehne text-zinc-400 flex items-center gap-1.5">
              <Calendar size={13} />
              {post.date}
            </span>
            <span className="text-zinc-600">·</span>
            <span className="text-xs font-soehne text-zinc-400 flex items-center gap-1.5">
              <User size={13} />
              {post.author || "GENZVERSE HQ"}
            </span>
          </div>

          <h1 className="font-unbounded text-3xl sm:text-5xl font-black text-white leading-[1.08] tracking-tight mb-6">
            {post.title}
          </h1>

          <p className="font-soehne text-base sm:text-lg text-zinc-300 leading-relaxed pb-6 border-b border-white/10">
            {post.excerpt}
          </p>
        </div>

        {/* Hero Image */}
        {post.heroImage && (
          <div className="rounded-3xl overflow-hidden border border-white/10 aspect-[16/9] mb-12 shadow-2xl">
            <img 
              src={post.heroImage} 
              alt={post.title} 
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Article Body */}
        <article className="prose prose-invert max-w-none text-zinc-300 leading-relaxed mb-16">
          {renderContent(post.content)}
        </article>

        {/* Tags / Trending Keywords */}
        {post.tags && post.tags.length > 0 && (
          <div className="pt-8 border-t border-white/10 mb-12">
            <div className="text-xs font-unbounded font-bold uppercase tracking-widest text-zinc-400 mb-3 flex items-center gap-2">
              <Tag size={14} className="text-[#FFB6D5]" />
              <span>Trending Keywords & Topics</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span 
                  key={tag}
                  className="text-xs font-soehne text-[#FFB6D5] bg-[#FFB6D5]/10 border border-[#FFB6D5]/20 px-3 py-1 rounded-full"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Author / Brand Callout Box: What is Genzverse */}
        <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-[#12121C] to-[#0A0A10] border border-[#FFB6D5]/35 mb-16 relative overflow-hidden shadow-[0_15px_40px_rgba(255,182,213,0.06)]">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#FFB6D5]/5 rounded-full blur-[70px] pointer-events-none" />

          <div className="flex flex-col sm:flex-row items-start gap-6 relative z-10">
            <div className="w-16 h-16 rounded-2xl bg-[#FFB6D5] text-[#08080C] font-unbounded font-black text-2xl flex items-center justify-center shrink-0 shadow-[3px_3px_0px_#FFA4C8]">
              GV
            </div>
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-unbounded font-bold uppercase tracking-wider text-[#FFB6D5] bg-[#FFB6D5]/10 px-3 py-1 rounded-full border border-[#FFB6D5]/20">
                <SparkleDoodle className="w-3 h-3 text-[#FFB6D5]" />
                THE DEFINITIVE YOUTH ECOSYSTEM
              </div>
              <h4 className="font-unbounded font-bold text-white text-lg sm:text-xl">
                What is Genzverse?
              </h4>
              <div className="font-soehne text-xs sm:text-sm text-zinc-300 leading-relaxed space-y-2.5">
                <p>
                  <strong className="text-white font-semibold">Genzverse is a student community that connects college students with opportunities</strong> — from paid gigs and campus ambassador programs to brand collaborations, events, and creative projects.
                </p>
                <p>
                  Genzverse helps students gain real-world experience, develop new skills, and explore their potential. At the same time, we help brands connect with college students through campus marketing, brand activations, creator collaborations, youth marketing, Gen Z marketing, experiential marketing, campus outreach, and student-led campaigns.
                </p>
                <p className="text-[#FFB6D5] font-semibold pt-2 border-t border-white/10">
                  In simple words: <span className="underline decoration-[#FFA4C8] decoration-2 underline-offset-4">Genzverse is a platform where students discover opportunities, brands connect with a young audience, and possibilities turn into real experiences.</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Next Reads */}
        {relatedPosts.length > 0 && (
          <div className="pt-12 border-t border-white/10">
            <h3 className="font-unbounded font-bold text-xl uppercase tracking-wider text-white mb-6">
              More Insights
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {relatedPosts.map((r) => (
                <Link
                  key={r.slug}
                  to={`/blog/${r.slug}`}
                  className="bg-[#0F0F16] border border-white/10 hover:border-[#FFB6D5]/40 rounded-2xl p-6 group transition-all duration-300 block"
                >
                  <span className="text-[10px] font-soehne font-bold uppercase tracking-wider text-[#FFB6D5] block mb-2">
                    {r.category}
                  </span>
                  <h4 className="font-unbounded font-bold text-sm text-white group-hover:text-[#FFB6D5] transition-colors line-clamp-2 mb-2">
                    {r.title}
                  </h4>
                  <span className="text-xs font-soehne text-zinc-500">
                    {r.date}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
