import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Zap, ChevronRight, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";

// Haversine formula to calculate distance in km
const getDistanceFromLatLonInKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const deg2rad = (deg: number) => deg * (Math.PI / 180);
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

interface FlashGift {
  id: string;
  title: string;
  image: string;
  estimatedValue: number;
  timeLeft: string;
  claimsRemaining: number;
  location: { lat: number; lng: number };
}

// Fetch all flash gifts
const fetchFlashGifts = async (): Promise<FlashGift[]> => {
  const { data, error } = await supabase
    .from("flash_gifts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data as FlashGift[];
};

export function FlashGiftsSection() {
  const [visible, setVisible] = useState(true);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const queryClient = useQueryClient();

  const { data: flashGifts = [] } = useQuery<FlashGift[], Error>({
  queryKey: ["flashGifts"],
  queryFn: fetchFlashGifts,
  refetchInterval: 15000,
});


  // Get user location
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
        },
        (err) => console.error("Error getting location:", err)
      );
    }
  }, []);

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel("flash-gifts")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "flash_gifts" },
        (payload) => {
          queryClient.invalidateQueries(["flashGifts"]);

          // Push notification only if near user
          if (userLocation) {
            const gift = payload.new as FlashGift;
            const distance = getDistanceFromLatLonInKm(
              userLocation.lat,
              userLocation.lng,
              gift.location.lat,
              gift.location.lng
            );

            if (distance <= 10 && Notification.permission === "granted") {
              new Notification("Nearby Flash Gift!", {
                body: `${gift.title} is available near you!`,
                icon: gift.image,
              });
            }
          }
        }
      )
      .subscribe();

    if (Notification.permission !== "granted") Notification.requestPermission();

    return () => supabase.removeChannel(channel);
  }, [queryClient, userLocation]);

  if (!visible) return null;

  // Filter gifts within 10 km
  const nearbyGifts = flashGifts.filter((gift) => {
    if (!userLocation) return false;
    return getDistanceFromLatLonInKm(
      userLocation.lat,
      userLocation.lng,
      gift.location.lat,
      gift.location.lng
    ) <= 10;
  });

  if (nearbyGifts.length === 0) return null;

  return (
    <div className="px-4 py-4 relative">
      {/* Close Button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-2 right-2"
        onClick={() => setVisible(false)}
      >
        <X className="w-4 h-4" />
      </Button>

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-gift flex items-center justify-center">
            <Zap className="w-4 h-4 text-gift-foreground" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Flash Gifts Nearby</h2>
            <p className="text-xs text-muted-foreground">
              Only gifts within 10 km from you
            </p>
          </div>
        </div>
        <Badge variant="gift" className="animate-pulse">
          {nearbyGifts.length} Active
        </Badge>
      </div>

      {/* Flash Gift Cards */}
      <div className="overflow-x-auto scrollbar-hide pb-2">
        <div className="flex gap-4 px-4">
          <AnimatePresence>
            {nearbyGifts.map((gift) => (
              <motion.div
                key={gift.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.3 }}
                className="flex-shrink-0 w-[280px]"
              >
                <Card variant="gift" className="p-4 flex gap-4">
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                    <img
                      src={gift.image}
                      alt={gift.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gift/20" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground truncate">
                      {gift.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Est. value:{" "}
                      <span className="text-gift font-bold">${gift.estimatedValue}</span>
                    </p>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          ⏱ {gift.timeLeft}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {gift.claimsRemaining} left
                        </span>
                      </div>
                    </div>
                  </div>

                  <Button variant="gift" size="icon" className="flex-shrink-0 self-center">
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
