import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { X, Search, Loader2, ArrowRight, User } from "lucide-react";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Reuse your interfaces
interface Author {
  _id: string;
  first_name: string;
  surname: string;
}

interface BlogPost {
  _id: string;
  title: string;
  author: Author | string;
  createdAt: string;
}

export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(false);

  // Debounce search (wait 500ms after typing stops)
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (query.trim()) {
        performSearch();
      } else {
        setResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const performSearch = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost/api/blog/search?q=${query}`);
      const json = await res.json();
      if (json.success) {
        setResults(json.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-start justify-center pt-20 px-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Search Box */}
      <div className="relative w-full max-w-2xl overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-gray-200 animate-in fade-in slide-in-from-top-4 duration-200">
        
        {/* Input Header */}
        <div className="flex items-center border-b border-gray-100 px-4 py-4">
          <Search className="mr-3 h-5 w-5 text-gray-400" />
          <input
            autoFocus
            type="text"
            placeholder="Search authors or article titles..."
            className="flex-1 bg-transparent text-lg text-gray-900 placeholder:text-gray-400 focus:outline-none"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button onClick={onClose} className="ml-3 rounded-md p-1 hover:bg-gray-100">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {loading ? (
            <div className="flex items-center justify-center py-10 text-emerald-600">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-1">
              {results.map((post) => {
                 const authorName = typeof post.author === 'object' 
                    ? `${post.author.first_name} ${post.author.surname}` 
                    : "Unknown";

                 return (
                  <Link
                    key={post._id}
                    to={`/blog/${post._id}`}
                    onClick={onClose} // Close modal on click
                    className="group flex items-center justify-between rounded-lg p-3 hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                        <User size={20} />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 group-hover:text-emerald-700">{post.title}</h4>
                        <p className="text-sm text-gray-500">by {authorName}</p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-gray-300 group-hover:text-emerald-500" />
                  </Link>
                 );
              })}
            </div>
          ) : query ? (
            <div className="py-10 text-center text-gray-500">
              No results found for "{query}"
            </div>
          ) : (
            <div className="py-10 text-center text-gray-400 text-sm">
              Start typing to search...
            </div>
          )}
        </div>
        
        {/* Footer */}
        {results.length > 0 && (
            <div className="bg-gray-50 px-4 py-2 text-xs text-gray-500 text-right">
                Found {results.length} results
            </div>
        )}
      </div>
    </div>
  );
}