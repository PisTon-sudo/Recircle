import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, MessageCircle, Shield, Crown, Loader2, MapPin, Gift, Leaf, DollarSign } from 'lucide-react';

export default function OtherUserProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select(`*, listings(*)`)
          .eq('id', userId)
          .single();

        if (error) throw error;
        setUser(profile);
      } catch (error) {
        console.error('Failed to fetch user:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [userId]);

  const handleChat = () => {
    navigate(`/chat/${user.id}`);
  };

  const handleListingClick = (listingId) => {
    navigate(`/listing/${listingId}`);
  };

  const getInitials = () => {
    if (user.full_name) return user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    if (user.username) return user.username.slice(0, 2).toUpperCase();
    return 'U';
  };

  const isGoldMember = user?.subscription_tier === 'gold' || user?.subscription_tier === 'platinum';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <p className="text-center mt-20 text-muted-foreground">User not found.</p>;
  }

  return (
    <>
      <Helmet>
        <title>{user.full_name || user.username} - Profile</title>
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="sticky top-0 z-40 glass-strong border-b border-border/50">
          <div className="flex items-center justify-between px-4 py-3">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-bold">Profile</h1>
            <div className="w-6" /> {/* empty for symmetry */}
          </div>
        </header>

        <main className="pb-8">
          {/* Avatar & Header */}
          <div className="relative">
            <div className="h-32 gradient-mocha" />
            <div className="px-4 -mt-16">
              <div className="flex items-end gap-4">
                <Avatar className="w-28 h-28 border-4 border-background shadow-lg">
                  <AvatarImage src={user.avatar_url || undefined} alt={user.username || 'User'} />
                  <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                    {getInitials()}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 pb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-bold">{user.full_name || user.username}</h2>
                    {user.verification_status === 'verified' && (
                      <Badge variant="verified" className="gap-1">
                        <Shield className="w-3 h-3" />
                        Verified
                      </Badge>
                    )}
                    {isGoldMember && (
                      <Badge variant="gold" className="gap-1">
                        <Crown className="w-3 h-3" />
                        Gold
                      </Badge>
                    )}
                  </div>
                  {user.location && (
                    <p className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="w-3 h-3" /> {user.location}
                    </p>
                  )}
                  <p className="text-sm text-muted-foreground">@{user.username}</p>
                </div>

                <Button className="ml-auto gap-2" onClick={handleChat}>
                  <MessageCircle className="w-4 h-4" /> Chat
                </Button>
              </div>
            </div>
          </div>

          {/* User Stats */}
          <div className="px-4 py-6 grid grid-cols-4 gap-3">
            <Card variant="glass" className="p-3 text-center">
              <Gift className="w-5 h-5 text-gift mx-auto mb-1" />
              <p className="text-lg font-bold">{user.items_gifted || 0}</p>
              <p className="text-xs text-muted-foreground">Gifted</p>
            </Card>
            <Card variant="glass" className="p-3 text-center">
              <Leaf className="w-5 h-5 text-primary mx-auto mb-1" />
              <p className="text-lg font-bold">{user.co2_saved || 0}kg</p>
              <p className="text-xs text-muted-foreground">CO₂</p>
            </Card>
            <Card variant="glass" className="p-3 text-center">
              <DollarSign className="w-5 h-5 text-foreground mx-auto mb-1" />
              <p className="text-lg font-bold">${user.money_saved || 0}</p>
              <p className="text-xs text-muted-foreground">Saved</p>
            </Card>
          </div>

          <Separator className="my-6 mx-4" />

          {/* Listings */}
          <div className="px-4">
            <h3 className="text-lg font-bold mb-4">Listings by {user.full_name || user.username}</h3>
            {user.listings?.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {user.listings.map((listing) => (
                  <Card
                    key={listing.id}
                    className="cursor-pointer hover:shadow-lg transition"
                    onClick={() => handleListingClick(listing.id)}
                  >
                    <CardHeader className="p-0">
                      <img
                        src={listing.image}
                        alt={listing.title}
                        className="w-full h-40 object-cover rounded-t"
                      />
                    </CardHeader>
                    <CardContent className="p-3">
                      <CardTitle className="text-sm font-bold">{listing.title}</CardTitle>
                      <CardDescription className="text-xs text-muted-foreground">${listing.price}</CardDescription>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground">This user has no listings yet.</p>
            )}
          </div>
        </main>
      </div>
    </>
  );
}
