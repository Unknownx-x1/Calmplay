import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Flower2, LogOut, User } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { LoginModal } from "@/components/LoginModal";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <motion.nav 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 border-b ${
          scrolled ? "bg-background/40 backdrop-blur-xl border-white/5 shadow-[0_4px_30px_rgba(0,0,0,0.2)]" : "bg-transparent border-transparent py-2"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
              <Flower2 className="w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tight text-foreground">CalmPlay</span>
          </Link>
          
          {/* Main Navigation (Visible on Landing Page) */}
          {location === "/" && (
            <div className="hidden md:flex items-center gap-8">
              {[
                { label: "Home", href: "#home" },
                { label: "Try Demo", href: "#try-demo" },
                { label: "Why CalmPlay", href: "#why-calmplay" },
                { label: "How It Works", href: "#how-it-works" },
                { label: "Science", href: "#science" },
                { label: "Garden", href: "#garden" }
              ].map((item) => (
                <a key={item.label} href={item.href} className="text-sm font-medium text-foreground/70 hover:text-primary transition-colors duration-200">
                  {item.label}
                </a>
              ))}
            </div>
          )}

          {/* Auth Action buttons */}
          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <Link href="/dashboard" className="hidden sm:flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors">
                  <User className="w-3.5 h-3.5" />
                  {user.name}
                </Link>
                {location !== "/dashboard" ? (
                  <Button 
                    onClick={() => setLocation("/dashboard")}
                    className="rounded-full px-6 bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_4px_14px_rgba(203,195,255,0.15)] hover:shadow-[0_6px_20px_rgba(203,195,255,0.3)] transition-all duration-300 transform hover:-translate-y-0.5"
                  >
                    Go to Dashboard
                  </Button>
                ) : (
                  <Button 
                    onClick={() => {
                      logout();
                      setLocation("/");
                    }}
                    variant="outline"
                    className="rounded-full px-4 bg-white/5 border-white/10 hover:bg-red-950/20 hover:border-red-900/30 text-foreground transition-all flex items-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5 text-red-400" />
                    Logout
                  </Button>
                )}
              </div>
            ) : (
              <Button 
                onClick={() => setIsLoginOpen(true)}
                className="rounded-full px-6 bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_4px_14px_rgba(203,195,255,0.15)] hover:shadow-[0_6px_20px_rgba(203,195,255,0.3)] transition-all duration-300 transform hover:-translate-y-0.5"
              >
                Login
              </Button>
            )}
          </div>
        </div>
      </motion.nav>

      {/* Login Modal Overlay */}
      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
    </>
  );
}
