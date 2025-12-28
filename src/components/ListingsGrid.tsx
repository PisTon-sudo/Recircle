import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heart, MapPin, Gift, Sparkles, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ListingItem {
  id: string;
  title: string;
  price: number;
  image_url: string; // Changed to match Supabase column
  location: string;
  is_gift: boolean; // Changed to match Supabase column
  likes: number;
  seller: {
    id: string;
    name: string;
    avatar_url: string;
    is_verified: boolean;
  };
}

function ListingCard({ item, index }: { item: ListingItem; index: number }) {
  const navigate = useNavigate();

  return (
    <Card
      onClick={() => navigate(`/listing/${item.id}`)}
      className={cn(
        "group overflow-hidden cursor-pointer transition-all duration-500 hover:shadow-2xl hover:-translate-y-1 border-none glass",
        item.is_gift ? "ring-1 ring-gift/20 bg-gift/5" : "bg-card/50"
      )}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="relative aspect-square overflow-hidden">
        <img
          src={item.image_url}
          alt={item.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        
        {/* Advanced Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {item.is_gift ? (
            <Badge className="bg-gift text-white border-none px-2 py-1 gap-1">
              <Gift className="w-3 h-3" /> FREE
            </Badge>
          ) : (
            <Badge variant="secondary" className="glass backdrop-blur-md">
              ${item.price}
            </Badge>
          )}
        </div>

        {/* Floating Seller Tag */}
        <div 
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/profile/${item.seller.id}`);
          }}
          className="absolute bottom-3 left-3 flex items-center gap-2 glass p-1.5 pr-3 rounded-full hover:scale-105 transition-transform"
        >
          <img src={item.seller.avatar_url} className="w-6 h-6 rounded-full object-cover" />
          <span className="text-[10px] font-bold text-white truncate max-w-[80px]">
            {item.seller.name}
          </span>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-bold text-sm truncate leading-tight">{item.title}</h3>
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground mt-1">
            <MapPin className="w-3 h-3 text-primary" />
            {item.location}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <div className="flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-muted-foreground hover:text-destructive transition-colors cursor-pointer" />
            <span className="text-[10px] font-bold">{item.likes || 0}</span>
          </div>
          <Button 
            size="sm" 
            className={cn("h-8 rounded-full px-4 text-[10px] font-black uppercase tracking-wider", 
              item.is_gift ? "bg-gift hover:bg-gift/90" : "bg-primary"
            )}
          >
            {item.is_gift ? "Claim" : "Offer"}
          </Button>
        </div>
      </div>
    </Card>
  );
}

export function ListingsGrid() {
  const [listings, setListings] = useState<ListingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Initial Fetch
    const fetchListings = async () => {
      try {
        const { data, error } = await supabase
          .from('listings')
          .select(`
            id, title, price, image_url, location, is_gift, 
            seller:profiles(id, name, avatar_url, is_verified)
          `)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setListings(data as any || []);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();

    // 2. Realtime Subscription (The "Appear Automatically" Logic)
    const channel = supabase
      .channel('public:listings')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'listings' }, 
        async (payload) => {
          // When a new post is added, fetch its seller profile and add to grid
          const { data: newPost } = await supabase
            .from('listings')
            .select(`*, seller:profiles(*)`)
            .eq('id', payload.new.id)
            .single();
            
          if (newPost) {
            setListings((current) => [newPost as any, ...current]);
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary opacity-20" />
        <p className="text-xs font-black uppercase tracking-widest opacity-20">Loading Local Marketplace...</p>
      </div>
    );
  }

  return (
    <section className="w-full animate-in fade-in duration-1000">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-black tracking-tighter">Fresh Finds</h2>
            <p className="text-sm text-muted-foreground font-medium">New items in your area</p>
          </div>
          <Button variant="link" className="text-primary font-black uppercase text-xs tracking-widest">
            Explore All
          </Button>
        </div>

        {listings.length === 0 ? (
          <div className="text-center py-20 glass rounded-[3rem]">
             <p className="text-muted-foreground font-bold">No listings found near you.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-8">
            {listings.map((item, index) => (
              <ListingCard key={item.id} item={item} index={index} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
