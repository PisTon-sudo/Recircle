import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

export function StoriesBar() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  
  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      const now = new Date().toISOString();

      const { data, error } = await supabase
        .from("stories")
        .select(`
          id,
          listing_id,
          created_at,
          profiles (
            id,
            username,
            avatar_url,
            verification_status,
            subscription_tier
          )
        `)
        .gt("expires_at", now)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setStories(data || []);
    } catch (err) {
      console.error("Failed to load stories", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full py-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex gap-4 overflow-x-auto scrollbar-hide px-4">

          {/* ADD ITEM — stays static */}
          <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
          <button
            className="relative w-[72px] h-[72px] rounded-full bg-secondary flex items-center justify-center group hover:scale-105 transition"
            onClick={() => navigate('/add-listing')} // ← navigate when clicked
          >
            <div className="w-[66px] h-[66px] rounded-full bg-card flex items-center justify-center">
              <span className="text-3xl text-primary">+</span>
            </div>
          </button>
          <span className="text-xs text-muted-foreground font-medium">
            Add Item
          </span>
        </div>

          {/* DYNAMIC STORIES */}
          {!loading &&
            stories.map((story) => {
              const user = story.profiles;
              const isGold =
                user.subscription_tier === "gold" ||
                user.subscription_tier === "platinum";

              return (
                <div
                  key={story.id}
                  className="flex flex-col items-center gap-1.5 flex-shrink-0"
                >
                  <button
                    className={cn(
                      "relative w-[72px] h-[72px] rounded-full p-0.5 transition hover:scale-105",
                      isGold
                        ? "bg-gradient-to-tr from-yellow-400 to-orange-500"
                        : "bg-gradient-to-tr from-primary via-karma to-gift"
                    )}
                  >
                    <div className="w-full h-full rounded-full bg-card p-0.5">
                      <img
                        src={user.avatar_url}
                        alt={user.username}
                        className="w-full h-full rounded-full object-cover"
                      />
                    </div>
                  </button>

                  <span className="text-xs font-medium truncate max-w-[72px]">
                    {user.username}
                  </span>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
