import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, Camera, Crown, Gift, Leaf, MapPin, 
  Save, Shield, Sparkles, TrendingUp, DollarSign, 
  Settings, CreditCard, Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { SUBSCRIPTION_TIERS } from '@/lib/subscription';

export default function Profile() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, profile, loading, refreshProfile } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isCheckingSubscription, setIsCheckingSubscription] = useState(false);
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [isManagingSubscription, setIsManagingSubscription] = useState(false);
  
  // Form state
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (profile) {
      setUsername(profile.username || '');
      setFullName(profile.full_name || '');
      setBio(profile.bio || '');
      setLocation(profile.location || '');
      setAvatarUrl(profile.avatar_url || '');
    }
  }, [profile]);

  // Check for subscription success/cancel params
  useEffect(() => {
    const subscriptionStatus = searchParams.get('subscription');
    if (subscriptionStatus === 'success') {
      toast.success('Subscription activated! Welcome to Gold membership.');
      checkSubscription();
      // Clean up URL
      window.history.replaceState({}, '', '/profile');
    } else if (subscriptionStatus === 'canceled') {
      toast.info('Subscription checkout was canceled.');
      window.history.replaceState({}, '', '/profile');
    }
  }, [searchParams]);

  const checkSubscription = async () => {
    setIsCheckingSubscription(true);
    try {
      const { data, error } = await supabase.functions.invoke('check-subscription');
      if (error) throw error;
      console.log('Subscription status:', data);
      await refreshProfile();
    } catch (error) {
      console.error('Error checking subscription:', error);
    } finally {
      setIsCheckingSubscription(false);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/avatar.${fileExt}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      // Add cache buster
      const urlWithCacheBuster = `${publicUrl}?t=${Date.now()}`;
      setAvatarUrl(urlWithCacheBuster);

      // Update profile
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: urlWithCacheBuster })
        .eq('id', user.id);

      if (updateError) throw updateError;

      toast.success('Avatar updated!');
      await refreshProfile();
    } catch (error) {
      console.error('Error uploading avatar:', error);
      toast.error('Failed to upload avatar');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          username: username || null,
          full_name: fullName || null,
          bio: bio || null,
          location: location || null,
        })
        .eq('id', user.id);

      if (error) throw error;

      toast.success('Profile saved!');
      await refreshProfile();
    } catch (error: any) {
      console.error('Error saving profile:', error);
      if (error.code === '23505') {
        toast.error('Username is already taken');
      } else {
        toast.error('Failed to save profile');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpgradeToGold = async () => {
    setIsUpgrading(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { priceId: SUBSCRIPTION_TIERS.gold.price_id },
      });

      if (error) throw error;
      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error('Error creating checkout:', error);
      toast.error('Failed to start checkout. Please try again.');
    } finally {
      setIsUpgrading(false);
    }
  };

  const handleManageSubscription = async () => {
    setIsManagingSubscription(true);
    try {
      const { data, error } = await supabase.functions.invoke('customer-portal');

      if (error) throw error;
      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error('Error opening customer portal:', error);
      toast.error('Failed to open subscription management');
    } finally {
      setIsManagingSubscription(false);
    }
  };

  const getInitials = () => {
    if (fullName) {
      return fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    if (username) {
      return username.slice(0, 2).toUpperCase();
    }
    return 'U';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) return null;

  const isGoldMember = profile.subscription_tier === 'gold' || profile.subscription_tier === 'platinum';

  return (
    <>
      <Helmet>
        <title>Profile - ReCircle</title>
        <meta name="description" content="Manage your ReCircle profile, view your impact stats, and upgrade your membership." />
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="sticky top-0 z-40 glass-strong border-b border-border/50">
          <div className="flex items-center justify-between px-4 py-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-bold">Profile</h1>
            <Button variant="ghost" size="icon">
              <Settings className="w-5 h-5" />
            </Button>
          </div>
        </header>

        <main className="pb-8">
          {/* Avatar & Header Section */}
          <div className="relative">
            <div className="h-32 gradient-mocha" />
            <div className="px-4 -mt-16">
              <div className="flex items-end gap-4">
                <div className="relative">
                  <Avatar className="w-28 h-28 border-4 border-background shadow-lg">
                    <AvatarImage src={avatarUrl || undefined} alt={username || 'User'} />
                    <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                      {getInitials()}
                    </AvatarFallback>
                  </Avatar>
                  <button
                    onClick={handleAvatarClick}
                    disabled={isUploadingAvatar}
                    className="absolute bottom-1 right-1 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    {isUploadingAvatar ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Camera className="w-4 h-4" />
                    )}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </div>

                <div className="flex-1 pb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-bold">{fullName || username || 'User'}</h2>
                    {profile.verification_status === 'verified' && (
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
                  <p className="text-sm text-muted-foreground">@{username || 'username'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="px-4 py-6">
            <div className="grid grid-cols-4 gap-3">
              <Card variant="glass" className="p-3 text-center">
                <Sparkles className="w-5 h-5 text-karma mx-auto mb-1" />
                <p className="text-lg font-bold">{profile.karma_points}</p>
                <p className="text-xs text-muted-foreground">Karma</p>
              </Card>
              <Card variant="glass" className="p-3 text-center">
                <Gift className="w-5 h-5 text-gift mx-auto mb-1" />
                <p className="text-lg font-bold">{profile.items_gifted}</p>
                <p className="text-xs text-muted-foreground">Gifted</p>
              </Card>
              <Card variant="glass" className="p-3 text-center">
                <Leaf className="w-5 h-5 text-primary mx-auto mb-1" />
                <p className="text-lg font-bold">{profile.co2_saved}kg</p>
                <p className="text-xs text-muted-foreground">CO₂</p>
              </Card>
              <Card variant="glass" className="p-3 text-center">
                <DollarSign className="w-5 h-5 text-foreground mx-auto mb-1" />
                <p className="text-lg font-bold">${profile.money_saved}</p>
                <p className="text-xs text-muted-foreground">Saved</p>
              </Card>
            </div>
          </div>

          <Separator className="mx-4" />

          {/* Subscription Section */}
          <div className="px-4 py-6">
            <h3 className="text-lg font-bold mb-4">Membership</h3>
            
            {isGoldMember ? (
              <Card className="gradient-karma p-5">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-card/20 backdrop-blur flex items-center justify-center">
                    <Crown className="w-6 h-6 text-karma-foreground" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-karma-foreground">Gold Member</h4>
                    <p className="text-sm text-karma-foreground/80">
                      {profile.subscription_expires_at 
                        ? `Renews ${new Date(profile.subscription_expires_at).toLocaleDateString()}`
                        : 'Active subscription'
                      }
                    </p>
                  </div>
                </div>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-karma-foreground/90">
                    <Sparkles className="w-4 h-4" />
                    <span>2x Karma boost active</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-karma-foreground/90">
                    <TrendingUp className="w-4 h-4" />
                    <span>10-min early Flash Gift access</span>
                  </div>
                </div>

                <Button 
                  variant="glass" 
                  className="w-full gap-2 bg-card/20 hover:bg-card/30 text-karma-foreground border-karma-foreground/20"
                  onClick={handleManageSubscription}
                  disabled={isManagingSubscription}
                >
                  {isManagingSubscription ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CreditCard className="w-4 h-4" />
                  )}
                  Manage Subscription
                </Button>
              </Card>
            ) : (
              <Card className="relative overflow-hidden p-5 gradient-karma">
                <div className="absolute top-0 right-0 w-32 h-32 bg-card/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                
                <div className="relative z-10">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-card/20 backdrop-blur flex items-center justify-center">
                      <Crown className="w-6 h-6 text-karma-foreground" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-karma-foreground">Upgrade to Gold</h4>
                      <p className="text-sm text-karma-foreground/80">Get exclusive benefits</p>
                    </div>
                  </div>

                  <ul className="space-y-2 mb-4">
                    {SUBSCRIPTION_TIERS.gold.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-karma-foreground/90">
                        <Sparkles className="w-3 h-3" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <div className="flex items-center justify-between">
                    <div className="text-karma-foreground">
                      <span className="text-2xl font-bold">${SUBSCRIPTION_TIERS.gold.price}</span>
                      <span className="text-sm opacity-80">/month</span>
                    </div>
                    <Button 
                      variant="glass" 
                      className="gap-2 bg-card/20 hover:bg-card/30 text-karma-foreground border-karma-foreground/20"
                      onClick={handleUpgradeToGold}
                      disabled={isUpgrading}
                    >
                      {isUpgrading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Crown className="w-4 h-4" />
                      )}
                      Upgrade Now
                    </Button>
                  </div>
                </div>
              </Card>
            )}
          </div>

          <Separator className="mx-4" />

          {/* Edit Profile Form */}
          <div className="px-4 py-6">
            <h3 className="text-lg font-bold mb-4">Edit Profile</h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="ecowarrior"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Jane Doe"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Brooklyn, NY"
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell others about yourself and your sustainable journey..."
                  rows={3}
                />
              </div>

              <Button 
                className="w-full gap-2" 
                onClick={handleSaveProfile}
                disabled={isSaving}
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save Changes
              </Button>
            </div>
          </div>

          {/* Activity History Placeholder */}
          <Separator className="mx-4" />
          
          <div className="px-4 py-6">
            <h3 className="text-lg font-bold mb-4">Activity History</h3>
            <Card variant="glass" className="p-8 text-center">
              <TrendingUp className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Your activity history will appear here</p>
              <p className="text-sm text-muted-foreground/70">Start gifting or selling items to build your history</p>
            </Card>
          </div>
        </main>
      </div>
    </>
  );
}
