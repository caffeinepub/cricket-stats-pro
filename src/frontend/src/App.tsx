import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import { TopNav } from "./components/TopNav";
import { Dashboard } from "./pages/Dashboard";
import { Matches } from "./pages/Matches";
import { Players } from "./pages/Players";
import { Tournaments } from "./pages/Tournaments";

export type ActiveTab = "dashboard" | "players" | "matches" | "tournaments";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background:
          "linear-gradient(160deg, oklch(0.12 0.03 230) 0%, oklch(0.16 0.04 222) 100%)",
      }}
    >
      <TopNav activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 container mx-auto px-4 py-6 max-w-7xl">
        {activeTab === "dashboard" && <Dashboard setActiveTab={setActiveTab} />}
        {activeTab === "players" && <Players />}
        {activeTab === "matches" && <Matches />}
        {activeTab === "tournaments" && <Tournaments />}
      </main>
      <footer className="border-t border-border/30 mt-auto">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex gap-6 text-sm text-muted-foreground">
              <span className="hover:text-primary transition-colors cursor-pointer">
                About
              </span>
              <span className="hover:text-primary transition-colors cursor-pointer">
                Data Sources
              </span>
              <span className="hover:text-primary transition-colors cursor-pointer">
                Terms
              </span>
              <span className="hover:text-primary transition-colors cursor-pointer">
                Contact
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()}. Built with ❤️ using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>
      <Toaster />
    </div>
  );
}
