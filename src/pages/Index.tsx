import { Helmet } from "react-helmet-async";
import { Header } from "@/components/Header";
import { StoriesBar } from "@/components/StoriesBar";
import { SearchSection } from "@/components/SearchSection";
import { FlashGiftsSection } from "@/components/FlashGiftsSection";
import { ListingsGrid } from "@/components/ListingsGrid";
import { ImpactStats } from "@/components/ImpactStats";
import { SubscriptionBanner } from "@/components/SubscriptionBanner";
import { BottomNavigation } from "@/components/BottomNavigation";

const Index = () => {
  return (
    <>
      <Helmet>
        <title>ReCircle - Sustainable Social Marketplace | Gift, Buy & Sell Locally</title>
        <meta 
          name="description" 
          content="Join ReCircle, the sustainable social marketplace. Gift items, find local deals, earn Karma points, and make an environmental impact in your community." 
        />
        <meta name="keywords" content="sustainable marketplace, gift economy, local deals, circular economy, eco-friendly shopping" />
      </Helmet>

      <div className="min-h-screen bg-background pb-24">
        <Header />
        
        <main>
          <StoriesBar />
          <SearchSection />
          <FlashGiftsSection />
          <ListingsGrid />
          <SubscriptionBanner />
          <ImpactStats />
        </main>

        <BottomNavigation />
      </div>
    </>
  );
};

export default Index;
