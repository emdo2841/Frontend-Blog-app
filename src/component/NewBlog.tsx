import { useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, X, Loader2, CheckCircle, AlertCircle, FileText } from "lucide-react";

export default function CreateBlogForm() {
  const navigate = useNavigate();

  // 1. State
  const [formData, setFormData] = useState({
    title: "",
    body: "",
    state: "draft", // Default to draft
  });
  
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error" | null; message: string }>({ type: null, message: "" });

  // 2. Text Input Handler
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 3. File Input Handler (Multiple Images)
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      
      // Combine new files with existing ones
      const newFiles = [...selectedFiles, ...filesArray];
      setSelectedFiles(newFiles);

      // Generate previews for UI
      const newPreviews = filesArray.map((file) => URL.createObjectURL(file));
      setPreviews((prev) => [...prev, ...newPreviews]);
    }
  };

  // 4. Remove Image Handler
  const removeImage = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // 5. Submit Handler
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setStatus({ type: null, message: "" });

    // Validation: Controller requires strictly at least 2 images
    if (selectedFiles.length < 2) {
      setStatus({ type: "error", message: "Please upload at least 2 images." });
      setIsLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("You must be logged in to post.");
      }

      // Build FormData for multipart/form-data request
      const data = new FormData();
      data.append("title", formData.title);
      data.append("body", formData.body);
      data.append("state", formData.state);

      // Append all files with the specific field name 'images'
      selectedFiles.forEach((file) => {
        data.append("images", file);
      });

      // ⚠️ UPDATED URL: Added port 8080 to match your backend
      const response = await fetch("http://localhost/api/blog", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          // Note: Content-Type header is NOT set here; fetch sets it automatically for FormData
        },
        body: data,
      });

      const result = await response.json();

      if (!response.ok) {
        // Handle specific status codes from your controller/middleware
        if (response.status === 401) throw new Error("Session expired. Please log in again.");
        if (response.status === 403) throw new Error("Access Denied: Admin privileges required.");
        
        throw new Error(result.message || "Failed to create blog post");
      }

      // Success
      setStatus({ type: "success", message: "Blog published successfully!" });
      
      // Redirect after 2 seconds
      setTimeout(() => navigate("/"), 2000);

    } catch (err: any) {
      setStatus({ type: "error", message: err.message || "Something went wrong" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl bg-white shadow-xl">
        
        {/* Header */}
        <div className="bg-emerald-600 px-8 py-6 text-white">
          <h2 className="text-2xl font-bold">Write New Story</h2>
          <p className="mt-1 text-emerald-100">Share your thoughts with the world.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 px-8 py-8">
          
          {/* Status Message */}
          {status.type && (
            <div className={`flex items-center gap-2 rounded-lg p-4 text-sm font-medium ${
              status.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
            }`}>
              {status.type === "success" ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
              {status.message}
            </div>
          )}

          {/* Title Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-lg font-medium focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              placeholder="Enter an engaging title..."
            />
          </div>

          {/* Body Input (Textarea) */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Content</label>
            <div className="relative">
              <textarea
                name="body"
                value={formData.body}
                onChange={handleChange}
                required
                rows={8}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 pl-10 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                placeholder="Tell your story..."
              />
              <FileText className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* State Select */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Status</label>
              <select
                name="state"
                value={formData.state}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="draft">Draft (Private)</option>
                <option value="published">Published (Public)</option>
              </select>
            </div>
          </div>

          {/* Image Upload Area */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700">
                Images <span className="text-emerald-600 font-bold">(Min 2 required)</span>
              </label>
              <span className="text-xs text-gray-500">{selectedFiles.length} selected</span>
            </div>

            {/* Custom File Button */}
            <div className="relative">
              <input
                type="file"
                multiple // Allows selecting multiple files
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="blog-images"
              />
              <label
                htmlFor="blog-images"
                className="flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 py-10 transition-colors hover:bg-gray-100"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-3">
                  <Upload size={24} />
                </div>
                <p className="text-sm font-medium text-gray-700">Click to upload images</p>
                <p className="text-xs text-gray-500 mt-1">PNG, JPG, GIF up to 5MB</p>
              </label>
            </div>

            {/* Image Previews Grid */}
            {previews.length > 0 && (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mt-4">
                {previews.map((src, index) => (
                  <div key={index} className="group relative h-24 overflow-hidden rounded-lg border border-gray-200">
                    <img src={src} alt={`Preview ${index}`} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-1 right-1 rounded-full bg-black/50 p-1 text-white opacity-0 transition-opacity hover:bg-red-500 group-hover:opacity-100"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center rounded-lg bg-emerald-600 px-4 py-4 font-bold text-white shadow-lg transition-all hover:bg-emerald-700 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Publishing...
                </>
              ) : (
                "Publish Post"
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}