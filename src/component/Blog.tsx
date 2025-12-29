// import { useEffect, useState, type FormEvent } from 'react';
// import type { JSX } from 'react/jsx-runtime';
// import { Link } from 'react-router-dom';
// import { Trash2, Edit, Loader2, X, Save } from 'lucide-react';

// // --- Interfaces ---
// interface Author {
//   _id: string;
//   first_name: string;
//   surname: string;
//   image?: string;
// }

// interface BlogPost {
//   _id: string;
//   title: string;
//   body: string;
//   images: string[];
//   author: Author | string;
//   createdAt: string;
// }

// interface ApiResponse {
//   success: boolean;
//   message: string;
//   data: BlogPost[];
// }

// interface UserSession {
//   _id: string;
//   role: string;
// }

// // Helper to clean up names
// const cleanName = (name: string) => name.replace(/['"]+/g, '');

// export default function Blog(): JSX.Element {
//   const [posts, setPosts] = useState<BlogPost[]>([]);
//   const [loading, setLoading] = useState<boolean>(true);
//   const [error, setError] = useState<string | null>(null);

//   // --- Modal State ---
//   const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
//   const [editTitle, setEditTitle] = useState("");
//   const [editBody, setEditBody] = useState("");
//   const [isUpdating, setIsUpdating] = useState(false);

//   // Get User Session
//   const userString = localStorage.getItem("user");
//   const user: UserSession | null = userString ? JSON.parse(userString) : null;
//   const token = localStorage.getItem("token");

//   useEffect(() => {
//     const fetchBlogs = async () => {
//       try {
//         const response = await fetch('http://localhost/api/blog');
//         if (!response.ok) throw new Error(`Error: ${response.statusText}`);
        
//         const jsonData: ApiResponse = await response.json();
        
//         if (jsonData.success) {
//           setPosts(jsonData.data);
//         } else {
//           setError(jsonData.message || "Failed to fetch blogs");
//         }
//       } catch (err: any) {
//         console.error("Fetch error:", err);
//         setError(err.message || "An unexpected error occurred");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchBlogs();
//   }, []);

//   // --- Handle Delete ---
//   const handleDelete = async (e: React.MouseEvent, postId: string) => {
//     e.preventDefault(); 
//     e.stopPropagation();

//     if (!confirm("Are you sure you want to delete this post?")) return;

//     try {
//       // Ensure your Backend Router has router.delete('/:id', ...)
//       const response = await fetch(`http://localhost/api/blog/${postId}`, {
//         method: "DELETE",
//         headers: {
//           "Authorization": `Bearer ${token}`
//         }
//       });

//       if (response.ok) {
//         setPosts(prev => prev.filter(post => post._id !== postId));
//       } else {
//         const data = await response.json();
//         alert(data.message || "Failed to delete post");
//       }
//     } catch (error) {
//       console.error("Delete error", error);
//       alert("Server error while deleting");
//     }
//   };

//   // --- Open Edit Modal ---
//   const openEditModal = (e: React.MouseEvent, post: BlogPost) => {
//     e.preventDefault();
//     e.stopPropagation();
//     setEditingPost(post);
//     setEditTitle(post.title);
//     setEditBody(post.body);
//   };

//   // --- Submit Edit ---
//   const handleUpdateSubmit = async (e: FormEvent) => {
//     e.preventDefault();
//     if (!editingPost) return;

//     setIsUpdating(true);
//     try {
//       const response = await fetch(`http://localhost/api/blog/${editingPost._id}`, {
//         method: "PUT",
//         headers: {
//           "Content-Type": "application/json",
//           "Authorization": `Bearer ${token}`
//         },
//         body: JSON.stringify({
//           title: editTitle,
//           body: editBody
//         })
//       });

//       const data = await response.json();

//       if (response.ok) {
//         // Update local state with new data
//         setPosts(prev => prev.map(p => 
//           p._id === editingPost._id ? { ...p, title: editTitle, body: editBody } : p
//         ));
//         setEditingPost(null); // Close modal
//       } else {
//         alert(data.message || "Failed to update post");
//       }
//     } catch (error) {
//       console.error("Update error", error);
//       alert("Server error while updating");
//     } finally {
//       setIsUpdating(false);
//     }
//   };

