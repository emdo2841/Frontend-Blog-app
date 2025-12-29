import { useState } from 'react';
import type { JSX } from 'react/jsx-runtime';
import { Link } from 'react-router-dom';
import { AuthCheck } from '../component/AuthCheck'; // Ensure path is correct
import SubscribeModal from './SubscribeModal'; // Import the new component
import { Menu, X, BookOpen, Search } from 'lucide-react'; // Import Search icon
// ... other imports
import SearchModal from '../component/SearchModal'; // Import the new component
// Helper to check if user is admin (for hiding the link)
const isAdmin = () => {
  const userString = localStorage.getItem("user");
  if (!userString) return false;
  try {
    const user = JSON.parse(userString);
    return user.role === "admin";
  } catch {
    return false;
  }
};
export default function Header(): JSX.Element {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [isSubscribeOpen, setIsSubscribeOpen] = useState<boolean>(false); // Add state
  const [isSearchOpen, setIsSearchOpen] = useState(false); // State for Search

  // Common styles for links
  const linkStyle = "text-sm font-medium text-stone-900 transition-colors hover:text-emerald-600";
  const mobileLinkStyle = "block rounded-md px-3 py-2 text-base font-medium text-stone-900 hover:text-emerald-600";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between sm:px-6 lg:px-18">
        
        {/* LEFT SIDE: Logo */}
        <div className="flex items-center gap-2">
          <Link to="/" className="flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-blue-600" />
            <span className="text-xl font-bold tracking-tight text-stone-900">
              MyBlog
            </span>
          </Link>
        </div>

        {/* RIGHT SIDE: Nav + Button (Desktop) */}
        <div className="hidden md:flex md:items-center md:gap-8">
          
          <nav className="flex gap-6"> 
            
            
            <Link to="/blog" className={linkStyle}>Articles</Link>
            <Link to="/authors" className={linkStyle}>Authors</Link>
            {isAdmin() && (
                     <Link to={`/new-blog`} className={linkStyle}>
                       Add Blog
                     </Link>
                   )}
            
            {/* PROFILE LINK: Only visible if logged in */}
            <AuthCheck fallback={<Link to="/login" className={linkStyle}>Login</Link>}>
               <Link to="/profile" className={linkStyle}>Profile</Link>
            </AuthCheck>
            {/* SEARCH BUTTON (Desktop) */}
             <button 
                onClick={() => setIsSearchOpen(true)}
                className="text-stone-500 hover:text-emerald-600 transition-colors"
                title="Search"
             >
                <Search size={20} />
             </button>
          </nav>

          <button onClick={() => setIsSubscribeOpen(true)} className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:text-emerald-600">
            Subscribe
          </button>
        </div>

        {/* Mobile Menu Button */}
        <div className="flex md:hidden">
          {/* SEARCH BUTTON (Mobile - visible outside menu) */}
           <button 
              onClick={() => setIsSearchOpen(true)}
              className="text-stone-500 hover:text-gray-900"
           >
              <Search size={22} />
           </button>
          <button
            type="button"
            className="text-stone-900 hover:text-gray-900"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <span className="sr-only">Open main menu</span>
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden">
          <div className="space-y-1 px-4 pb-3 pt-2">
            <Link to="/" className={mobileLinkStyle} onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
            <Link to="/blog" className={mobileLinkStyle} onClick={() => setIsMobileMenuOpen(false)}>Articles</Link>
            <Link to="/authors" className={mobileLinkStyle} onClick={() => setIsMobileMenuOpen(false)}>Authors</Link>
            
            {/* MOBILE PROFILE LINK: Only visible if logged in */}
            <AuthCheck>
               <Link to="/profile" className={mobileLinkStyle} onClick={() => setIsMobileMenuOpen(false)}>Profile</Link>
            </AuthCheck>

            <div className="mt-4 border-t border-gray-200 pt-4">
              <button onClick={() => setIsSubscribeOpen(true)} className="w-full rounded-lg bg-stone-900 px-4 py-2 text-center text-sm font-semibold text-white hover:text-emerald-600">
                Subscribe
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Render Modal */}
       <SubscribeModal 
         isOpen={isSubscribeOpen} 
         onClose={() => setIsSubscribeOpen(false)} 
       />
       {/* RENDER THE SEARCH MODAL */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </header>
  );
}