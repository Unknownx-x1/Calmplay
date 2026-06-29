import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sprout, ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const [activeTab, setActiveTab] = useState<"signin" | "register">("signin");
  
  // Form States
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const { login, register, loginGuest } = useAuth();
  const [, setLocation] = useLocation();

  // Reset form when modal state changes
  useEffect(() => {
    if (isOpen) {
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setError("");
      setActiveTab("signin");
    }
  }, [isOpen]);

  // Close modal on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please fill in all credentials.");
      return;
    }

    if (activeTab === "register") {
      if (!name.trim()) {
        setError("Please enter your name.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      if (password.length < 5) {
        setError("Password should be at least 5 characters.");
        return;
      }

      try {
        register(email.trim(), password, name.trim());
        onClose();
        setLocation("/dashboard");
      } catch (err: any) {
        setError(err.message || "Failed to register.");
      }
    } else {
      // Sign In Flow
      try {
        login(email.trim(), password);
        onClose();
        setLocation("/dashboard");
      } catch (err: any) {
        setError(err.message || "Failed to sign in.");
      }
    }
  };

  const handleGuestAccess = () => {
    loginGuest();
    onClose();
    setLocation("/dashboard");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-md"
          />

          {/* Dialog Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="relative w-full max-w-md glass-premium rounded-[2.5rem] p-8 md:p-10 z-10 shadow-2xl overflow-hidden flex flex-col gap-6"
          >
            {/* Soft inner glow spots */}
            <div className="absolute -top-16 -right-16 w-32 h-32 bg-primary/20 rounded-full blur-2xl pointer-events-none -z-10" />
            <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-accent/20 rounded-full blur-2xl pointer-events-none -z-10" />

            {/* Close */}
            <button
              onClick={onClose}
              className="absolute top-6 right-6 p-1.5 rounded-full bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Logo / Header */}
            <div className="flex flex-col items-center text-center gap-2 mt-2">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-1 shadow-[0_0_15px_rgba(203,195,255,0.1)]">
                <Sprout className="w-6 h-6 animate-pulse" />
              </div>
              <h3 className="text-2xl font-bold text-foreground">Welcome to CalmPlay</h3>
              <p className="text-xs font-light text-muted-foreground max-w-xs leading-relaxed">
                Step away from daily clutter and enter your quiet digital garden.
              </p>
            </div>

            {/* Tab Selector */}
            <div className="flex w-full bg-white/5 p-1 rounded-xl border border-white/5">
              <button
                onClick={() => {
                  setActiveTab("signin");
                  setError("");
                }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === "signin"
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setActiveTab("register");
                  setError("");
                }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === "register"
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-1">
              
              {/* Registration Only field: Name */}
              <AnimatePresence mode="wait">
                {activeTab === "register" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex flex-col gap-1.5"
                  >
                    <label htmlFor="reg-name" className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Your Name
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      placeholder="e.g. Alex"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full h-11 rounded-lg bg-white/5 border border-white/10 px-4 text-xs text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary/50"
                      required
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="email-input" className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Email Address
                </label>
                <input
                  id="email-input"
                  type="email"
                  placeholder="name@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 rounded-lg bg-white/5 border border-white/10 px-4 text-xs text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary/50"
                  required
                />
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="pass-input" className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Password
                </label>
                <input
                  id="pass-input"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 rounded-lg bg-white/5 border border-white/10 px-4 text-xs text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary/50"
                  required
                />
              </div>

              {/* Registration Only field: Confirm Password */}
              <AnimatePresence mode="wait">
                {activeTab === "register" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex flex-col gap-1.5"
                  >
                    <label htmlFor="reg-confirm" className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Confirm Password
                    </label>
                    <input
                      id="reg-confirm"
                      type="password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full h-11 rounded-lg bg-white/5 border border-white/10 px-4 text-xs text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary/50"
                      required
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Validation errors */}
              {error && (
                <span className="text-xs text-red-400 font-medium mt-1 text-center">{error}</span>
              )}

              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold flex items-center justify-center gap-2 transition-all mt-2 shadow-[0_4px_14px_rgba(203,195,255,0.15)] hover:shadow-[0_6px_20px_rgba(203,195,255,0.3)] transform hover:-translate-y-0.5 text-xs"
              >
                {activeTab === "signin" ? "Enter Garden" : "Create & Enter"}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Guest Entry options */}
            <div className="relative flex py-1 items-center justify-center">
              <div className="flex-grow border-t border-white/5"></div>
              <span className="flex-shrink mx-4 text-[9px] font-light text-muted-foreground/40 uppercase tracking-widest">Or</span>
              <div className="flex-grow border-t border-white/5"></div>
            </div>

            <button
              onClick={handleGuestAccess}
              className="w-full h-11 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-foreground font-medium flex items-center justify-center transition-all text-xs"
            >
              Sign in as Guest Traveler
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
