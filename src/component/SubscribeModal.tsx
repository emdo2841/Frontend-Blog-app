import { useState, type FormEvent } from "react";
import { X, Mail, Loader2, CheckCircle } from "lucide-react";

interface SubscribeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SubscribeModal({ isOpen, onClose }: SubscribeModalProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("loading");

    try {
      const res = await fetch("http://localhost/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        setStatus("success");
        setMessage("Thanks for subscribing!");
        setTimeout(() => {
            onClose();
            setStatus("idle");
            setEmail("");
        }, 2000);
      } else {
        setStatus("error");
        setMessage(data.message || "Something went wrong");
      }
    } catch (error) {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center mt-44 bg-black/50 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <button onClick={onClose} className="absolute right-4 top-4 text-stone-400 hover:text-stone-600">
          <X size={24} />
        </button>

        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Mail size={24} />
          </div>
          <h2 className="text-2xl font-bold text-stone-900">Subscribe to our newsletter</h2>
          <p className="mt-2 text-stone-500">Get the latest articles and updates delivered to your inbox.</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-lg border border-stone-300 px-4 py-3 focus:border-blue-500 focus:outline-none"
          />
          
          <button
            type="submit"
            disabled={status === "loading" || status === "success"}
            className={`flex w-full items-center justify-center rounded-lg px-4 py-3 font-semibold text-white transition-all ${
                status === "success" ? "bg-green-600" : "bg-stone-900 hover:bg-stone-800"
            }`}
          >
            {status === "loading" ? <Loader2 className="animate-spin" /> : status === "success" ? <><CheckCircle className="mr-2 h-5 w-5" /> Subscribed</> : "Subscribe Now"}
          </button>

          {status === "error" && <p className="text-center text-sm text-red-600">{message}</p>}
        </form>
      </div>
    </div>
  );
}