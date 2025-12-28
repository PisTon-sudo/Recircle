import { useState, useRef, useEffect } from 'react';
import { format } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  ArrowLeft, Send, DollarSign, Gift, CheckCircle, 
  XCircle, MessageCircle, Loader2 
} from 'lucide-react';
import { Message, Conversation, useMessages } from '@/hooks/useChat';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface ChatViewProps {
  conversation: Conversation;
  onBack: () => void;
}

export function ChatView({ conversation, onBack }: ChatViewProps) {
  const { user } = useAuth();
  const { messages, loading, sendMessage } = useMessages(conversation.id);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [messageText, setMessageText] = useState('');
  const [offerAmount, setOfferAmount] = useState('');
  const [showOfferInput, setShowOfferInput] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const isBuyer = user?.id === conversation.buyer_id;
  const otherParty = isBuyer ? conversation.seller : conversation.buyer;
  const canMakeOffer = isBuyer && conversation.offer_status !== 'accepted';
  const canRespond = !isBuyer && conversation.offer_status === 'pending';
  const canCounterOffer = !isBuyer && (conversation.offer_status === 'pending' || conversation.offer_status === 'countered');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!messageText.trim() || isSending) return;

    setIsSending(true);
    const { error } = await sendMessage(messageText.trim(), 'text');
    if (error) {
      toast.error('Failed to send message');
    } else {
      setMessageText('');
    }
    setIsSending(false);
  };

  const handleMakeOffer = async () => {
    const amount = parseFloat(offerAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setIsSending(true);
    const messageType = canCounterOffer ? 'counter_offer' : 'offer';
    const { error } = await sendMessage(
      `${messageType === 'counter_offer' ? 'Counter offer' : 'Offer'}: $${amount}`,
      messageType,
      amount
    );
    if (error) {
      toast.error('Failed to send offer');
    } else {
      setOfferAmount('');
      setShowOfferInput(false);
    }
    setIsSending(false);
  };

  const handleAcceptOffer = async () => {
    setIsSending(true);
    const { error } = await sendMessage(
      `Accepted offer of $${conversation.current_offer}! 🎉`,
      'accept',
      conversation.current_offer || undefined
    );
    if (error) {
      toast.error('Failed to accept offer');
    }
    setIsSending(false);
  };

  const handleDeclineOffer = async () => {
    setIsSending(true);
    const { error } = await sendMessage(
      'Declined the offer',
      'decline'
    );
    if (error) {
      toast.error('Failed to decline offer');
    }
    setIsSending(false);
  };

  const renderMessage = (msg: Message) => {
    const isOwn = msg.sender_id === user?.id;
    const isOfferType = ['offer', 'counter_offer', 'accept', 'decline'].includes(msg.message_type);

    if (isOfferType) {
      return (
        <div
          key={msg.id}
          className={cn(
            "flex mb-4",
            isOwn ? "justify-end" : "justify-start"
          )}
        >
          <Card className={cn(
            "p-4 max-w-[280px]",
            msg.message_type === 'accept' && "bg-gift/10 border-gift/30",
            msg.message_type === 'decline' && "bg-destructive/10 border-destructive/30",
            (msg.message_type === 'offer' || msg.message_type === 'counter_offer') && "bg-karma/10 border-karma/30"
          )}>
            <div className="flex items-center gap-2 mb-2">
              {msg.message_type === 'accept' && <CheckCircle className="w-5 h-5 text-gift" />}
              {msg.message_type === 'decline' && <XCircle className="w-5 h-5 text-destructive" />}
              {(msg.message_type === 'offer' || msg.message_type === 'counter_offer') && (
                <DollarSign className="w-5 h-5 text-karma" />
              )}
              <span className="font-semibold capitalize">
                {msg.message_type.replace('_', ' ')}
              </span>
            </div>
            {msg.offer_amount && (
              <p className="text-2xl font-bold text-foreground mb-1">
                ${msg.offer_amount}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              {format(new Date(msg.created_at), 'h:mm a')}
            </p>
          </Card>
        </div>
      );
    }

    return (
      <div
        key={msg.id}
        className={cn(
          "flex gap-2 mb-4",
          isOwn ? "flex-row-reverse" : "flex-row"
        )}
      >
        {!isOwn && (
          <Avatar className="w-8 h-8 flex-shrink-0">
            <AvatarImage src={msg.sender?.avatar_url || undefined} />
            <AvatarFallback className="text-xs">
              {msg.sender?.username?.[0]?.toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
        )}
        <div className={cn(
          "max-w-[70%] rounded-2xl px-4 py-2",
          isOwn 
            ? "bg-primary text-primary-foreground rounded-br-md" 
            : "bg-muted rounded-bl-md"
        )}>
          <p className="text-sm">{msg.content}</p>
          <p className={cn(
            "text-xs mt-1",
            isOwn ? "text-primary-foreground/70" : "text-muted-foreground"
          )}>
            {format(new Date(msg.created_at), 'h:mm a')}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-border bg-background">
        <Button variant="ghost" size="icon" onClick={onBack} className="md:hidden">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        
        <Avatar className="w-10 h-10 rounded-lg">
          <AvatarImage src={conversation.listing_image_url || undefined} className="object-cover" />
          <AvatarFallback className="rounded-lg">
            <Gift className="w-4 h-4" />
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">{conversation.listing_title}</p>
          <p className="text-xs text-muted-foreground">
            with @{otherParty?.username || 'user'} • ${conversation.listing_price}
          </p>
        </div>

        {conversation.offer_status === 'accepted' && (
          <Badge variant="cheap" className="gap-1">
            <CheckCircle className="w-3 h-3" />
            Deal Made
          </Badge>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className={cn("flex gap-2", i % 2 === 0 && "flex-row-reverse")}>
                <Skeleton className="w-8 h-8 rounded-full" />
                <Skeleton className="h-12 w-48 rounded-2xl" />
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <MessageCircle className="w-12 h-12 text-muted-foreground mb-3" />
            <p className="text-muted-foreground">Start the conversation!</p>
            <p className="text-sm text-muted-foreground/70">
              {isBuyer ? 'Make an offer on this item' : 'Wait for an offer or send a message'}
            </p>
          </div>
        ) : (
          <>
            {messages.map(renderMessage)}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Offer Actions */}
      {conversation.offer_status !== 'accepted' && (
        <div className="p-3 border-t border-border bg-muted/30">
          {showOfferInput ? (
            <div className="flex gap-2">
              <div className="relative flex-1">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="number"
                  placeholder="Enter amount"
                  value={offerAmount}
                  onChange={(e) => setOfferAmount(e.target.value)}
                  className="pl-9"
                  min={0}
                  step={0.01}
                />
              </div>
              <Button onClick={handleMakeOffer} disabled={isSending} className="gap-2">
                {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Send
              </Button>
              <Button variant="ghost" onClick={() => setShowOfferInput(false)}>
                Cancel
              </Button>
            </div>
          ) : (
            <div className="flex gap-2 flex-wrap">
              {canMakeOffer && (
                <Button 
                  variant="karma" 
                  onClick={() => setShowOfferInput(true)}
                  className="gap-2"
                >
                  <DollarSign className="w-4 h-4" />
                  Make Offer
                </Button>
              )}
              {canRespond && conversation.current_offer && (
                <>
                  <Button 
                    variant="gift" 
                    onClick={handleAcceptOffer}
                    disabled={isSending}
                    className="gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Accept ${conversation.current_offer}
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={handleDeclineOffer}
                    disabled={isSending}
                    className="gap-2"
                  >
                    <XCircle className="w-4 h-4" />
                    Decline
                  </Button>
                </>
              )}
              {canCounterOffer && (
                <Button 
                  variant="secondary" 
                  onClick={() => setShowOfferInput(true)}
                  className="gap-2"
                >
                  <DollarSign className="w-4 h-4" />
                  Counter Offer
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Message Input */}
      <div className="p-4 border-t border-border bg-background">
        <div className="flex gap-2">
          <Input
            placeholder="Type a message..."
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
            disabled={isSending}
          />
          <Button 
            size="icon" 
            onClick={handleSendMessage} 
            disabled={!messageText.trim() || isSending}
          >
            {isSending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
