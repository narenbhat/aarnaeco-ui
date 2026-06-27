import React from "react";
import { Outlet, Link } from "react-router";
import { useSelector } from "react-redux";
import { RootState } from "../../app/store";
import Sidebar from "./Sidebar";
import TopNav from "./TopNav";

const MainLayout: React.FC = () => {
  const { sidebarCollapsed } = useSelector((state: RootState) => state.ui);
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Panel Content */}
      <div
        className={`flex flex-col flex-1 h-full overflow-hidden transition-all duration-300 ${
          sidebarCollapsed ? "md:pl-16" : "md:pl-64"
        }`}
      >
        {/* Onboarding Alert Banner */}
        {user && !user.is_onboarded && ["DONOR", "WAREHOUSE_ADMIN", "RECYCLER", "ZONE_MANAGER", "COLLECTOR"].some((r) => user.roles?.includes(r)) && (
          <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 text-xs flex justify-between items-center text-amber-600 dark:text-amber-500 select-none shrink-0">
            <span className="flex items-center gap-1.5 font-medium">
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping" />
              Account Incomplete: Please complete your profile and KYC verification setup to activate full features.
            </span>
            <Link
              to="/onboarding"
              className="rounded-lg bg-amber-500 hover:bg-amber-600 text-white dark:text-slate-950 font-bold px-3 py-1 transition-all"
            >
              Complete Onboarding &rarr;
            </Link>
          </div>
        )}

        {/* Sticky Header TopNav */}
        <TopNav />

        {/* Content View Area */}
        <main className="flex-1 overflow-y-auto bg-muted/30 p-3 md:p-4 lg:p-5">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="border-t bg-card py-3 px-6 text-center text-xs text-muted-foreground flex justify-between items-center">
          <div>
            Version 1.0.0 &middot; <span className="font-semibold text-primary">SaaS Admin</span>
          </div>
          <div className="flex gap-4">
            <a href="#" className="hover:text-foreground">Support</a>
            <a href="#" className="hover:text-foreground">Privacy Policy</a>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default MainLayout;
