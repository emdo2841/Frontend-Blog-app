import { useState, type FormEvent } from "react";
import { X, Send, Loader2 } from "lucide-react";

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ContactModal({ isOpen, onClose }: ContactModalProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    setLoading(false);
    setSuccess(true);
    
    // Close after showing success message
    setTimeout(() => {
        setSuccess(false);
        onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center px-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-lg rounded-2xl bg-white p-8 shadow-2xl ring-1 ring-gray-200 animate-in fade-in zoom-in-95 duration-200">
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        >
          <X size={20} />
        </button>

        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Get in Touch</h2>
          <p className="mt-1 text-sm text-gray-500">
            Have a question or want to work together? Send me a message.
          </p>
        </div>

        {success ? (
          <div className="flex h-64 flex-col items-center justify-center text-center text-emerald-600">
            <div className="rounded-full bg-emerald-100 p-4 mb-4">
                <Send size={32} />
            </div>
            <h3 className="text-xl font-bold">Message Sent!</h3>
            <p className="text-gray-600">I'll get back to you as soon as possible.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Name</label>
                <input required type="text" className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" placeholder="John Doe" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Email</label>
                <input required type="email" className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" placeholder="john@example.com" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Subject</label>
              <input required type="text" className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" placeholder="Project inquiry..." />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Message</label>
              <textarea required rows={4} className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" placeholder="Tell me about your project..." />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-70"
            >
              {loading ? <Loader2 className="animate-spin" /> : "Send Message"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}