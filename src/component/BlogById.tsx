
// import { useEffect, useState, Fragment, type FormEvent } from "react";
// import { useParams, Link, useNavigate } from "react-router-dom";
// import type { JSX } from "react/jsx-runtime";
// import { 
//   ArrowLeft, Clock, User, Heart, MessageCircle, Send, Loader2 
// } from "lucide-react";

// // --- Interfaces ---

// interface Author {
//   _id: string;
//   first_name: string;
//   surname: string;
//   image?: string;
// }

// interface Comment {
//   _id: string;
//   content: string;
//   author: Author;
//   createdAt: string;
// }

// interface BlogPost {
//   _id: string;
//   title: string;
//   body: string;
//   images: string[];
//   author: Author | string;
//   createdAt: string;
//   likeCount: number;    // From backend
//   commentCount: number; // From backend
// }

// interface UserSession {
//   _id: string;
//   role: string;
//   image?: string;
// }

// // --- Helpers ---

// const cleanName = (name: string) => name.replace(/['"]+/g, "");

// const formatDate = (dateString: string) => {
//   return new Date(dateString).toLocaleDateString("en-US", {
//     month: "long", day: "numeric", year: "numeric",
//   });
// };

// const formatTimeAgo = (dateString: string) => {
//   const diff = new Date().getTime() - new Date(dateString).getTime();
//   const minutes = Math.floor(diff / 60000);
//   if (minutes < 1) return "Just now";
//   if (minutes < 60) return `${minutes}m ago`;
//   const hours = Math.floor(minutes / 60);
//   if (hours < 24) return `${hours}h ago`;
//   return formatDate(dateString);
// };

// export default function BlogPostDetail(): JSX.Element {
//   const { id } = useParams<{ id: string }>();
//   const navigate = useNavigate();

//   // --- State ---
//   const [blog, setBlog] = useState<BlogPost | null>(null);
//   const [comments, setComments] = useState<Comment[]>([]);
//   const [loading, setLoading] = useState<boolean>(true);
//   const [error, setError] = useState<string | null>(null);
  
//   // Interaction State
//   const [hasLiked, setHasLiked] = useState(false);
//   const [likeCount, setLikeCount] = useState(0);
//   const [commentCount, setCommentCount] = useState(0);
  
//   // Comment Form State
//   const [newComment, setNewComment] = useState("");
//   const [submittingComment, setSubmittingComment] = useState(false);
  
//   // Editing Comment State
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [editContent, setEditContent] = useState("");

//   // User Session
//   const userString = localStorage.getItem("user");
//   const user: UserSession | null = userString ? JSON.parse(userString) : null;
//   const token = localStorage.getItem("token");

//   // --- Fetch Data ---
//   useEffect(() => {
//     if (!id) return;

//     const fetchData = async () => {
//       try {
//         // 1. Fetch Blog
//         const blogRes = await fetch(`http://localhost/api/blog/${id}`);
//         if (!blogRes.ok) throw new Error("Blog not found");
//         const blogData = await blogRes.json();
//         setBlog(blogData.data);
//         setLikeCount(blogData.data.likeCount || 0);
//         setCommentCount(blogData.data.commentCount || 0);

//         // 2. Fetch Comments
//         const commentsRes = await fetch(`http://localhost/api/comment/${id}`);
//         const commentsData = await commentsRes.json();
//         if (commentsData.success) setComments(commentsData.data);

//         // 3. Check Like Status (Only if logged in)
//         if (token) {
//           const likeRes = await fetch(`http://localhost/api/like/status/${id}`, {
//             headers: { Authorization: `Bearer ${token}` }
//           });
//           const likeData = await likeRes.json();
//           if (likeData.success) setHasLiked(likeData.hasLiked);
//         }

//       } catch (err: any) {
//         setError(err.message);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchData();
//   }, [id, token]);

//   // --- Handlers ---

//   const checkLogin = () => {
//     if (!token || !user) {
//       navigate("/login");
//       return false;
//     }
//     return true;
//   };

//   // 1. Like Handler
//   const handleLike = async () => {
//     if (!checkLogin()) return;

//     // Optimistic UI Update (Instant feedback)
//     const previousLiked = hasLiked;
//     const previousCount = likeCount;
    
//     setHasLiked(!hasLiked);
//     setLikeCount(prev => hasLiked ? prev - 1 : prev + 1);

