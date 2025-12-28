import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, Crown, Shield, ArrowRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export function SubscriptionBanner() {
  const { profile, user } = useAuth();

  // Don't show if user is already gold/platinum or not logged in
  if (!user || profile?.subscription_tier !== 'free') {
    return null;
  }

  return (
    <div className="px-4 py-4">
      <Card className="relative overflow-hidden p-5 gradient-karma">
        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-card/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-card/10 rounded-full translate-y-1/2 -translate-x-1/2" />
        
        <div className="relative z-10">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-card/20 backdrop-blur flex items-center justify-center">
              <Crown className="w-6 h-6 text-karma-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-karma-foreground">Become a Gold Member</h3>
              <p className="text-sm text-karma-foreground/80">Get 10-min early access to Flash Gifts</p>
            </div>
          </div>

          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-2 text-sm text-karma-foreground/90">
              <Shield className="w-4 h-4" />
              <span>Priority Support</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-karma-foreground/90">
              <Sparkles className="w-4 h-4" />
              <span>2x Karma Boost</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-karma-foreground">
              <span className="text-2xl font-bold">$4.99</span>
              <span className="text-sm opacity-80">/month</span>
            </div>
            <Button variant="glass" className="gap-2 bg-card/20 hover:bg-card/30 text-karma-foreground border-karma-foreground/20">
              Upgrade Now
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
