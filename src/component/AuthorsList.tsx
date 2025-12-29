import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { User, Loader2, ArrowRight } from "lucide-react";

interface Author {
  _id: string;
  first_name: string;
  surname: string;
  image?: string;
  email: string;
}

export default function AuthorsList() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAuthors = async () => {
      try {
        const res = await fetch("http://localhost/api/author");
        const json = await res.json();
        if (json.success) {
          setAuthors(json.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAuthors();
  }, []);

  if (loading) return <div className="flex h-96 items-center justify-center"><Loader2 className="animate-spin text-emerald-600"/></div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="mb-8 text-3xl font-bold text-stone-900">Meet Our Authors</h1>
      
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {authors.map((author) => (
          <Link 
            key={author._id} 
            to={`/author/${author._id}`}
            className="group flex items-center gap-4 rounded-xl border border-stone-200 bg-white p-6 shadow-sm transition-all hover:border-emerald-200 hover:shadow-md"
          >
            {/* Avatar */}
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-stone-100 ring-2 ring-transparent transition-all group-hover:ring-emerald-500">
              {author.image ? (
                <img src={author.image} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-stone-400">
                    <User />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1">
              <h3 className="text-lg font-bold text-stone-900 group-hover:text-emerald-600">
                {author.first_name} {author.surname}
              </h3>
              <p className="text-sm text-stone-500">View Profile & Posts</p>
            </div>

            <ArrowRight className="text-stone-300 transition-transform group-hover:translate-x-1 group-hover:text-emerald-500" />
          </Link>
        ))}
      </div>
    </div>
  );
}