import { useState } from 'react';
import { format, isToday, isYesterday } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { DollarSign, Gift, CheckCircle, XCircle } from 'lucide-react';
import { Conversation } from '@/hooks/useChat';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

interface ConversationListProps {
  conversations: Conversation[];
  loading: boolean;
  selectedId: string | null;
  onSelect: (conversation: Conversation) => void;
}

export function ConversationList({ conversations, loading, selectedId, onSelect }: ConversationListProps) {
  const { user } = useAuth();

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) {
      return format(date, 'h:mm a');
    } else if (isYesterday(date)) {
      return 'Yesterday';
    }
    return format(date, 'MMM d');
  };

  const getOtherParty = (conv: Conversation) => {
    if (user?.id === conv.buyer_id) {
      return conv.seller;
    }
    return conv.buyer;
  };

  const getStatusBadge = (status: Conversation['offer_status']) => {
    switch (status) {
      case 'accepted':
        return <Badge variant="cheap" className="gap-1"><CheckCircle className="w-3 h-3" />Deal</Badge>;
      case 'declined':
        return <Badge variant="destructive" className="gap-1"><XCircle className="w-3 h-3" />Declined</Badge>;
      case 'pending':
        return <Badge variant="secondary" className="gap-1"><DollarSign className="w-3 h-3" />Offer</Badge>;
      case 'countered':
        return <Badge variant="karma" className="gap-1"><DollarSign className="w-3 h-3" />Counter</Badge>;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="space-y-2 p-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-3 p-3">
            <Skeleton className="w-12 h-12 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        <Gift className="w-12 h-12 text-muted-foreground mb-3" />
        <p className="text-muted-foreground">No conversations yet</p>
        <p className="text-sm text-muted-foreground/70">Start bargaining on items you like!</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border">
      {conversations.map((conv) => {
        const otherParty = getOtherParty(conv);
        const isSelected = selectedId === conv.id;

        return (
          <button
            key={conv.id}
            onClick={() => onSelect(conv)}
            className={cn(
              "w-full flex gap-3 p-4 text-left transition-colors hover:bg-muted/50",
              isSelected && "bg-muted"
            )}
          >
            {/* Listing Image */}
            <div className="relative flex-shrink-0">
              <Avatar className="w-12 h-12 rounded-lg">
                <AvatarImage src={conv.listing_image_url || undefined} alt={conv.listing_title} className="object-cover" />
                <AvatarFallback className="rounded-lg bg-primary/10">
                  <Gift className="w-5 h-5 text-primary" />
                </AvatarFallback>
              </Avatar>
              {/* Other party avatar overlay */}
              <Avatar className="w-6 h-6 absolute -bottom-1 -right-1 border-2 border-background">
                <AvatarImage src={otherParty?.avatar_url || undefined} />
                <AvatarFallback className="text-xs">
                  {otherParty?.username?.[0]?.toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <p className="font-medium text-sm truncate">{conv.listing_title}</p>
                <span className="text-xs text-muted-foreground flex-shrink-0">
                  {formatTime(conv.last_message_at)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground truncate">
                  @{otherParty?.username || 'user'}
                </p>
                <div className="flex items-center gap-2">
                  {conv.current_offer && (
                    <span className="text-xs font-medium text-karma">
                      ${conv.current_offer}
                    </span>
                  )}
                  {getStatusBadge(conv.offer_status)}
                </div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