//   if (loading) {
//     return (
//       <div className="flex h-96 items-center justify-center">
//         <Loader2 className="h-12 w-12 animate-spin text-emerald-600" />
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="flex h-96 flex-col items-center justify-center text-red-500">
//         <p className="text-lg font-semibold">Oops!</p>
//         <p>{error}</p>
//       </div>
//     );
//   }

//   return (
//     <div className="mx-auto max-w-7xl px-4 py-12 sm:px-10 lg:px-18">
//       {/* --- BLOG GRID --- */}
//       <ul className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
//         {posts.map((post) => {
//           const authorObj = typeof post.author === 'object' ? (post.author as Author) : null;
//           const authorName = authorObj
//             ? `${cleanName(authorObj.first_name)} ${cleanName(authorObj.surname)}`
//             : 'Unknown Author';
            
//           const isOwner = user && authorObj && user._id === authorObj._id;

//           return (
//             <li key={post._id} className="h-full relative group">
//               <Link
//                 to={`/blog/${post._id}`}
//                 className="flex h-full flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition-all hover:shadow-md dark:border-stone-800 dark:bg-stone-900"
//               >
//                 <div className="relative h-28 w-full overflow-hidden bg-stone-100 dark:bg-stone-800">
//                   {post.images && post.images.length > 0 ? (
//                     <img
//                       src={post.images[0]}
//                       alt={post.title}
//                       className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
//                     />
//                   ) : (
//                     <div className="flex h-full w-full items-center justify-center text-stone-400">
//                       <span>No Image Available</span>
//                     </div>
//                   )}

//                   {/* Owner Buttons */}
//                   {isOwner && (
//                     <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
//                       <button
//                         onClick={(e) => openEditModal(e, post)}
//                         className="rounded-full bg-white/90 p-2 text-blue-600 shadow-sm hover:bg-blue-50"
//                         title="Edit Post"
//                       >
//                         <Edit size={16} />
//                       </button>
//                       <button
//                         onClick={(e) => handleDelete(e, post._id)}
//                         className="rounded-full bg-white/90 p-2 text-red-600 shadow-sm hover:bg-red-50"
//                         title="Delete Post"
//                       >
//                         <Trash2 size={16} />
//                       </button>
//                     </div>
//                   )}
//                 </div>

//                 <div className="flex flex-1 flex-col p-6">
//                   <h3 className="mb-2 text-xl font-bold leading-tight text-stone-900 transition-colors group-hover:text-emerald-600 dark:text-stone-100 dark:group-hover:text-emerald-500">
//                     {post.title}
//                   </h3>
//                   {/* <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
//                     {post.body}
//                   </p> */}
//                   <div className="mt-auto flex items-center justify-between border-t border-stone-100 pt-4 text-xs font-medium text-stone-500 dark:border-stone-800 dark:text-stone-500">
//                     <span className="flex items-center gap-1">
//                       By <span className="text-stone-900 dark:text-stone-300">{authorName}</span>
//                     </span>
//                     <time>
//                       {new Date(post.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
//                     </time>
//                   </div>
//                 </div>
//               </Link>
//             </li>
//           );
//         })}
//       </ul>

//       {/* --- EDIT MODAL --- */}
//       {editingPost && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
//           <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-stone-900">
//             <div className="flex items-center justify-between mb-4">
//               <h2 className="text-xl font-bold text-stone-900 dark:text-white">Edit Post</h2>
//               <button onClick={() => setEditingPost(null)} className="text-stone-400 hover:text-stone-600">
//                 <X size={24} />
//               </button>
//             </div>

