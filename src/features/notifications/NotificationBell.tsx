import React, { useState, useRef, useEffect } from "react";
import { Bell, Info, AlertTriangle, MessageSquare, Plus } from "lucide-react";
import { useGetNotificationsQuery } from "../../services/api/notificationApi";

const MOCK_NOTIFICATIONS = [
  { id: "1", title: "New Pickup Scheduled", message: "A pickup is scheduled for tomorrow at 10 AM.", read: false, created_at: new Date().toISOString(), type: "pickup" },
  { id: "2", title: "Dispute Resolved", message: "Dispute #1234 has been resolved in your favor.", read: false, created_at: new Date(Date.now() - 3600000).toISOString(), type: "dispute" },
  { id: "3", title: "Auction Starting Soon", message: "Batch A1 is opening for bids in 15 minutes.", read: true, created_at: new Date(Date.now() - 86400000).toISOString(), type: "auction" },
];

export const NotificationBell: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  // Use real API, fallback to mock if API returns error or no data
  const { data, isLoading, error } = useGetNotificationsQuery();
  
  const notifications = (error || !data || data.length === 0) ? MOCK_NOTIFICATIONS : data;
  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getIcon = (type: string) => {
    switch(type) {
      case 'pickup': return <Plus className="h-4 w-4 text-blue-500" />;
      case 'dispute': return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      case 'auction': return <MessageSquare className="h-4 w-4 text-emerald-500" />;
      default: return <Info className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full hover:bg-muted transition-colors"
      >
        <Bell className="h-5 w-5 text-muted-foreground" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 rounded-xl border bg-card shadow-lg z-50 overflow-hidden">
          <div className="p-3 border-b flex justify-between items-center bg-muted/20">
            <h3 className="font-semibold text-sm">Notifications</h3>
            {unreadCount > 0 && (
              <span className="text-xs text-primary font-medium cursor-pointer hover:underline">Mark all as read</span>
            )}
          </div>
          
          <div className="max-h-80 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 text-center text-sm text-muted-foreground animate-pulse">Loading...</div>
            ) : notifications.length > 0 ? (
              notifications.map((notification: any) => (
                <div 
                  key={notification.id} 
                  className={`p-3 border-b last:border-0 hover:bg-muted/50 cursor-pointer transition-colors flex gap-3 ${!notification.read ? 'bg-primary/5' : ''}`}
                >
                  <div className={`mt-0.5 rounded-full p-1.5 h-7 w-7 flex items-center justify-center ${!notification.read ? 'bg-background shadow-sm' : 'bg-muted'}`}>
                    {getIcon(notification.type)}
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className={`text-sm ${!notification.read ? 'font-semibold text-foreground' : 'font-medium text-muted-foreground'}`}>
                      {notification.title}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {notification.message}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(notification.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  {!notification.read && (
                    <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                  )}
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-sm text-muted-foreground">
                <Bell className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
                No new notifications
              </div>
            )}
          </div>
          
          <div className="p-2 border-t text-center bg-muted/20">
            <button className="text-xs font-semibold text-primary hover:underline">
              View All Notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
