import { Card, CardContent } from "@/components/ui/card";
import { Leaf, DollarSign, Gift, TrendingUp } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export function ImpactStats() {
  const { profile, user } = useAuth();

  // Use profile data if available, otherwise show placeholder
  const stats = [
    {
      icon: <Leaf className="w-5 h-5" />,
      label: "CO₂ Saved",
      value: profile ? `${profile.co2_saved} kg` : "0 kg",
      subtext: "Lifetime",
      color: "text-gift"
    },
    {
      icon: <DollarSign className="w-5 h-5" />,
      label: "Money Saved",
      value: profile ? `$${profile.money_saved.toLocaleString()}` : "$0",
      subtext: "Lifetime",
      color: "text-karma"
    },
    {
      icon: <Gift className="w-5 h-5" />,
      label: "Items Gifted",
      value: profile?.items_gifted?.toString() || "0",
      subtext: "Total",
      color: "text-primary"
    },
    {
      icon: <TrendingUp className="w-5 h-5" />,
      label: "Items Received",
      value: profile?.items_received?.toString() || "0",
      subtext: "Total",
      color: "text-foreground"
    },
  ];

  if (!user) {
    return null;
  }

  return (
    <div className="px-4 py-6">
      <h2 className="text-lg font-bold text-foreground mb-4">Your Impact</h2>
      
      <div className="grid grid-cols-2 gap-3">
        {stats.map((stat, index) => (
          <Card key={index} variant="glass" className="p-4">
            <div className={`${stat.color} mb-2`}>
              {stat.icon}
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="text-xs text-muted-foreground/70 mt-1">{stat.subtext}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