//     try {
//       const res = await fetch(`http://localhost/api/like`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`
//         },
//         body: JSON.stringify({ blogId: id })
//       });

//       if (!res.ok) throw new Error();
//     } catch (err) {
//       // Revert if failed
//       setHasLiked(previousLiked);
//       setLikeCount(previousCount);
//     }
//   };

//   // 2. Add Comment Handler
//   const handleSubmitComment = async (e: FormEvent) => {
//     e.preventDefault();
//     if (!checkLogin()) return;
//     if (!newComment.trim()) return;

//     setSubmittingComment(true);
//     try {
//       const res = await fetch(`http://localhost/api/comment`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`
//         },
//         body: JSON.stringify({ content: newComment, blogId: id })
//       });
      
//       const data = await res.json();
//       if (data.success) {
//         setComments([data.data, ...comments]); // Add to top
//         setNewComment("");
//         setCommentCount(prev => prev + 1);
//       }
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setSubmittingComment(false);
//     }
//   };

//   // 3. Delete Comment
//   const handleDeleteComment = async (commentId: string) => {
//     if (!confirm("Delete this comment?")) return;

//     try {
//       const res = await fetch(`http://localhost/api/comment/${commentId}`, {
//         method: "DELETE",
//         headers: { Authorization: `Bearer ${token}` }
//       });

//       if (res.ok) {
//         setComments(prev => prev.filter(c => c._id !== commentId));
//         setCommentCount(prev => prev - 1);
//       }
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   // 4. Update Comment
//   const handleUpdateComment = async (commentId: string) => {
//     try {
//       const res = await fetch(`http://localhost/api/comment/${commentId}`, {
//         method: "PUT",
//         headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}` 
//         },
//         body: JSON.stringify({ content: editContent })
//       });

//       if (res.ok) {
//         setComments(prev => prev.map(c => 
//           c._id === commentId ? { ...c, content: editContent } : c
//         ));
//         setEditingId(null);
//       }
//     } catch (err) {
//       console.error(err);
//     }
//   };


//   // --- Render States ---
//   if (loading) return <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="animate-spin text-emerald-600" /></div>;
//   if (error || !blog) return <div className="text-center py-20 text-stone-500">Blog not found</div>;

//   const authorName = typeof blog.author === "object" ? `${cleanName(blog.author.first_name)} ${cleanName(blog.author.surname)}` : "Author";
//   const contentImages = blog.images;
//   const paragraphs = blog.body.split(/\n\s*\n/).filter(Boolean);
//   let imageIndex = 0;

//   return (
//     <article className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
//       {/* Back Link */}
//       <div className="mb-8">
//         <Link to="/" className="group inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-emerald-700">
//           <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> Back
//         </Link>
//       </div>

//       {/* Header */}
//       <header className="mx-auto mb-10 max-w-3xl text-center">
//         <h1 className="font-serif text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl">{blog.title}</h1>
//         <div className="mt-6 flex items-center justify-center gap-6 border-t border-stone-200 pt-6 text-sm text-stone-500">
//           <div className="flex items-center gap-2"><User size={16} /> <span className="text-stone-900 font-medium">{authorName}</span></div>
//           <div className="flex items-center gap-2"><Clock size={16} /> <time>{formatDate(blog.createdAt)}</time></div>
//         </div>
//       </header>

//       {/* Content */}
//       <div className="prose prose-lg prose-stone prose-headings:font-serif prose-a:text-emerald-700 mx-auto max-w-3xl mb-16">
//         {paragraphs.map((paragraph, index) => {
//           const showImage = index > 0 && index % 2 !== 0 && imageIndex < contentImages.length;
//           let imageToRender = showImage ? contentImages[imageIndex++] : null;

//           return (
//             <Fragment key={index}>
//               <p className="whitespace-pre-wrap leading-loose text-stone-700">{paragraph}</p>
//               {showImage && imageToRender && (
//                 <figure className="my-10 flex justify-center">
//                   <img src={imageToRender} alt="" className="h-72 w-full max-w-2xl rounded-lg object-cover shadow-sm" />
//                 </figure>
//               )}
//             </Fragment>
//           );
//         })}
//       </div>

//       {/* --- INTERACTION SECTION (Like & Comment) --- */}
//       <div className="mx-auto max-w-3xl border-t border-stone-200 pt-10">
        
