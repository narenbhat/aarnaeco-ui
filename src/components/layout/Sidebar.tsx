import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../app/store";
import { toggleSidebar, setMobileSidebarOpen } from "../../app/store/uiSlice";
import logoImg from "../../assets/ecoloop.png";
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  KeyRound,
  FileSpreadsheet,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
  Truck,
  Database,
  Gavel,
  DollarSign,
  Sparkles,
  TrendingUp,
  Map,
  Calendar,
  User,
  Download,
  Upload,
  FlaskConical,
  Package,
  ArrowLeftRight,
  FileText,
  AlertTriangle,
} from "lucide-react";

interface SubMenuItem {
  name: string;
  path: string;
  permissions?: string[];
}

interface MenuItem {
  name: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  permissions: string[];
  children?: SubMenuItem[];
}

const Sidebar: React.FC = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const { sidebarCollapsed, mobileSidebarOpen } = useSelector((state: RootState) => state.ui);
  const { user } = useSelector((state: RootState) => state.auth);
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({});

  useEffect(() => {
    dispatch(setMobileSidebarOpen(false));
  }, [location.pathname, dispatch]);

  const menuItems: MenuItem[] = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
      permissions: [],
    },
    {
      name: "Pickups",
      path: "/pickups",
      icon: Truck,
      permissions: ["VIEW_PICKUP_STATUS", "CREATE_PICKUP_REQUEST"],
    },
    {
      name: "Requests",
      path: "/donor/requests",
      icon: FileSpreadsheet,
      permissions: ["VIEW_COLLECTION_HISTORY"],
    },
    {
      name: "Payouts",
      path: "/donor/payouts",
      icon: DollarSign,
      permissions: ["VIEW_PAYOUT_HISTORY"],
    },
    {
      name: "Community",
      path: "/donor/community",
      icon: Users,
      permissions: ["VIEW_COLLECTION_HISTORY"],
    },
    {
      name: "ESG Impact",
      path: "/donor/esg",
      icon: Sparkles,
      permissions: ["DOWNLOAD_ESG_REPORTS"],
    },
    // Warehouse nested items
    {
      name: "Inbound",
      path: "/inbound",
      icon: Download,
      permissions: ["MANAGE_WAREHOUSE_INVENTORY"],
      children: [
        { name: "Inbound Queue", path: "/inbound/queue" },
        { name: "Weigh-In", path: "/inbound/weigh-in" },
        { name: "Inbound Log", path: "/inbound/log" },
      ],
    },
    {
      name: "Outbound",
      path: "/outbound",
      icon: Upload,
      permissions: ["MANAGE_WAREHOUSE_INVENTORY"],
      children: [
        { name: "Dispatch Schedule", path: "/outbound/schedule" },
        { name: "Seal & Manifest", path: "/outbound/manifest" },
        { name: "Outbound Log", path: "/outbound/log" },
      ],
    },
    {
      name: "Inventory",
      path: "/inventory",
      icon: Database,
      permissions: ["MANAGE_WAREHOUSE_INVENTORY"],
      children: [
        { name: "Tank Levels", path: "/inventory/tanks" },
        { name: "Reconciliation", path: "/inventory/reconciliation" },
      ],
    },
    {
      name: "QA Lab",
      path: "/qa-lab",
      icon: FlaskConical,
      permissions: ["MANAGE_WAREHOUSE_INVENTORY"],
    },
    {
      name: "Lots",
      path: "/lots",
      icon: Package,
      permissions: ["MANAGE_WAREHOUSE_INVENTORY"],
    },
    {
      name: "Transfers",
      path: "/transfers",
      icon: ArrowLeftRight,
      permissions: ["MANAGE_WAREHOUSE_INVENTORY"],
    },
    {
      name: "Staff",
      path: "/staff",
      icon: Users,
      permissions: ["MANAGE_WAREHOUSE_INVENTORY"],
    },
    {
      name: "Reports",
      path: "/reports",
      icon: FileText,
      permissions: ["MANAGE_WAREHOUSE_INVENTORY"],
    },
    {
      name: "Emergency",
      path: "/emergency",
      icon: AlertTriangle,
      permissions: ["MANAGE_WAREHOUSE_INVENTORY"],
    },
    // Admin features
    {
      name: "Users",
      path: "/users",
      icon: Users,
      permissions: ["READ_USER"],
    },
    {
      name: "Roles",
      path: "/roles",
      icon: ShieldCheck,
      permissions: ["MANAGE_ROLES"],
    },
    {
      name: "Permissions",
      path: "/permissions",
      icon: KeyRound,
      permissions: ["MANAGE_PERMISSIONS"],
    },
    {
      name: "Audit Logs",
      path: "/audit-logs",
      icon: FileSpreadsheet,
      permissions: ["VIEW_AUDIT_LOGS"],
    },
    {
      name: "Settings",
      path: "/settings",
      icon: Settings,
      permissions: [],
    },
    // Zone Manager Navigation
    {
      name: "Zone Collectors",
      path: "/zone/collectors",
      icon: Users,
      permissions: ["MONITOR_ZONE_PERFORMANCE"],
    },
    {
      name: "Zone Donors",
      path: "/zone/donors",
      icon: Users,
      permissions: ["MONITOR_ZONE_PERFORMANCE"],
    },
    {
      name: "Zone Requests",
      path: "/zone/requests",
      icon: FileSpreadsheet,
      permissions: ["MONITOR_ZONE_PERFORMANCE"],
    },
    {
      name: "Zone Disputes",
      path: "/zone/disputes",
      icon: ShieldAlert,
      permissions: ["RESOLVE_DISPUTES"],
    },
    {
      name: "Zone Analytics",
      path: "/zone/analytics",
      icon: TrendingUp,
      permissions: ["VIEW_ZONE_ANALYTICS"],
    },
    {
      name: "Zone Config",
      path: "/zone/config",
      icon: Map,
      permissions: ["ASSIGN_TERRITORY"],
    },
    {
      name: "Zone Compliance",
      path: "/zone/compliance",
      icon: Calendar,
      permissions: ["MONITOR_ZONE_PERFORMANCE"],
    },
    // Collector Navigation
    {
      name: "Tasks",
      path: "/collector/tasks",
      icon: Calendar,
      permissions: ["ACCEPT_COLLECTION_TASK"],
    },
    {
      name: "Collections",
      path: "/collector/collections",
      icon: FileSpreadsheet,
      permissions: ["UPDATE_PICKUP_STATUS"],
    },
    {
      name: "Earnings",
      path: "/collector/earnings",
      icon: DollarSign,
      permissions: ["UPDATE_PICKUP_STATUS"],
    },
    {
      name: "Profile",
      path: "/collector/profile",
      icon: User,
      permissions: ["UPDATE_PICKUP_STATUS"],
    },
  ];

  // Auto-expand active submenus
  useEffect(() => {
    const newExpanded: Record<string, boolean> = {};
    menuItems.forEach((item) => {
      if (item.children) {
        const isChildActive = item.children.some((child) => location.pathname === child.path);
        if (isChildActive) {
          newExpanded[item.name] = true;
        }
      }
    });
    setExpandedMenus((prev) => ({ ...prev, ...newExpanded }));
  }, [location.pathname]);

  const toggleExpand = (menuName: string) => {
    setExpandedMenus((prev) => ({
      ...prev,
      [menuName]: !prev[menuName],
    }));
  };

  // RBAC Permission Check
  const filteredMenuItems = menuItems.filter((item) => {
    if (!user) return false;
    const userRoles = user.roles || [];

    // Donor items should ONLY be visible if the user has the DONOR role
    const isDonorItem = item.path.startsWith("/donor") || item.path === "/pickups";
    if (isDonorItem && !userRoles.includes("DONOR")) {
      return false;
    }

    // Zone Manager items should ONLY be visible if the user has ZONE_MANAGER or SUPER_ADMIN role
    const isZoneItem = item.path.startsWith("/zone");
    if (isZoneItem && !userRoles.includes("ZONE_MANAGER") && !userRoles.includes("SUPER_ADMIN")) {
      return false;
    }

    // Collector items should ONLY be visible if the user has the COLLECTOR role
    const isCollectorItem = item.path.startsWith("/collector");
    if (isCollectorItem && !userRoles.includes("COLLECTOR")) {
      return false;
    }

    // Admin-only management items (Users, Roles, Permissions, Audit Logs, Tanks, Auctions)
    const isAdminItem = [
      "/users", "/roles", "/permissions", "/audit-logs", "/tanks", "/auctions",
      "/inbound", "/outbound", "/inventory", "/qa-lab", "/lots", "/transfers",
      "/staff", "/reports", "/emergency"
    ].some((prefix) => item.path.startsWith(prefix));

    if (isAdminItem && !userRoles.includes("SUPER_ADMIN") && !userRoles.includes("ADMIN") && !userRoles.includes("WAREHOUSE_ADMIN") && !userRoles.includes("RECYCLER")) {
      return false;
    }

    // For standard permission items
    if (item.permissions.length === 0) return true;
    if (userRoles.includes("SUPER_ADMIN")) return true;

    const userPermissions = user.permissions || [];
    return item.permissions.some((perm) => userPermissions.includes(perm));
  });

  return (
    <>
      {/* Backdrop overlay for mobile drawer */}
      {mobileSidebarOpen && (
        <div
          onClick={() => dispatch(setMobileSidebarOpen(false))}
          className="fixed inset-0 z-20 bg-black/60 md:hidden backdrop-blur-xs transition-opacity duration-300"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex flex-col bg-card/95 backdrop-blur-xl md:bg-card/60 md:backdrop-blur-md border-r transition-all duration-300 ${
          sidebarCollapsed ? "w-16" : "w-64"
        } h-full shadow-[1px_0_10px_rgba(0,0,0,0.02)] dark:shadow-[1px_0_10px_rgba(0,0,0,0.2)] md:flex ${
          mobileSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Brand Logo Header */}
        <div className="flex h-14 items-center justify-between px-4 border-b border-border/50">
          <Link to="/dashboard" className="flex items-center gap-2 font-semibold text-primary overflow-hidden transition-all duration-200 hover:opacity-90">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg overflow-hidden shrink-0">
              <img src={logoImg} alt="EcoLoop Logo" className="h-9 w-9 object-contain" />
            </div>
            {!sidebarCollapsed && (
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80 text-sm font-extrabold tracking-tight">
                EcoLoop
              </span>
            )}
          </Link>
          <button
            onClick={() => dispatch(toggleSidebar())}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-all border border-transparent hover:border-border/30 shadow-none hover:shadow-sm"
          >
            {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Nav Link List */}
        <nav className="flex-1 space-y-0.5 p-2 overflow-y-auto">
          {filteredMenuItems.map((item) => {
            const hasChildren = !!item.children;
            const isExpanded = expandedMenus[item.name];
            
            // For parent menu: check if any child is active, or if it is exactly active
            const isActive = hasChildren 
              ? item.children!.some(child => location.pathname === child.path)
              : location.pathname === item.path;

            const Icon = item.icon;
            const isEmergency = item.path === "/emergency";

            const itemClass = `flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[12.5px] font-medium transition-all group relative cursor-pointer ${
              isActive
                ? isEmergency
                  ? "bg-red-500/20 text-red-500 border border-red-500/30"
                  : "bg-gradient-to-r from-primary to-primary/95 text-primary-foreground shadow-sm shadow-primary/10"
                : isEmergency
                  ? "text-red-500 hover:bg-red-500/10 hover:text-red-400"
                  : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
            }`;

            const renderLink = () => {
              if (hasChildren) {
                return (
                  <div
                    onClick={() => toggleExpand(item.name)}
                    className={itemClass}
                    title={sidebarCollapsed ? item.name : undefined}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                        isActive 
                          ? isEmergency ? "text-red-500" : "text-primary-foreground" 
                          : isEmergency ? "text-red-500" : "text-muted-foreground group-hover:text-foreground"
                      }`} />
                      {!sidebarCollapsed && <span className="tracking-wide truncate">{item.name}</span>}
                    </div>
                    {!sidebarCollapsed && (
                      isExpanded ? <ChevronUp className="h-3.5 w-3.5 shrink-0" /> : <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                    )}
                  </div>
                );
              }

              return (
                <Link
                  to={item.path}
                  className={itemClass}
                  title={sidebarCollapsed ? item.name : undefined}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                      isActive 
                        ? isEmergency ? "text-red-500" : "text-primary-foreground" 
                        : isEmergency ? "text-red-500" : "text-muted-foreground group-hover:text-foreground"
                    }`} />
                    {!sidebarCollapsed && <span className="tracking-wide truncate">{item.name}</span>}
                  </div>
                  {isActive && !isEmergency && (
                    <div className="absolute left-0 top-1.5 bottom-1.5 w-0.75 rounded-r bg-primary-foreground" />
                  )}
                </Link>
              );
            };

            return (
              <div key={item.path} className="space-y-0.5">
                {renderLink()}
                {hasChildren && isExpanded && !sidebarCollapsed && (
                  <div className="pl-6.5 pr-1 py-0.5 space-y-0.5 border-l border-border/40 ml-4.5">
                    {item.children!.map((child) => {
                      const isChildActive = location.pathname === child.path;
                      return (
                        <Link
                          key={child.path}
                          to={child.path}
                          className={`block rounded-md px-2.5 py-1 text-[11px] font-medium transition-all ${
                            isChildActive
                              ? "bg-muted text-foreground font-semibold"
                              : "text-muted-foreground hover:bg-muted/30 hover:text-foreground"
                          }`}
                        >
                          {child.name}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* User Info footer section */}
        {user && !sidebarCollapsed && (
          <div className="p-4 border-t border-border/50 bg-muted/10">
            <div className="flex items-center gap-3 rounded-xl border bg-muted/20 p-2.5 shadow-sm">
              <div className="h-9 w-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm uppercase shadow-sm">
                {user.first_name ? user.first_name.charAt(0) : ""}
                {user.last_name ? user.last_name.charAt(0) : ""}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-foreground truncate leading-normal">
                  {user.first_name} {user.last_name}
                </span>
                <span className="text-[9px] text-muted-foreground truncate uppercase font-bold tracking-wider">
                  {user.roles[0]}
                </span>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
