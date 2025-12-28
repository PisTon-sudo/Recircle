import { Button } from "@/components/ui/button";
import { Home, Search, PlusCircle, MessageCircle, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  isActive?: boolean;
  badge?: number;
  onClick?: () => void;
}

function NavItem({ icon, label, isActive, badge, onClick }: NavItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 py-2 px-4 rounded-xl transition-all duration-300",
        isActive 
          ? "text-primary" 
          : "text-muted-foreground hover:text-foreground"
      )}
    >
      <div className="relative">
        {icon}
        {badge && badge > 0 && (
          <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
            {badge > 9 ? "9+" : badge}
          </div>
        )}
      </div>
      <span className="text-xs font-medium">{label}</span>
    </button>
  );
}

export function BottomNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const handleProfileClick = () => {
    if (user) {
      navigate('/profile');
    } else {
      navigate('/auth');
    }
  };

  const handleChatClick = () => {
    if (user) {
      navigate('/chat');
    } else {
      navigate('/auth');
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50">
      <div className="glass-strong border-t border-border/50 px-2 pb-safe">
        <div className="flex items-center justify-around max-w-lg mx-auto">
          <NavItem 
            icon={<Home className="w-6 h-6" />} 
            label="Home" 
            isActive={location.pathname === '/'} 
            onClick={() => navigate('/')}
          />
          <NavItem 
            icon={<Search className="w-6 h-6" />} 
            label="Search" 
          />
          
          {/* Center Add Button */} 
          <div className="relative -mt-6">
            <Button 
              size="icon-lg" 
              className="w-14 h-14 rounded-full shadow-glow"
              onClick={() => navigate('/add-listing')} // <-- navigate to AddListing page
            >
              <PlusCircle className="w-7 h-7" />
            </Button>
          </div>

          
          <NavItem 
            icon={<MessageCircle className="w-6 h-6" />} 
            label="Chat" 
            badge={3}
            isActive={location.pathname === '/chat'}
            onClick={handleChatClick}
          />
          <NavItem 
            icon={<User className="w-6 h-6" />} 
            label="Profile" 
            isActive={location.pathname === '/profile'}
            onClick={handleProfileClick}
          />
        </div>
      </div>
    </nav>
  );
}
