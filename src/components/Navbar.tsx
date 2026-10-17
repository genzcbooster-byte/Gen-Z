import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { parseMD } from '../lib/markdown';

// @ts-ignore
import rawNavbar from '../content/navbar.md?raw';
const { data: navData } = parseMD(rawNavbar);

export const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const navItems = navData.items || [
    { label: "HOME", path: "/" },
    { label: "WORK", path: "/work" },
    { label: "STUDENTS", path: "/students" },
    { label: "JOIN US", path: "/contact" },
    { label: "CONTACT", path: "/contact" }
  ];

  React.useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  const handleItemClick = (item: any) => {
    setIsMenuOpen(false);
    if (item.label === 'JOIN US') {
      window.dispatchEvent(new CustomEvent('open-apply-modal'));
    }
  };

  return (
    <>
      <nav className="sticky top-0 z-[160] bg-[#08080C]/95 backdrop-blur-md border-b border-white/10 px-6 py-4 md:px-12 transition-colors duration-300">
        <div className="w-full max-w-[72rem] mx-auto flex justify-between items-center">
          <Link 
            to="/"
            className="text-[1.5rem] sm:text-[1.8rem] md:text-[2rem] font-canela font-extrabold tracking-tight cursor-pointer flex items-center group text-white" 
          >
            <span>{navData.logo_text || "GENZVERSE"}</span>
            <span className="text-[#FFB6D5] group-hover:scale-125 transition-transform duration-300">.</span>
          </Link>

          <div className="hidden md:flex gap-[2.5rem] items-center">
            {navItems.map((item: any) => {
              const isActive = item.path === '/' 
                ? location.pathname === '/' 
                : location.pathname === item.path || location.pathname.startsWith(item.path);

              return (
                <Link
                  key={item.label}
                  to={item.path}
                  onClick={() => handleItemClick(item)}
                  className={cn(
                    "font-soehne text-[1.05rem] md:text-[1.1rem] tracking-wider uppercase relative group transition-colors duration-300",
                    "text-zinc-300 hover:text-[#FFB6D5]",
                    isActive && "text-[#FFB6D5] font-semibold"
                  )}
                >
                  {item.label}
                  <span className={cn(
                    "absolute -bottom-[0.25rem] left-0 h-[0.125rem] bg-[#FFB6D5] transition-all duration-300 group-hover:w-full",
                    isActive ? "w-full" : "w-0"
                  )} />
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-4 md:hidden">
            <button 
              className="relative z-[180] text-white hover:text-[#FFB6D5] flex flex-col justify-center items-center gap-[0.25rem] cursor-pointer p-2 transition-colors" 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
            >
              <div className={cn("w-[1.5rem] h-[0.125rem] bg-current transition-all duration-300", isMenuOpen && "rotate-45 translate-y-[0.375rem]")} />
              <div className={cn("w-[1.5rem] h-[0.125rem] bg-current transition-all duration-300", isMenuOpen && "opacity-0")} />
              <div className={cn("w-[1.5rem] h-[0.125rem] bg-current transition-all duration-300", isMenuOpen && "-rotate-45 -translate-y-[0.375rem]")} />
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            className="fixed inset-0 bg-[#08080C] z-[150] flex flex-col items-center justify-center gap-7 transition-colors duration-300 border-t border-white/10 px-6"
          >
            <div className="flex items-center gap-1 mb-2">
              <span className="text-2xl font-canela font-extrabold text-white">
                {navData.logo_text || "GENZVERSE"}<span className="text-[#FFB6D5]">.</span>
              </span>
            </div>
            {navItems.map((item: any) => {
              const isActive = item.path === '/' 
                ? location.pathname === '/' 
                : location.pathname === item.path || location.pathname.startsWith(item.path);

              return (
                <Link
                  key={item.label}
                  to={item.path}
                  className={cn(
                    "text-[2rem] font-canela text-zinc-300 hover:text-[#FFB6D5] transition-colors duration-300",
                    isActive && "text-[#FFB6D5] font-semibold"
                  )}
                  onClick={() => handleItemClick(item)}
                >
                  {item.label}
                </Link>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
