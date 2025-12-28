import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '@/contexts/AuthContext';
import { useConversations, Conversation } from '@/hooks/useChat';
import { ConversationList } from '@/components/chat/ConversationList';
import { ChatView } from '@/components/chat/ChatView';
import { Button } from '@/components/ui/button';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Chat() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { conversations, loading } = useConversations();
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  const handleSelectConversation = (conv: Conversation) => {
    setSelectedConversation(conv);
  };

  const handleBack = () => {
    setSelectedConversation(null);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Messages - ReCircle</title>
        <meta name="description" content="Chat with buyers and sellers, make offers, and negotiate deals on ReCircle." />
      </Helmet>

      <div className="min-h-screen bg-background flex flex-col">
        {/* Mobile: Show either list or chat */}
        <div className="md:hidden flex-1 flex flex-col">
          {!selectedConversation ? (
            <>
              {/* Header */}
              <header className="sticky top-0 z-40 glass-strong border-b border-border/50">
                <div className="flex items-center justify-between px-4 py-3">
                  <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
                    <ArrowLeft className="w-5 h-5" />
                  </Button>
                  <h1 className="text-lg font-bold">Messages</h1>
                  <div className="w-10" /> {/* Spacer */}
                </div>
              </header>

              {/* Conversation List */}
              <div className="flex-1 overflow-y-auto">
                <ConversationList
                  conversations={conversations}
                  loading={loading}
                  selectedId={null}
                  onSelect={handleSelectConversation}
                />
              </div>
            </>
          ) : (
            <ChatView conversation={selectedConversation} onBack={handleBack} />
          )}
        </div>

        {/* Desktop: Side-by-side layout */}
        <div className="hidden md:flex flex-1">
          {/* Left Panel - Conversation List */}
          <div className="w-80 border-r border-border flex flex-col">
            <header className="sticky top-0 z-40 glass-strong border-b border-border/50">
              <div className="flex items-center justify-between px-4 py-3">
                <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <h1 className="text-lg font-bold">Messages</h1>
                <div className="w-10" />
              </div>
            </header>
            <div className="flex-1 overflow-y-auto">
              <ConversationList
                conversations={conversations}
                loading={loading}
                selectedId={selectedConversation?.id || null}
                onSelect={handleSelectConversation}
              />
            </div>
          </div>

          {/* Right Panel - Chat View */}
          <div className="flex-1 flex flex-col">
            {selectedConversation ? (
              <ChatView conversation={selectedConversation} onBack={handleBack} />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                  <MessageCircle className="w-8 h-8 text-muted-foreground" />
                </div>
                <h2 className="text-xl font-semibold mb-2">Select a conversation</h2>
                <p className="text-muted-foreground max-w-sm">
                  Choose a conversation from the list to start chatting and negotiating deals.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
