import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { 
  User, Mail, LogOut, Trash2, Edit, Loader2, X, Save, Calendar 
} from "lucide-react";

// --- Interfaces ---
interface Author {
  _id: string;
  first_name: string;
  surname: string;
  image?: string;
  email?: string; // Added email field
}

interface BlogPost {
  _id: string;
  title: string;
  body: string;
  images: string[];
  author: Author | string;
  createdAt: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: BlogPost[];
}

interface UserSession {
  _id: string;
  first_name: string;
  surname: string;
  email: string;
  image?: string;
  role: string;
}

// Helper
const cleanName = (name: string) => name.replace(/['"]+/g, '');

export default function Profile() {
  const navigate = useNavigate();
  
  // --- State ---
  const [user, setUser] = useState<UserSession | null>(null);
  const [myPosts, setMyPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  
  // --- Edit Modal State ---
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  // --- 1. Load User & Fetch Posts ---
  useEffect(() => {
    // A. Get User from LocalStorage
    const userString = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!userString || !token) {
      navigate("/login");
      return;
    }

    const userData = JSON.parse(userString);
    setUser(userData);

    // B. Fetch All Blogs and Filter (Or fetch specific endpoint if available)
    const fetchMyPosts = async () => {
      try {
        const response = await fetch("http://localhost/api/blog");
        const json: ApiResponse = await response.json();

        if (json.success) {
          // Filter posts where author ID matches logged-in user ID
          const userPosts = json.data.filter(post => {
            const authorId = typeof post.author === 'object' ? post.author._id : post.author;
            return authorId === userData._id;
          });
          setMyPosts(userPosts);
        }
      } catch (err) {
        console.error("Failed to fetch posts", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMyPosts();
  }, [navigate]);

  // --- 2. Handlers ---

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleDelete = async (postId: string) => {
    if (!confirm("Are you sure? This cannot be undone.")) return;
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`http://localhost/api/blog/${postId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        setMyPosts(prev => prev.filter(p => p._id !== postId));
      } else {
        alert("Failed to delete post");
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Open Modal
  const openEdit = (post: BlogPost) => {
    setEditingPost(post);
    setEditTitle(post.title);
    setEditBody(post.body);
  };

  // Submit Update
  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;
    setIsUpdating(true);
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`http://localhost/api/blog/${editingPost._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ title: editTitle, body: editBody })
      });

      if (res.ok) {
        setMyPosts(prev => prev.map(p => 
          p._id === editingPost._id ? { ...p, title: editTitle, body: editBody } : p
        ));
        setEditingPost(null);
      } else {
        alert("Update failed");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-emerald-600" /></div>;
  if (!user) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      
      {/* --- PROFILE HEADER CARD --- */}
      <div className="mb-10 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
        <div className="h-32 bg-linear-to-r from-emerald-600 to-emerald-800"></div>
        <div className="relative px-8 pb-8">
          {/* Avatar */}
          <div className="-mt-12 mb-4 inline-block rounded-full bg-white p-2 shadow-md">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-gray-100">
              {user.image ? (
                <img src={user.image} alt="User" className="h-full w-full object-cover" />
              ) : (
                <User size={40} className="text-gray-400" />
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {cleanName(user.first_name)} {cleanName(user.surname)}
              </h1>
              <div className="mt-1 flex items-center gap-2 text-gray-500">
                <Mail size={16} />
                <span>{user.email}</span>
              </div>
              <div className="mt-4 flex gap-4 text-sm font-medium text-gray-500">
                <div>
                    <span className="text-gray-900 font-bold text-lg mr-1">{myPosts.length}</span> 
                    Posts Published
                </div>
              </div>
            </div>

            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 transition-colors hover:bg-gray-50 hover:text-red-600"
            >
              <LogOut size={18} />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* --- USER'S POSTS LIST --- */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900">My Publications</h2>
        
        {myPosts.length === 0 ? (
           <div className="text-center py-20 bg-gray-50 rounded-xl border border-dashed border-gray-300">
              <p className="text-gray-500">You haven't written any posts yet.</p>
              <Link to="/create" className="text-emerald-600 font-medium hover:underline mt-2 inline-block">Write your first post</Link>
           </div>
        ) : (
          <div className="grid gap-6">
            {myPosts.map(post => (
              <div key={post._id} className="group flex flex-col sm:flex-row gap-6 rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-all hover:shadow-md">
                
                {/* Image Thumbnail */}
                <div className="h-48 sm:h-32 sm:w-48 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                  {post.images[0] ? (
                    <img src={post.images[0]} className="h-full w-full object-cover" alt="" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-gray-400">No Image</div>
                  )}
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <Link to={`/blog/${post._id}`} className="group-hover:text-emerald-600">
                       <h3 className="text-xl font-bold text-gray-900">{post.title}</h3>
                    </Link>
                    
                    {/* Actions */}
                    <div className="flex shrink-0 gap-2">
                      <button 
                        onClick={() => openEdit(post)}
                        className="rounded-full p-2 text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        title="Edit"
                      >
                        <Edit size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(post._id)}
                        className="rounded-full p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  <p className="mt-2 line-clamp-2 text-sm text-gray-600">{post.body}</p>
                  
                  <div className="mt-auto pt-4 flex items-center gap-4 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <Calendar size={14} />
                      {new Date(post.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* --- EDIT MODAL (Reused) --- */}
      {editingPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Edit Post</h2>
              <button onClick={() => setEditingPost(null)}><X size={24} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input 
                  value={editTitle} 
                  onChange={e => setEditTitle(e.target.value)} 
                  className="w-full rounded-lg border border-gray-300 p-2" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Body</label>
                <textarea 
                  value={editBody} 
                  onChange={e => setEditBody(e.target.value)} 
                  rows={5} 
                  className="w-full rounded-lg border border-gray-300 p-2" 
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setEditingPost(null)} className="px-4 py-2 text-gray-600">Cancel</button>
                <button type="submit" disabled={isUpdating} className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-white">
                  {isUpdating ? <Loader2 className="animate-spin" size={16}/> : <Save size={16}/>} Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}