import { useState } from "react";
import { Link } from "react-router-dom";
import { 
  Github, Linkedin, Facebook, Twitter, Mail, Phone, MapPin, ArrowRight 
} from "lucide-react";
import ContactModal from "../component/ContactModal";

export default function Footer() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <footer className="bg-stone-900 text-stone-300">
      
      {/* Main Footer Content */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-18">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          
          {/* Column 1: Brand & About */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-white">MyBlog</h2>
            <p className="text-sm leading-relaxed text-stone-400">
              Sharing thoughts on technology, development, and life. 
              Join me on this journey of continuous learning and building.
            </p>
            <div className="flex gap-4 pt-2">
              {/* Social Icons */}
              <a href="https://github.com/emdo2841?tab=repositories" target="_blank" rel="noreferrer" className="text-stone-400 transition-colors hover:text-white"><Github size={20} /></a>
              <a href="https://www.linkedin.com/in/emmanuel-jonathan/" target="_blank" rel="noreferrer" className="text-stone-400 transition-colors hover:text-blue-400"><Linkedin size={20} /></a>
              <a href="https://twitter.com/mdomajone" target="_blank" rel="noreferrer" className="text-stone-400 transition-colors hover:text-sky-400"><Twitter size={20} /></a>
              <a href="https://facebook.com/skyfazee" target="_blank" rel="noreferrer" className="text-stone-400 transition-colors hover:text-blue-600"><Facebook size={20} /></a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">Quick Links</h3>
            <ul className="space-y-3 text-sm">
              <li><Link to="/about" className="hover:text-emerald-400 hover:underline">About Me</Link></li>
              <li><Link to="/blog" className="hover:text-emerald-400 hover:underline">Articles</Link></li>
              <li><Link to="/privacy" className="hover:text-emerald-400 hover:underline">Privacy Policy</Link></li>
              <li>
                <button 
                  onClick={() => setIsModalOpen(true)} 
                  className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 hover:underline"
                >
                  Contact Me <ArrowRight size={14} />
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact Info */}
          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">Contact Info</h3>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                <span>123 Tech Boulevard,<br />Lagos, Nigeria</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 shrink-0 text-emerald-500" />
                <a href="mailto:hello@example.com" className="hover:text-white">hello@example.com</a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 text-emerald-500" />
                <a href="tel:+1234567890" className="hover:text-white">+234 800 123 4567</a>
              </li>
            </ul>
          </div>

          {/* Column 4: Newsletter (Optional, keeping it consistent with your header) */}
          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">Stay Updated</h3>
            <p className="mb-4 text-sm text-stone-400">Get the latest articles delivered to your inbox.</p>
            <div className="flex flex-col gap-2">
               <button 
                 onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} 
                 className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
               >
                 Subscribe via Header
               </button>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-stone-800 bg-stone-950 py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center text-xs text-stone-500 sm:flex-row sm:px-6 lg:px-8 sm:text-left">
          <p>&copy; {new Date().getFullYear()} MyBlog. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/privacy" className="hover:text-stone-300">Privacy</Link>
            <Link to="/terms" className="hover:text-stone-300">Terms</Link>
            <Link to="/sitemap" className="hover:text-stone-300">Sitemap</Link>
          </div>
        </div>
      </div>

      {/* RENDER MODAL HERE */}
      <ContactModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      
    </footer>
  );
}