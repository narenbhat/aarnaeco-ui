import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../app/store";
import { logout } from "../../app/store/authSlice";
import { setTheme, toggleMobileSidebar, ThemeMode } from "../../app/store/uiSlice";
import { Sun, Moon, Laptop, LogOut, User as UserIcon, Settings as SettingsIcon, Menu, Search, Command } from "lucide-react";
import { NotificationBell } from "../../features/notifications/NotificationBell";

const TopNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const { theme } = useSelector((state: RootState) => state.ui);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  // Convert current path to breadcrumb title
  const getBreadcrumbTitle = () => {
    const path = location.pathname.substring(1);
    if (!path) return "Overview";
    return path.charAt(0).toUpperCase() + path.slice(1).replace("-", " ");
  };

  const handleThemeChange = (mode: ThemeMode) => {
    dispatch(setTheme(mode));
  };

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Close dropdown on navigation change
  useEffect(() => {
    setDropdownOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-10 flex h-14 w-full items-center justify-between border-b bg-card/65 backdrop-blur-lg px-5 shadow-sm border-border/50">
      {/* Breadcrumbs & Mobile Trigger */}
      <div className="flex items-center gap-4">
        {/* Mobile menu trigger */}
        <button
          onClick={() => dispatch(toggleMobileSidebar())}
          className="md:hidden rounded-lg p-2 hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden md:flex items-center gap-2 text-xs font-semibold text-muted-foreground select-none">
          <span className="hover:text-foreground transition-all cursor-pointer">Console</span>
          <span>/</span>
          <span className="font-bold text-foreground tracking-wide">{getBreadcrumbTitle()}</span>
        </div>
      </div>

      {/* Global Search Input (Linear/Notion Command Palette style) */}
      <div className="hidden lg:flex items-center w-full max-w-sm relative group mx-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60 group-hover:text-foreground transition-colors" />
        <input
          type="text"
          placeholder="Search settings, actions..."
          className="w-full rounded-xl bg-muted/40 border border-border/40 py-2 pl-9 pr-14 text-xs placeholder-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card focus:border-transparent transition-all"
        />
        {/* Command shortcut badge */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-0.5 rounded border bg-card px-1 text-[9px] font-bold text-muted-foreground/60 select-none shadow-sm">
          <Command className="h-2.5 w-2.5" />
          <span>K</span>
        </div>
      </div>

      {/* Toolbar Options (Theme Toggle & Account Menu) */}
      <div className="flex items-center gap-4">
        {/* Onboarding Incomplete Action Button */}
        {user && !user.is_onboarded && ["DONOR", "WAREHOUSE_ADMIN", "RECYCLER", "ZONE_MANAGER", "COLLECTOR"].some((r) => user.roles?.includes(r)) && (
          <Link
            to="/onboarding"
            className="flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-500 px-3 py-1.5 text-xs font-bold transition-all shadow-sm select-none"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" /> Complete Setup
          </Link>
        )}

        <NotificationBell />

        {/* Theme Toggle Button Group */}
        <div className="flex items-center rounded-xl border border-border/40 bg-muted/30 p-1 gap-1">
          <button
            onClick={() => handleThemeChange("light")}
            className={`rounded-lg p-1.5 transition-all duration-200 ${
              theme === "light" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground/60 hover:text-foreground hover:bg-card/30"
            }`}
            title="Light Theme"
          >
            <Sun className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleThemeChange("dark")}
            className={`rounded-lg p-1.5 transition-all duration-200 ${
              theme === "dark" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground/60 hover:text-foreground hover:bg-card/30"
            }`}
            title="Dark Theme"
          >
            <Moon className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleThemeChange("system")}
            className={`rounded-lg p-1.5 transition-all duration-200 ${
              theme === "system" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground/60 hover:text-foreground hover:bg-card/30"
            }`}
            title="System Theme"
          >
            <Laptop className="h-4 w-4" />
          </button>
        </div>

        {/* User Account Dropdown */}
        {user && (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2.5 rounded-full border border-border/40 bg-muted/20 p-1 pr-3 hover:bg-muted/50 transition-all select-none cursor-pointer"
            >
              <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-primary to-blue-400 text-white flex items-center justify-center font-bold text-xs uppercase shadow-md shadow-primary/10">
                {user.first_name ? user.first_name.charAt(0) : ""}
                {user.last_name ? user.last_name.charAt(0) : ""}
              </div>
              <span className="hidden sm:inline text-xs font-semibold max-w-[100px] truncate text-foreground/80">
                {user.first_name}
              </span>
            </button>

            {/* Premium dropdown list panel */}
            <div
              className={`absolute right-0 top-full mt-2.5 w-52 origin-top-right rounded-2xl border bg-card/95 backdrop-blur-xl p-1.5 shadow-lg border-border/50 transition-all duration-200 z-50 ${
                dropdownOpen
                  ? "opacity-100 scale-100 pointer-events-auto"
                  : "opacity-0 scale-95 pointer-events-none"
              }`}
            >
              <div className="px-3.5 py-2.5 border-b text-left">
                <p className="text-xs font-bold text-foreground truncate leading-normal">
                  {user.first_name} {user.last_name}
                </p>
                <p className="text-[10px] text-muted-foreground truncate leading-normal mt-0.5">{user.email}</p>
                <span className="inline-block mt-1.5 rounded-md bg-primary/10 text-primary px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                  {user.roles[0]}
                </span>
              </div>
              
              <Link
                to="/profile"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-all mt-1"
              >
                <UserIcon className="h-4 w-4" /> My Profile
              </Link>
              <Link
                to="/settings"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-all"
              >
                <SettingsIcon className="h-4 w-4" /> Settings
              </Link>
              
              <div className="border-t my-1.5 border-border/50" />
              
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-destructive hover:bg-destructive/10 text-left transition-all"
              >
                <LogOut className="h-4 w-4" /> Log Out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default TopNav;