//         {/* Like Button Bar */}
//         <div className="flex items-center gap-6 mb-12">
//           <button 
//             onClick={handleLike}
//             className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
//               hasLiked 
//                 ? "bg-blue-50 text-blue-600 ring-1 ring-blue-200" 
//                 : "bg-gray-50 text-gray-600 hover:bg-gray-100 ring-1 ring-gray-200"
//             }`}
//           >
//             <Heart size={20} className={hasLiked ? "fill-current" : ""} />
//             {hasLiked ? "Liked" : "Like"} 
//             <span className="ml-1 opacity-70">({likeCount})</span>
//           </button>
          
//           <div className="flex items-center gap-2 text-gray-500 text-sm font-medium">
//             <MessageCircle size={20} />
//             Comments ({commentCount})
//           </div>
//         </div>

//         {/* Comment Input */}
//         <div className="mb-12 flex gap-4">
//           <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-gray-200">
//              {/* Show user avatar if logged in, else placeholder */}
//              {user?.image ? <img src={user.image} alt="Me" className="h-full w-full object-cover"/> : <User className="h-full w-full p-2 text-gray-400"/>}
//           </div>
//           <form onSubmit={handleSubmitComment} className="flex-1 relative">
//             <textarea 
//               value={newComment}
//               onChange={(e) => setNewComment(e.target.value)}
//               onClick={checkLogin} // Gate check on click
//               placeholder={user ? "Write a comment..." : "Log in to comment..."}
//               className="w-full rounded-2xl border border-gray-300 bg-gray-50 p-4 pr-12 text-sm focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 min-h-15 resize-none"
//             />
//             <button 
//               type="submit" 
//               disabled={submittingComment || !newComment.trim()}
//               className="absolute bottom-3 right-3 text-blue-600 hover:text-blue-700 disabled:opacity-30 disabled:hover:text-blue-600"
//             >
//               {submittingComment ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
//             </button>
//           </form>
//         </div>

//         {/* Comment List */}
//         <div className="space-y-6">
//           {comments.length === 0 ? (
//             <p className="text-center text-stone-400 italic">No comments yet. Be the first to share your thoughts!</p>
//           ) : (
//             comments.map((comment) => (
//               <div key={comment._id} className="group flex gap-4">
//                 {/* Avatar */}
//                 <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-gray-100 ring-1 ring-gray-200">
//                    {comment.author.image ? (
//                      <img src={comment.author.image} alt="User" className="h-full w-full object-cover" />
//                    ) : (
//                      <User className="h-full w-full p-2 text-gray-400" />
//                    )}
//                 </div>

//                 {/* Content Bubble */}
//                 <div className="flex-1">
//                   <div className="rounded-2xl bg-gray-100 px-4 py-3">
//                     <div className="flex items-baseline justify-between">
//                       <h4 className="text-sm font-bold text-gray-900">
//                         {cleanName(comment.author.first_name)} {cleanName(comment.author.surname)}
//                       </h4>
//                       <span className="text-xs text-gray-500">{formatTimeAgo(comment.createdAt)}</span>
//                     </div>
                    
//                     {/* View Mode vs Edit Mode */}
//                     {editingId === comment._id ? (
//                       <div className="mt-2">
//                         <textarea 
//                           value={editContent}
//                           onChange={(e) => setEditContent(e.target.value)}
//                           className="w-full rounded-md border border-gray-300 p-2 text-sm focus:outline-blue-500"
//                         />
//                         <div className="mt-2 flex gap-2">
//                           <button onClick={() => handleUpdateComment(comment._id)} className="text-xs font-bold text-blue-600 hover:underline">Save</button>
//                           <button onClick={() => setEditingId(null)} className="text-xs text-gray-500 hover:underline">Cancel</button>
//                         </div>
//                       </div>
//                     ) : (
//                       <p className="mt-1 text-sm text-gray-700 whitespace-pre-wrap">{comment.content}</p>
//                     )}
//                   </div>

//                   {/* Actions (Only if owner or admin) */}
//                   {(user?._id === comment.author._id || user?.role === 'admin') && (
//                     <div className="mt-1 flex gap-4 px-4 text-xs font-medium text-gray-500 opacity-0 transition-opacity group-hover:opacity-100">
//                       <button 
//                         onClick={() => {
//                           setEditingId(comment._id);
//                           setEditContent(comment.content);
//                         }} 
//                         className="hover:text-blue-600 hover:underline"
//                       >
//                         Edit
//                       </button>
//                       <button 
//                         onClick={() => handleDeleteComment(comment._id)} 
//                         className="hover:text-red-600 hover:underline"
//                       >
//                         Delete
//                       </button>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             ))
//           )}
//         </div>

