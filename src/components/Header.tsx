import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Bell,
  MapPin,
  Sparkles,
  LogIn,
  LogOut,
  User,
  Crown,
  Shield,
  Settings,
  Sun,
  Moon,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";

export function Header() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const getInitials = () => {
    if (profile?.full_name) {
      return profile.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    if (profile?.username) {
      return profile.username.slice(0, 2).toUpperCase();
    }
    return "U";
  };

  const getVerificationIcon = () => {
    if (profile?.verification_status === "verified") {
      return <Shield className="w-3 h-3 text-primary" />;
    }
    return null;
  };

  const getSubscriptionBadge = () => {
    if (profile?.subscription_tier === "gold") {
      return <Crown className="w-3 h-3 text-karma" />;
    }
    if (profile?.subscription_tier === "platinum") {
      return <Crown className="w-3 h-3 text-primary" />;
    }
    return null;
  };

  return (
    <header className="sticky top-0 z-40 glass-strong border-b border-border/50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between py-3">
          {/* Left: Logo & Location */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl gradient-mocha flex items-center justify-center shadow-glow">
                <Sparkles className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gradient-mocha">
                  ReCircle
                </h1>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="w-3 h-3" />
                  <span>{profile?.location || "Set location"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <Button
              variant="glass"
              size="icon"
              onClick={() =>
                setTheme(theme === "dark" ? "light" : "dark")
              }
            >
              {theme === "dark" ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </Button>

            {user ? (
              <>
                {/* Karma */}
                <Badge variant="karma" className="gap-1.5 px-3 py-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span className="font-bold">
                    {(profile?.karma_points || 0).toLocaleString()}
                  </span>
                </Badge>

                {/* Notifications */}
                <Button variant="glass" size="icon" className="relative">
                  <Bell className="w-5 h-5" />
                  <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gift text-gift-foreground text-[10px] font-bold flex items-center justify-center animate-bounce-soft">
                    2
                  </div>
                </Button>

                {/* Profile Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="relative h-10 w-10 rounded-full"
                    >
                      <Avatar className="h-10 w-10 border-2 border-primary/20">
                        <AvatarImage
                          src={profile?.avatar_url || undefined}
                          alt={profile?.username || "User"}
                        />
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                          {getInitials()}
                        </AvatarFallback>
                      </Avatar>

                      {(getVerificationIcon() ||
                        getSubscriptionBadge()) && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-background border border-border flex items-center justify-center">
                          {getVerificationIcon() ||
                            getSubscriptionBadge()}
                        </div>
                      )}
                    </Button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent
                    className="w-56"
                    align="end"
                    forceMount
                  >
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium">
                            {profile?.full_name ||
                              profile?.username ||
                              "User"}
                          </p>
                          {getVerificationIcon()}
                          {getSubscriptionBadge()}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          @{profile?.username || "user"}
                        </p>
                      </div>
                    </DropdownMenuLabel>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem className="gap-2">
                      <User className="w-4 h-4" />
                      Profile
                    </DropdownMenuItem>

                    <DropdownMenuItem className="gap-2">
                      <Sparkles className="w-4 h-4" />
                      {profile?.karma_points || 0} Karma Points
                    </DropdownMenuItem>

                    {profile?.subscription_tier === "free" && (
                      <DropdownMenuItem className="gap-2 text-karma">
                        <Crown className="w-4 h-4" />
                        Upgrade to Gold
                      </DropdownMenuItem>
                    )}

                    {profile?.verification_status !== "verified" && (
                      <DropdownMenuItem className="gap-2 text-primary">
                        <Shield className="w-4 h-4" />
                        Get Verified
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuSeparator />

                    <DropdownMenuItem className="gap-2">
                      <Settings className="w-4 h-4" />
                      Settings
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onClick={handleSignOut}
                      className="gap-2 text-destructive"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button asChild variant="default" className="gap-2">
                <Link to="/auth">
                  <LogIn className="w-4 h-4" />
                  Sign In
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
