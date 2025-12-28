import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Filter, Gift } from "lucide-react";
import { cn } from "@/lib/utils";

const categories = [
  { id: "all", label: "All", count: 234 },
  { id: "gifts", label: "Free Gifts", count: 45, isGift: true },
  { id: "electronics", label: "Electronics", count: 67 },
  { id: "fashion", label: "Fashion", count: 89 },
  { id: "home", label: "Home", count: 33 },
];

// Placeholder suggestions for live search
const mockSuggestions = [
  "iPhone 15",
  "Macbook Air",
  "Nike Shoes",
  "Handmade Gift",
  "Vintage Camera",
  "AirPods Pro"
];

export function SearchSection() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Filter suggestions dynamically
  const filteredSuggestions = mockSuggestions.filter(s =>
    s.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full py-4 bg-background/50">
      {/* Centered container with space left & right */}
      <div className="max-w-7xl mx-auto px-4">

        {/* Search Bar */}
        <div className="relative mb-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            placeholder="Search items near you..."
            className="w-full h-12 pl-12 pr-12 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
          />
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-2 top-1/2 -translate-y-1/2"
          >
            <Filter className="w-5 h-5" />
          </Button>

          {/* Suggestions Dropdown */}
          {showSuggestions && searchQuery && (
            <div className="absolute mt-1 w-full bg-card rounded-xl shadow-lg z-50 max-h-60 overflow-y-auto">
              {filteredSuggestions.length > 0 ? (
                filteredSuggestions.map((s, idx) => (
                  <div
                    key={idx}
                    className="px-4 py-2 hover:bg-primary/10 cursor-pointer rounded-lg transition"
                    onMouseDown={() => setSearchQuery(s)}
                  >
                    {s}
                  </div>
                ))
              ) : (
                <div className="px-4 py-2 text-muted-foreground">No results found</div>
              )}
            </div>
          )}
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2 snap-x snap-mandatory">
          {categories.map((cat) => (
            <Button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              variant={
                selectedCategory === cat.id
                  ? cat.isGift
                    ? "gift"
                    : "default"
                  : cat.isGift
                  ? "gift/outline"
                  : "glass"
              }
              size="sm"
              className={cn(
                "flex-shrink-0 gap-2 snap-start transition-transform hover:scale-105",
              )}
            >
              {cat.isGift && <Gift className="w-4 h-4" />}
              {cat.label}
              <Badge
                variant={selectedCategory === cat.id ? "secondary" : "outline"}
                className="ml-1 px-1.5 py-0 text-[10px]"
              >
                {cat.count}
              </Badge>
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