//       </div>
//     </article>
//   );
// }
import { useEffect, useState, Fragment, type FormEvent } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import type { JSX } from "react/jsx-runtime";
import { 
  ArrowLeft, Clock, User, Heart, MessageCircle, Send, Loader2, 
  // Add LinkIcon (aliased to avoid conflict with router Link) and Check
  Link as LinkIcon, Check 
} from "lucide-react";

// --- Interfaces ---

interface Author {
  _id: string;
  first_name: string;
  surname: string;
  image?: string;
}

interface Comment {
  _id: string;
  content: string;
  author: Author;
  createdAt: string;
}

interface BlogPost {
  _id: string;
  title: string;
  body: string;
  images: string[];
  author: Author | string;
  createdAt: string;
  likeCount: number;    // From backend
  commentCount: number; // From backend
}

interface UserSession {
  _id: string;
  role: string;
  image?: string;
}

// --- Helpers ---

const cleanName = (name: string) => name.replace(/['"]+/g, "");

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "long", day: "numeric", year: "numeric",
  });
};

const formatTimeAgo = (dateString: string) => {
  const diff = new Date().getTime() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return formatDate(dateString);
};

// --- New ShareButtons Component ---

interface ShareButtonsProps {
  url: string;
  title: string;
}

const ShareButtons = ({ url, title }: ShareButtonsProps) => {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  // Social Share Links
  const fbLink = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
  // Using api.whatsapp.com works better across desktop/mobile than wa.me
  const waLink = `https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`;
  // Using twitter.com intent URL (X still uses this for web intents)
  const xLink = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500); // Reset after 2.5s
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  // Shared button styles
  const btnClasses = "p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900 transition-colors";
  const svgClasses = "w-5 h-5 fill-current";

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-500 font-medium mr-2">Share:</span>
      
      {/* Facebook */}
      <a href={fbLink} target="_blank" rel="noopener noreferrer" className={btnClasses} aria-label="Share on Facebook">
        <svg className={svgClasses} viewBox="0 0 24 24">
          <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/>
        </svg>
      </a>

      {/* X (formerly Twitter) */}
      <a href={xLink} target="_blank" rel="noopener noreferrer" className={btnClasses} aria-label="Share on X">
        <svg className={svgClasses} viewBox="0 0 24 24">
         <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
      </a>

       {/* WhatsApp */}
       <a href={waLink} target="_blank" rel="noopener noreferrer" className={btnClasses} aria-label="Share on WhatsApp">
        <svg className={svgClasses} viewBox="0 0 24 24">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
        </svg>
      </a>

      {/* Instagram (Copy Link) */}
      <button onClick={handleCopyLink} className={`${btnClasses} relative group`} aria-label="Copy link for Instagram">
        {copied ? <Check className="w-5 h-5 text-green-600" /> : <LinkIcon className="w-5 h-5" />}
        
        {/* Tooltip for Instagram copy */}
        <span className={`absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded shadow-sm whitespace-nowrap transition-opacity ${copied ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
          {copied ? "Link Copied!" : "Copy link for IG"}
        </span>
      </button>
    </div>
  );
};


// --- Main Component ---

export default function BlogPostDetail(): JSX.Element {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // --- State ---
  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // Interaction State
  const [hasLiked, setHasLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [commentCount, setCommentCount] = useState(0);
  
  // Comment Form State
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  
  // Editing Comment State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");

  // User Session
  const userString = localStorage.getItem("user");
  const user: UserSession | null = userString ? JSON.parse(userString) : null;
  const token = localStorage.getItem("token");

  // Get current URL for sharing
  const shareUrl = window.location.href;

  // --- Fetch Data ---
  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      try {
        // 1. Fetch Blog
        const blogRes = await fetch(`http://localhost/api/blog/${id}`);
        if (!blogRes.ok) throw new Error("Blog not found");
        const blogData = await blogRes.json();
        setBlog(blogData.data);
        setLikeCount(blogData.data.likeCount || 0);
        setCommentCount(blogData.data.commentCount || 0);

        // 2. Fetch Comments
        const commentsRes = await fetch(`http://localhost/api/comment/${id}`);
        const commentsData = await commentsRes.json();
        if (commentsData.success) setComments(commentsData.data);

        // 3. Check Like Status (Only if logged in)
        if (token) {
          const likeRes = await fetch(`http://localhost/api/like/status/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const likeData = await likeRes.json();
          if (likeData.success) setHasLiked(likeData.hasLiked);
        }

      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, token]);

  // --- Handlers ---

  const checkLogin = () => {
    if (!token || !user) {
      navigate("/login");
      return false;
    }
    return true;
  };

  // 1. Like Handler
  const handleLike = async () => {
    if (!checkLogin()) return;

    // Optimistic UI Update (Instant feedback)
    const previousLiked = hasLiked;
    const previousCount = likeCount;
    
    setHasLiked(!hasLiked);
    setLikeCount(prev => hasLiked ? prev - 1 : prev + 1);

    try {
      const res = await fetch(`http://localhost/api/like`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ blogId: id })
      });

      if (!res.ok) throw new Error();
    } catch (err) {
      // Revert if failed
      setHasLiked(previousLiked);
      setLikeCount(previousCount);
    }
  };

  // 2. Add Comment Handler
  const handleSubmitComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!checkLogin()) return;
    if (!newComment.trim()) return;

    setSubmittingComment(true);
    try {
      const res = await fetch(`http://localhost/api/comment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ content: newComment, blogId: id })
      });
      
      const data = await res.json();
      if (data.success) {
        setComments([data.data, ...comments]); // Add to top
        setNewComment("");
        setCommentCount(prev => prev + 1);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingComment(false);
    }
  };

  // 3. Delete Comment
  const handleDeleteComment = async (commentId: string) => {
    if (!confirm("Delete this comment?")) return;

    try {
      const res = await fetch(`http://localhost/api/comment/${commentId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        setComments(prev => prev.filter(c => c._id !== commentId));
        setCommentCount(prev => prev - 1);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 4. Update Comment
  const handleUpdateComment = async (commentId: string) => {
    try {
      const res = await fetch(`http://localhost/api/comment/${commentId}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ content: editContent })
      });

      if (res.ok) {
        setComments(prev => prev.map(c => 
          c._id === commentId ? { ...c, content: editContent } : c
        ));
        setEditingId(null);
      }
    } catch (err) {
      console.error(err);
    }
  };


  // --- Render States ---
  if (loading) return <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="animate-spin text-emerald-600" /></div>;
  if (error || !blog) return <div className="text-center py-20 text-stone-500">Blog not found</div>;

  const authorName = typeof blog.author === "object" ? `${cleanName(blog.author.first_name)} ${cleanName(blog.author.surname)}` : "Author";
  const contentImages = blog.images;
  const paragraphs = blog.body.split(/\n\s*\n/).filter(Boolean);
  let imageIndex = 0;

  return (
    <article className="mx-auto max-w-7xl px-4 py-12 sm:px-10 lg:px-18">
      {/* Back Link */}
      <div className="mb-8">
        <Link to="/" className="group inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-emerald-700">
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> Back
        </Link>
      </div>

      {/* Header */}
      <header className="mx-auto mb-10 max-w-3xl text-center">
        <h1 className="font-serif text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl">{blog.title}</h1>
        <div className="mt-6 flex items-center justify-center gap-6 border-t border-stone-200 pt-6 text-sm text-stone-500">
          <div className="flex items-center gap-2"><User size={16} /> <span className="text-stone-900 font-medium">{authorName}</span></div>
          <div className="flex items-center gap-2"><Clock size={16} /> <time>{formatDate(blog.createdAt)}</time></div>
        </div>
      </header>

      {/* Content */}
      <div className="prose prose-lg prose-stone prose-headings:font-serif prose-a:text-emerald-700 mx-auto max-w-3xl mb-16">
        {paragraphs.map((paragraph, index) => {
          const showImage = index > 0 && index % 2 !== 0 && imageIndex < contentImages.length;
          let imageToRender = showImage ? contentImages[imageIndex++] : null;

          return (
            <Fragment key={index}>
              <p className="whitespace-pre-wrap leading-loose text-stone-700">{paragraph}</p>
              {showImage && imageToRender && (
                <figure className="my-10 flex justify-center">
                  <img src={imageToRender} alt="" className="h-72 w-full max-w-2xl rounded-lg object-cover shadow-sm" />
                </figure>
              )}
            </Fragment>
          );
        })}
      </div>

      {/* --- INTERACTION SECTION (Like, Comment, Share) --- */}
      <div className="mx-auto max-w-3xl border-t border-stone-200 pt-10">
        
        {/* Action Bar: Likes, Comments, Share */}
        {/* Changed: Added justify-between and flex-wrap for better mobile layout */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-12">
          
          {/* Left Side: Like & Comment Count */}
          <div className="flex items-center gap-6">
            <button 
              onClick={handleLike}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                hasLiked 
                  ? "bg-blue-50 text-blue-600 ring-1 ring-blue-200" 
                  : "bg-gray-50 text-gray-600 hover:bg-gray-100 ring-1 ring-gray-200"
              }`}
            >
              <Heart size={20} className={hasLiked ? "fill-current" : ""} />
              {hasLiked ? "Liked" : "Like"} 
              <span className="ml-1 opacity-70">({likeCount})</span>
            </button>
            
            <div className="flex items-center gap-2 text-gray-500 text-sm font-medium">
              <MessageCircle size={20} />
              Comments ({commentCount})
            </div>
          </div>

          {/* Right Side: Share Buttons */}
          {/* Inserted the new component here */}
          <ShareButtons url={shareUrl} title={blog.title} />
        </div>

        {/* Comment Input */}
        <div className="mb-12 flex gap-4">
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-gray-200">
             {/* Show user avatar if logged in, else placeholder */}
             {user?.image ? <img src={user.image} alt="Me" className="h-full w-full object-cover"/> : <User className="h-full w-full p-2 text-gray-400"/>}
          </div>
          <form onSubmit={handleSubmitComment} className="flex-1 relative">
            <textarea 
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onClick={checkLogin} // Gate check on click
              placeholder={user ? "Write a comment..." : "Log in to comment..."}
              className="w-full rounded-2xl border border-gray-300 bg-gray-50 p-4 pr-12 text-sm focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 min-h-15 resize-none"
            />
            <button 
              type="submit" 
              disabled={submittingComment || !newComment.trim()}
              className="absolute bottom-3 right-3 text-blue-600 hover:text-blue-700 disabled:opacity-30 disabled:hover:text-blue-600"
            >
              {submittingComment ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
            </button>
          </form>
        </div>

        {/* Comment List */}
        <div className="space-y-6">
          {comments.length === 0 ? (
            <p className="text-center text-stone-400 italic">No comments yet. Be the first to share your thoughts!</p>
          ) : (
            comments.map((comment) => (
              <div key={comment._id} className="group flex gap-4">
                {/* Avatar */}
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-gray-100 ring-1 ring-gray-200">
                   {comment.author.image ? (
                     <img src={comment.author.image} alt="User" className="h-full w-full object-cover" />
                   ) : (
                     <User className="h-full w-full p-2 text-gray-400" />
                   )}
                </div>

                {/* Content Bubble */}
                <div className="flex-1">
                  <div className="rounded-2xl bg-gray-100 px-4 py-3">
                    <div className="flex items-baseline justify-between">
                      <h4 className="text-sm font-bold text-gray-900">
                        {cleanName(comment.author.first_name)} {cleanName(comment.author.surname)}
                      </h4>
                      <span className="text-xs text-gray-500">{formatTimeAgo(comment.createdAt)}</span>
                    </div>
                    
                    {/* View Mode vs Edit Mode */}
                    {editingId === comment._id ? (
                      <div className="mt-2">
                        <textarea 
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          className="w-full rounded-md border border-gray-300 p-2 text-sm focus:outline-blue-500"
                        />
                        <div className="mt-2 flex gap-2">
                          <button onClick={() => handleUpdateComment(comment._id)} className="text-xs font-bold text-blue-600 hover:underline">Save</button>
                          <button onClick={() => setEditingId(null)} className="text-xs text-gray-500 hover:underline">Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-1 text-sm text-gray-700 whitespace-pre-wrap">{comment.content}</p>
                    )}
                  </div>

                  {/* Actions (Only if owner or admin) */}
                  {(user?._id === comment.author._id || user?.role === 'admin') && (
                    <div className="mt-1 flex gap-4 px-4 text-xs font-medium text-gray-500 opacity-0 transition-opacity group-hover:opacity-100">
                      <button 
                        onClick={() => {
                          setEditingId(comment._id);
                          setEditContent(comment.content);
                        }} 
                        className="hover:text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDeleteComment(comment._id)} 
                        className="hover:text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </article>
  );
}