//             <form onSubmit={handleUpdateSubmit} className="space-y-4">
//               <div>
//                 <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Title</label>
//                 <input
//                   type="text"
//                   value={editTitle}
//                   onChange={(e) => setEditTitle(e.target.value)}
//                   className="w-full rounded-lg border border-stone-300 px-4 py-2 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:bg-stone-800 dark:border-stone-700"
//                   required
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Body</label>
//                 <textarea
//                   value={editBody}
//                   onChange={(e) => setEditBody(e.target.value)}
//                   rows={5}
//                   className="w-full rounded-lg border border-stone-300 px-4 py-2 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:bg-stone-800 dark:border-stone-700"
//                   required
//                 />
//               </div>

//               <div className="flex justify-end gap-3 pt-2">
//                 <button
//                   type="button"
//                   onClick={() => setEditingPost(null)}
//                   className="rounded-lg px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   disabled={isUpdating}
//                   className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
//                 >
//                   {isUpdating ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
//                   Save Changes
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

import { useEffect, useState, type FormEvent } from 'react';
import type { JSX } from 'react/jsx-runtime';
import { Link } from 'react-router-dom';
import { Trash2, Edit, Loader2, X, Save, Image as ImageIcon } from 'lucide-react';

// --- Interfaces ---
interface Author {
  _id: string;
  first_name: string;
  surname: string;
  image?: string;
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
  role: string;
}

