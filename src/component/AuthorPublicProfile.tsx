import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { User, Mail, Calendar, Loader2, BookOpen } from "lucide-react";

// Types
interface Author {
  _id: string;
  first_name: string;
  surname: string;
  image?: string;
  email: string;
}

interface BlogPost {
  _id: string;
  title: string;
  body: string;
  images: string[];
  author: Author | string; // API might return string ID or Object
  createdAt: string;
}

export default function AuthorPublicProfile() {
  const { id } = useParams<{ id: string }>();
  const [author, setAuthor] = useState<Author | null>(null);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Fetch Author Details
        const authorRes = await fetch(`http://localhost/api/author/${id}`);
        const authorJson = await authorRes.json();
        
        if (authorJson.success) {
          setAuthor(authorJson.data);
        }

        // 2. Fetch All Blogs and Filter by this Author
        // (Ideally, backend should have /api/blog?author=ID, but this works with your current setup)
        const blogRes = await fetch("http://localhost/api/blog");
        const blogJson = await blogRes.json();

        if (blogJson.success) {
          const authorPosts = blogJson.data.filter((post: BlogPost) => {
            const authorId = typeof post.author === 'object' ? post.author._id : post.author;
            return authorId === id;
          });
          setPosts(authorPosts);
        }

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchData();
  }, [id]);

  if (loading) return <div className="flex h-96 items-center justify-center"><Loader2 className="animate-spin text-emerald-600"/></div>;
  if (!author) return <div className="text-center py-20">Author not found</div>;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      
      {/* --- Author Header --- */}
      <div className="mb-12 flex flex-col items-center text-center sm:flex-row sm:text-left sm:items-start gap-8 border-b border-stone-200 pb-12">
        <div className="h-32 w-32 shrink-0 overflow-hidden rounded-full ring-4 ring-white shadow-lg bg-stone-100">
           {author.image ? (
             <img src={author.image} alt={author.first_name} className="h-full w-full object-cover" />
           ) : (
             <User className="h-full w-full p-6 text-stone-400" />
           )}
        </div>
        
        <div>
          <h1 className="text-3xl font-bold text-stone-900">{author.first_name} {author.surname}</h1>
          <div className="mt-2 flex flex-wrap justify-center sm:justify-start gap-4 text-stone-500">
             <span className="flex items-center gap-1.5"><Mail size={16}/> {author.email}</span>
             <span className="flex items-center gap-1.5"><BookOpen size={16}/> {posts.length} Articles Published</span>
          </div>
        </div>
      </div>

      {/* --- Author's Posts --- */}
      <div>
        <h2 className="mb-6 text-2xl font-bold text-stone-900">Articles by {author.first_name}</h2>
        
        {posts.length === 0 ? (
          <p className="text-stone-500 italic">This author hasn't published anything yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-8 md:grid-cols-3">
            {posts.map((post) => (
              <Link key={post._id} to={`/blog/${post._id}`} className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition-all hover:shadow-md">
                <div className="h-28 overflow-hidden bg-stone-100">
                   {post.images[0] && (
                     <img src={post.images[0]} alt="" className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                   )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="mb-2 text-xl font-bold text-stone-900 group-hover:text-emerald-600">{post.title}</h3>
                  {/* <p className="mb-4 line-clamp-2 text-sm text-stone-600">{post.body}</p> */}
                  <div className="mt-auto flex items-center gap-2 text-xs text-stone-400">
                    <Calendar size={14} />
                    {new Date(post.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}