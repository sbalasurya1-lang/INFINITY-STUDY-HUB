import React from 'react';
import { Shield, Linkedin, Twitter } from 'lucide-react';

interface FooterProps {
  onOpenFounder: () => void;
  onOpenWhyModal?: () => void;
  onOpenClassHub: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenFounder, onOpenWhyModal, onOpenClassHub }) => {
  return (
    <footer className="w-full bg-[#060a16] border-t border-purple-900/40 text-purple-200 py-8 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Left: Brand & Copyright */}
        <div className="flex items-center space-x-3">
          <div className="w-7 h-7 rounded-lg bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-purple-300 font-extrabold text-xs">
            ∞
          </div>
          <span className="font-bold text-sm text-white flex items-center gap-1">
            <span>Infinity study . hub</span>
            <span className="text-purple-300 font-bold">∞</span>
          </span>
          <span className="text-purple-300 font-medium">© 2026 Infinity study . hub Inc.</span>
        </div>

        {/* Center: Footer Links */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-purple-200 font-medium">
          <button onClick={onOpenWhyModal} className="hover:text-white transition font-semibold text-purple-200">
            Why Infinity Study . Hub?
          </button>
          <button onClick={onOpenFounder} className="hover:text-white transition">
            Founder & Vision
          </button>
          <a href="#privacy" className="hover:text-white transition">
            Privacy
          </a>
          <a href="#terms" className="hover:text-white transition">
            Terms
          </a>
          <a href="#security" className="hover:text-white transition">
            Security
          </a>
          <a href="#contact" className="hover:text-white transition">
            Contact
          </a>
        </div>

        {/* Right: Social Icons */}
        <div className="flex items-center space-x-4 text-purple-300">
          <a
            href="https://linkedin.com"
            target="_blank"
            rel="noreferrer"
            className="hover:text-white transition p-1.5 rounded-lg hover:bg-purple-900/40 flex items-center justify-center"
            title="LinkedIn"
            aria-label="LinkedIn"
          >
            <Linkedin size={16} />
          </a>
          <a
            href="https://x.com"
            target="_blank"
            rel="noreferrer"
            className="hover:text-white transition p-1.5 rounded-lg hover:bg-purple-900/40 flex items-center justify-center"
            title="X (Twitter)"
            aria-label="X (formerly Twitter)"
          >
            <Twitter size={16} />
          </a>
        </div>
      </div>
    </footer>
  );
};