const cleanName = (name: string) => name.replace(/['"]+/g, '');

export default function Blog(): JSX.Element {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // --- Modal State ---
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [editFiles, setEditFiles] = useState<FileList | null>(null); // NEW: To hold selected files
  const [isUpdating, setIsUpdating] = useState(false);

  // Get User Session
  const userString = localStorage.getItem("user");
  const user: UserSession | null = userString ? JSON.parse(userString) : null;
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await fetch('http://localhost/api/blog');
        if (!response.ok) throw new Error(`Error: ${response.statusText}`);
        
        const jsonData: ApiResponse = await response.json();
        
        if (jsonData.success) {
          setPosts(jsonData.data);
        } else {
          setError(jsonData.message || "Failed to fetch blogs");
        }
      } catch (err: any) {
        console.error("Fetch error:", err);
        setError(err.message || "An unexpected error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  // --- Handle Delete ---
  const handleDelete = async (e: React.MouseEvent, postId: string) => {
    e.preventDefault(); 
    e.stopPropagation();

    if (!confirm("Are you sure you want to delete this post?")) return;

    try {
      const response = await fetch(`http://localhost/api/blog/${postId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (response.ok) {
        setPosts(prev => prev.filter(post => post._id !== postId));
      } else {
        const data = await response.json();
        alert(data.message || "Failed to delete post");
      }
    } catch (error) {
      console.error("Delete error", error);
      alert("Server error while deleting");
    }
  };

  // --- Open Edit Modal ---
  const openEditModal = (e: React.MouseEvent, post: BlogPost) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingPost(post);
    setEditTitle(post.title);
    setEditBody(post.body);
    setEditFiles(null); // Reset files on open
  };

  // --- Submit Edit (Updated for Images) ---
  const handleUpdateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;

    setIsUpdating(true);
    try {
      // 1. Create FormData object
      const formData = new FormData();
      formData.append('title', editTitle);
      formData.append('body', editBody);

      // 2. Append Images if selected
      if (editFiles && editFiles.length > 0) {
        for (let i = 0; i < editFiles.length; i++) {
          formData.append('images', editFiles[i]);
        }
      }

      // 3. Fetch with FormData
      const response = await fetch(`http://localhost/api/blog/${editingPost._id}`, {
        method: "PUT",
        headers: {
          // NOTE: Do NOT set Content-Type to application/json. 
          // Browser sets multipart/form-data boundary automatically.
          "Authorization": `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (response.ok) {
        // Update local state with new data (including new images if returned)
        setPosts(prev => prev.map(p => 
          p._id === editingPost._id ? data.data : p
        ));
        setEditingPost(null); // Close modal
      } else {
        alert(data.message || "Failed to update post");
      }
    } catch (error) {
      console.error("Update error", error);
      alert("Server error while updating");
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) return <div className="flex h-96 items-center justify-center"><Loader2 className="h-12 w-12 animate-spin text-emerald-600" /></div>;
  if (error) return <div className="flex h-96 flex-col items-center justify-center text-red-500"><p className="text-lg font-semibold">Oops!</p><p>{error}</p></div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* --- BLOG GRID --- */}
      <ul className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => {
          const authorObj = typeof post.author === 'object' ? (post.author as Author) : null;
          const authorName = authorObj
            ? `${cleanName(authorObj.first_name)} ${cleanName(authorObj.surname)}`
            : 'Unknown Author';
            
          const isOwner = user && authorObj && user._id === authorObj._id;

          return (
            <li key={post._id} className="h-full relative group">
              <Link
                to={`/blog/${post._id}`}
                className="flex h-full flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition-all hover:shadow-md dark:border-stone-800 dark:bg-stone-900"
              >
                <div className="relative h-48 w-full overflow-hidden bg-stone-100 dark:bg-stone-800">
                  {post.images && post.images.length > 0 ? (
                    <img
                      src={post.images[0]}
                      alt={post.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-stone-400">
                      <span>No Image Available</span>
                    </div>
                  )}

                  {/* Owner Buttons */}
                  {isOwner && (
                    <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <button
                        onClick={(e) => openEditModal(e, post)}
                        className="rounded-full bg-white/90 p-2 text-blue-600 shadow-sm hover:bg-blue-50"
                        title="Edit Post"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={(e) => handleDelete(e, post._id)}
                        className="rounded-full bg-white/90 p-2 text-red-600 shadow-sm hover:bg-red-50"
                        title="Delete Post"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="mb-2 text-xl font-bold leading-tight text-stone-900 transition-colors group-hover:text-emerald-600 dark:text-stone-100 dark:group-hover:text-emerald-500">
                    {post.title}
                  </h3>
                  <div className="mt-auto flex items-center justify-between border-t border-stone-100 pt-4 text-xs font-medium text-stone-500 dark:border-stone-800 dark:text-stone-500">
                    <span className="flex items-center gap-1">
                      By <span className="text-stone-900 dark:text-stone-300">{authorName}</span>
                    </span>
                    <time>
                      {new Date(post.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </time>
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      {/* --- EDIT MODAL --- */}
      {editingPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-stone-900 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-stone-900 dark:text-white">Edit Post</h2>
              <button onClick={() => setEditingPost(null)} className="text-stone-400 hover:text-stone-600">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Title</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 px-4 py-2 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:bg-stone-800 dark:border-stone-700"
                  required
                />
              </div>

              {/* Body */}
              <div>
                <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Body</label>
                <textarea
                  value={editBody}
                  onChange={(e) => setEditBody(e.target.value)}
                  rows={5}
                  className="w-full rounded-lg border border-stone-300 px-4 py-2 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:bg-stone-800 dark:border-stone-700"
                  required
                />
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">Update Images</label>
                
                {/* Existing Images Preview */}
                {editingPost.images.length > 0 && (
                  <div className="mb-3 flex gap-2 overflow-x-auto pb-2">
                    {editingPost.images.map((img, idx) => (
                      <img key={idx} src={img} alt="Current" className="h-16 w-16 rounded object-cover border border-stone-200" />
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-stone-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 dark:hover:bg-gray-800 dark:bg-gray-700 border-stone-300 hover:border-emerald-500">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <ImageIcon className="w-8 h-8 mb-2 text-gray-500 dark:text-gray-400" />
                      <p className="mb-2 text-sm text-gray-500 dark:text-gray-400"><span className="font-semibold">Click to upload</span> new images</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">If you upload, old images will be replaced.</p>
                    </div>
                    <input 
                      type="file" 
                      className="hidden" 
                      multiple 
                      accept="image/*"
                      onChange={(e) => setEditFiles(e.target.files)} 
                    />
                  </label>
                </div>
                {editFiles && <p className="mt-2 text-xs text-emerald-600">{editFiles.length} new file(s) selected</p>}
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingPost(null)}
                  className="rounded-lg px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {isUpdating ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}