import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  message_type: 'text' | 'offer' | 'counter_offer' | 'accept' | 'decline' | 'system';
  content: string | null;
  offer_amount: number | null;
  created_at: string;
  sender?: {
    username: string | null;
    avatar_url: string | null;
  };
}

export interface Conversation {
  id: string;
  listing_id: string | null;
  buyer_id: string;
  seller_id: string;
  listing_title: string;
  listing_image_url: string | null;
  listing_price: number;
  current_offer: number | null;
  offer_status: 'pending' | 'accepted' | 'declined' | 'countered' | 'expired';
  last_message_at: string;
  created_at: string;
  buyer?: {
    username: string | null;
    avatar_url: string | null;
  };
  seller?: {
    username: string | null;
    avatar_url: string | null;
  };
}

export function useConversations() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchConversations = useCallback(async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('conversations')
      .select(`
        *,
        buyer:profiles!conversations_buyer_id_fkey(username, avatar_url),
        seller:profiles!conversations_seller_id_fkey(username, avatar_url)
      `)
      .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
      .order('last_message_at', { ascending: false });

    if (error) {
      console.error('Error fetching conversations:', error);
    } else {
      setConversations(data as unknown as Conversation[]);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Subscribe to real-time updates
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('conversations-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversations',
        },
        () => {
          fetchConversations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchConversations]);

  return { conversations, loading, refetch: fetchConversations };
}

export function useMessages(conversationId: string | null) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMessages = useCallback(async () => {
    if (!conversationId) return;

    const { data, error } = await supabase
      .from('messages')
      .select(`
        *,
        sender:profiles!messages_sender_id_fkey(username, avatar_url)
      `)
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching messages:', error);
    } else {
      setMessages(data as unknown as Message[]);
    }
    setLoading(false);
  }, [conversationId]);

  useEffect(() => {
    setLoading(true);
    fetchMessages();
  }, [fetchMessages]);

  // Subscribe to real-time updates
  useEffect(() => {
    if (!conversationId) return;

    const channel = supabase
      .channel(`messages-${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        async (payload) => {
          // Fetch the new message with sender info
          const { data } = await supabase
            .from('messages')
            .select(`
              *,
              sender:profiles!messages_sender_id_fkey(username, avatar_url)
            `)
            .eq('id', payload.new.id)
            .single();

          if (data) {
            setMessages((prev) => [...prev, data as unknown as Message]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId]);

  const sendMessage = async (
    content: string,
    messageType: Message['message_type'] = 'text',
    offerAmount?: number
  ) => {
    if (!user || !conversationId) return { error: 'Not authenticated' };

    const { error } = await supabase.from('messages').insert({
      conversation_id: conversationId,
      sender_id: user.id,
      message_type: messageType,
      content,
      offer_amount: offerAmount,
    });

    if (error) {
      console.error('Error sending message:', error);
      return { error: error.message };
    }

    // Update conversation offer status if needed
    if (messageType === 'offer' || messageType === 'counter_offer') {
      await supabase
        .from('conversations')
        .update({
          current_offer: offerAmount,
          offer_status: messageType === 'counter_offer' ? 'countered' : 'pending',
        })
        .eq('id', conversationId);
    } else if (messageType === 'accept') {
      await supabase
        .from('conversations')
        .update({ offer_status: 'accepted' })
        .eq('id', conversationId);
    } else if (messageType === 'decline') {
      await supabase
        .from('conversations')
        .update({ offer_status: 'declined' })
        .eq('id', conversationId);
    }

    return { error: null };
  };

  return { messages, loading, sendMessage, refetch: fetchMessages };
}
