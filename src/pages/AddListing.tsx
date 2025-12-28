import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { 
  ArrowLeft, Camera, MapPin, Gift, Sparkles, Loader2, 
  Smartphone, Sofa, Watch, Shirt, Laptop, ChevronRight, 
  CheckCircle2, X, Truck, Handshake, Hash
} from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { id: 'electronics', label: 'Electronics', icon: Laptop, color: 'bg-blue-500/10 text-blue-500' },
  { id: 'fashion', label: 'Fashion', icon: Shirt, color: 'bg-pink-500/10 text-pink-500' },
  { id: 'home', label: 'Home', icon: Sofa, color: 'bg-orange-500/10 text-orange-500' },
  { id: 'luxury', label: 'Luxury', icon: Watch, color: 'bg-amber-500/10 text-amber-500' },
];

const CONDITIONS = [
  { id: 'new', label: 'Brand New', desc: 'Unopened, original packaging' },
  { id: 'like-new', label: 'Like New', desc: 'Used once or twice, no wear' },
  { id: 'good', label: 'Good Condition', desc: 'Minor signs of wear' },
];

export default function AdvancedAddListing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form State
  const [category, setCategory] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [condition, setCondition] = useState("new");
  const [isGift, setIsGift] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<"pickup" | "delivery">("pickup");
  
  // Media State
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async () => {
    if (!user) return toast.error("Please login first");
    if (!imageFile || !title || !location) return toast.error("Please fill in all required fields");

    setLoading(true);
    try {
      // 1. Upload Image to Storage
      const fileExt = imageFile.name.split('.').pop();
      const filePath = `${user.id}/${Math.random()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('listings') // Make sure this bucket exists in Supabase
        .upload(filePath, imageFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage.from('listings').getPublicUrl(filePath);

      // 2. Create Listing
      const { data: listing, error: listingError } = await supabase
        .from('listings')
        .insert({
          seller_id: user.id,
          title,
          description,
          price: isGift ? 0 : parseFloat(price),
          image_url: publicUrl,
          location,
          category,
          condition,
          is_gift: isGift,
          delivery_method: deliveryMethod,
          status: 'active'
        })
        .select()
        .single();

      if (listingError) throw listingError;

      // 3. Create Story automatically
      await supabase.from('stories').insert({
        user_id: user.id,
        image_url: publicUrl,
        listing_id: listing.id,
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      });

      toast.success("Listing published and story added!");
      navigate('/');
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => setStep((s) => s + 1);
  const prevStep = () => setStep((s) => s - 1);

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-zinc-950 pb-20 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/40 px-4 py-4">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => step === 1 ? navigate(-1) : prevStep()}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Step {step} of 3</span>
            <h1 className="text-sm font-black uppercase tracking-tight">
              {step === 1 && "Select Category"}
              {step === 2 && "Media & Details"}
              {step === 3 && "Finalize Post"}
            </h1>
          </div>
          <div className="w-10" />
        </div>
      </header>

      <main className="max-w-xl mx-auto px-6 py-10 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-black tracking-tighter">New Listing</h2>
              <p className="text-sm text-muted-foreground">What kind of item are you sharing?</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => { setCategory(cat.id); nextStep(); }}
                  className={cn(
                    "relative p-8 rounded-[2.5rem] border-2 transition-all flex flex-col items-center gap-4 group",
                    category === cat.id ? "border-primary bg-primary/5 shadow-xl scale-[1.02]" : "border-border glass hover:border-primary/30"
                  )}
                >
                  <div className={cn("p-5 rounded-3xl transition-transform duration-500 group-hover:rotate-12", cat.color)}>
                    <cat.icon className="w-8 h-8" />
                  </div>
                  <span className="text-sm font-black tracking-tight">{cat.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-8">
            <section className="space-y-4">
              <Label className="text-lg font-black tracking-tight flex items-center gap-2">
                <Camera className="w-5 h-5" /> Media
              </Label>
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {!previewUrl ? (
                  <label className="min-w-[180px] aspect-[4/5] rounded-[2.5rem] border-2 border-dashed border-primary/20 bg-primary/5 flex flex-col items-center justify-center cursor-pointer hover:bg-primary/10 transition-all">
                    <Camera className="w-10 h-10 text-primary mb-2" />
                    <span className="text-xs font-bold text-primary">Upload Photo</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} ref={fileInputRef} />
                  </label>
                ) : (
                  <div className="relative min-w-[180px] aspect-[4/5]">
                    <img src={previewUrl} className="w-full h-full object-cover rounded-[2.5rem] shadow-xl" />
                    <button 
                      onClick={() => {setPreviewUrl(null); setImageFile(null);}}
                      className="absolute -top-2 -right-2 bg-destructive text-white p-2 rounded-full shadow-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </section>

            <Card className="glass p-8 space-y-6 rounded-[2.5rem] border-border/40 shadow-2xl">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground ml-1">Title</Label>
                <Input 
                  className="text-xl font-bold h-14 bg-transparent border-0 border-b-2 rounded-none px-0 focus-visible:ring-0 focus-visible:border-primary" 
                  placeholder="e.g. MacBook Pro M2" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground ml-1">Description</Label>
                <Textarea 
                  className="bg-muted/30 border-none rounded-3xl min-h-[120px] p-4" 
                  placeholder="Condition, specs, reason for selling..." 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </Card>

            <Button className="w-full h-16 rounded-full text-lg font-black shadow-xl" onClick={nextStep}>
              Next: Logistics <ChevronRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="space-y-8">
            {/* Condition Section */}
            <section className="space-y-4">
              <Label className="text-lg font-black tracking-tight">Item Condition</Label>
              <div className="grid gap-3">
                {CONDITIONS.map((cond) => (
                  <button
                    key={cond.id}
                    onClick={() => setCondition(cond.id)}
                    className={cn(
                      "p-5 rounded-[1.5rem] border-2 text-left transition-all flex items-center justify-between",
                      condition === cond.id ? "border-primary bg-primary/5 shadow-md" : "border-border glass"
                    )}
                  >
                    <div>
                      <div className="font-black text-sm">{cond.label}</div>
                      <div className="text-[10px] text-muted-foreground font-bold tracking-tighter uppercase">{cond.desc}</div>
                    </div>
                    {condition === cond.id && <CheckCircle2 className="w-5 h-5 text-primary" />}
                  </button>
                ))}
              </div>
            </section>

            {/* Price & Location */}
            <div className="grid gap-6">
              <Card className={cn("p-8 rounded-[2.5rem] border-2 transition-all", isGift ? "border-gift bg-gift/5" : "glass border-border/40 shadow-xl")}>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex gap-4">
                    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", isGift ? "bg-gift text-white" : "bg-primary/10 text-primary")}>
                      {isGift ? <Gift className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
                    </div>
                    <div>
                      <h3 className="font-black">{isGift ? "Free Gift" : "Set Price"}</h3>
                      <p className="text-[10px] uppercase font-bold text-muted-foreground">Boosts your Karma ranking</p>
                    </div>
                  </div>
                  <Switch checked={isGift} onCheckedChange={setIsGift} />
                </div>
                {!isGift && (
                  <div className="relative">
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-3xl opacity-20">$</span>
                    <Input 
                      type="number" 
                      className="pl-12 text-4xl h-20 font-black bg-muted/20 border-none rounded-3xl text-center" 
                      placeholder="0.00"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                    />
                  </div>
                )}
              </Card>

              <div className="grid grid-cols-2 gap-4">
                 <button 
                  onClick={() => setDeliveryMethod("pickup")}
                  className={cn("p-6 rounded-3xl border-2 flex flex-col items-center gap-2", deliveryMethod === "pickup" ? "border-primary bg-primary/5" : "glass")}
                >
                  <Handshake className="w-6 h-6" />
                  <span className="text-xs font-black">Pickup</span>
                </button>
                <button 
                  onClick={() => setDeliveryMethod("delivery")}
                  className={cn("p-6 rounded-3xl border-2 flex flex-col items-center gap-2", deliveryMethod === "delivery" ? "border-primary bg-primary/5" : "glass")}
                >
                  <Truck className="w-6 h-6" />
                  <span className="text-xs font-black">Delivery</span>
                </button>
              </div>

              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary" />
                <Input 
                  className="pl-12 h-14 bg-glass rounded-3xl font-bold" 
                  placeholder="Your Location (City, State)" 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>

            <Button 
              disabled={loading}
              onClick={handleSubmit}
              className={cn("w-full h-16 rounded-full text-xl font-black shadow-2xl transition-all", isGift ? "bg-gift" : "bg-primary")}
            >
              {loading ? <Loader2 className="animate-spin" /> : "Publish Listing & Story"}
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
