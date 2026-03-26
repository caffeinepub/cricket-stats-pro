import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ChevronDown,
  LogIn,
  LogOut,
  Menu,
  Trophy,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
import type { ActiveTab } from "../App";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const NAV_ITEMS: { label: string; tab: ActiveTab }[] = [
  { label: "Dashboard", tab: "dashboard" },
  { label: "Players", tab: "players" },
  { label: "Matches", tab: "matches" },
  { label: "Tournaments", tab: "tournaments" },
];

interface TopNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

export function TopNav({ activeTab, setActiveTab }: TopNavProps) {
  const { identity, login, clear, isLoggingIn } = useInternetIdentity();
  const [mobileOpen, setMobileOpen] = useState(false);
  const principal = identity?.getPrincipal().toString();
  const shortId = principal ? `${principal.slice(0, 5)}...` : null;

  return (
    <header
      className="sticky top-0 z-50 border-b border-border/40"
      style={{
        background: "oklch(0.14 0.035 226 / 0.95)",
        backdropFilter: "blur(12px)",
      }}
    >
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex items-center h-16 gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <Trophy className="w-6 h-6 text-primary" />
            <span className="font-display font-bold text-lg text-foreground tracking-wide">
              CRIC ANALYTICA
            </span>
          </div>

          {/* Desktop Nav */}
          <nav
            className="hidden md:flex items-center gap-1 ml-6"
            data-ocid="nav.panel"
          >
            {NAV_ITEMS.map((item) => (
              <button
                type="button"
                key={item.tab}
                onClick={() => setActiveTab(item.tab)}
                data-ocid={`nav.${item.tab}.link`}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === item.tab
                    ? "bg-primary/20 text-primary border border-primary/30"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-3">
            {identity ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-2"
                    data-ocid="nav.user.dropdown_menu"
                  >
                    <Avatar className="w-7 h-7">
                      <AvatarFallback className="bg-primary/20 text-primary text-xs">
                        <User className="w-4 h-4" />
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:block text-sm text-muted-foreground">
                      {shortId}
                    </span>
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="bg-card border-border"
                >
                  <DropdownMenuItem
                    onClick={clear}
                    className="gap-2 text-destructive cursor-pointer"
                    data-ocid="nav.logout.button"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                size="sm"
                onClick={login}
                disabled={isLoggingIn}
                className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
                data-ocid="nav.login.button"
              >
                <LogIn className="w-4 h-4" />
                {isLoggingIn ? "Connecting..." : "Login"}
              </Button>
            )}

            {/* Mobile menu button */}
            <button
              type="button"
              className="md:hidden p-2 text-muted-foreground hover:text-foreground"
              onClick={() => setMobileOpen(!mobileOpen)}
              data-ocid="nav.menu.button"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <nav className="md:hidden pb-4 flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                type="button"
                key={item.tab}
                onClick={() => {
                  setActiveTab(item.tab);
                  setMobileOpen(false);
                }}
                data-ocid={`nav.mobile.${item.tab}.link`}
                className={`px-4 py-3 rounded-md text-sm font-medium transition-all text-left ${
                  activeTab === item.tab
                    ? "bg-primary/20 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
