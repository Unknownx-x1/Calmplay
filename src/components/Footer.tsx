import { Flower2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="py-12 border-t border-black/5 bg-background">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2">
          <Flower2 className="w-5 h-5 text-primary" />
          <span className="font-bold text-lg text-foreground">CalmPlay</span>
        </div>
        
        <div className="flex items-center gap-6 text-sm text-foreground/60">
          <a href="#" className="hover:text-primary transition-colors">Privacy</a>
          <a href="#" className="hover:text-primary transition-colors">Terms</a>
          <a href="#" className="hover:text-primary transition-colors">Contact</a>
          <a href="#" className="hover:text-primary transition-colors">GitHub</a>
        </div>

        <div className="text-sm text-foreground/40">
          © {new Date().getFullYear()} CalmPlay. All rights reserved.
        </div>
      </div>
    </footer>
  );
}