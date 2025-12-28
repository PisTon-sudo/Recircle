import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { AuthProvider } from "@/contexts/AuthContext";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";

import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile";
import OtherUserProfile from "./pages/OtherUserProfile";
import Chat from "./pages/Chat";
import AddListing from "./pages/AddListing";
// import ListingDetail from "./pages/ListingDetail";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        {/* TooltipProvider should wrap components using Radix tooltips */}
        <TooltipProvider>
          {/* AuthProvider wraps all authenticated routes */}
          <AuthProvider>
            {/* Global toasters */}
            <Toaster />
            <Sonner />
            
            {/* Main Router */}
            <BrowserRouter>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Index />} />
                <Route path="/auth" element={<Auth />} />

                {/* User Profiles */}
                <Route path="/profile" element={<Profile />} />
                <Route path="/profile/:userId" element={<OtherUserProfile />} />

                {/* Add Listing */}
                <Route path="/add-listing" element={<AddListing />} />

                {/* Chat */}
                <Route path="/chat" element={<Chat />} />

                {/* Listing Details (future) */}
                {/* <Route path="/listing/:id" element={<ListingDetail />} /> */}

                {/* Catch All */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
};

export default App;
