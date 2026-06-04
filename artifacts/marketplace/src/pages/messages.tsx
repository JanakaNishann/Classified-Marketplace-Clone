import { Layout } from "@/components/layout/Layout";
import { useGetMe, useGetConversations, useGetMessages, useSendMessage } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatTimeAgo, formatCurrency } from "@/lib/utils";
import { useState, useRef, useEffect } from "react";
import { Send, ArrowLeft, MessageCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetMessagesQueryKey } from "@workspace/api-client-react";

export default function Messages() {
  const { data: user, isLoading: isUserLoading } = useGetMe();
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const activeConversationId = searchParams.get("c") ? parseInt(searchParams.get("c")!) : null;

  const { data: conversations } = useGetConversations({ query: { enabled: !!user } });
  const { data: messages } = useGetMessages(activeConversationId || 0, { query: { enabled: !!activeConversationId } });
  
  const sendMessage = useSendMessage();
  const [newMessage, setNewMessage] = useState("");
  const queryClient = useQueryClient();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!isUserLoading && !user) setLocation("/login");
  }, [isUserLoading, user, setLocation]);

  if (isUserLoading || !user) return null;

  const activeConv = conversations?.find(c => c.id === activeConversationId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversationId) return;

    sendMessage.mutate({
      data: { content: newMessage, listingId: activeConv?.listingId || 0 }
    }, {
      onSuccess: () => {
        setNewMessage("");
        queryClient.invalidateQueries({ queryKey: getGetMessagesQueryKey(activeConversationId) });
      }
    });
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-6 max-w-6xl h-[calc(100vh-140px)]">
        <div className="bg-white border rounded-lg shadow-sm flex h-full overflow-hidden">
          
          {/* Sidebar - Conversations List */}
          <div className={`w-full md:w-80 border-r flex flex-col ${activeConversationId ? 'hidden md:flex' : 'flex'}`}>
            <div className="p-4 border-b bg-gray-50 font-bold text-gray-900">
              Messages
            </div>
            <div className="flex-1 overflow-y-auto divide-y">
              {conversations?.map(conv => (
                <div 
                  key={conv.id} 
                  onClick={() => setLocation(`/messages?c=${conv.id}`)}
                  className={`p-4 flex gap-3 cursor-pointer transition-colors ${activeConversationId === conv.id ? 'bg-orange-50 border-l-4 border-l-primary' : 'hover:bg-gray-50 border-l-4 border-l-transparent'}`}
                >
                  <Avatar className="h-10 w-10 shrink-0">
                    <AvatarImage src={conv.otherUserAvatarUrl || undefined} />
                    <AvatarFallback>{conv.otherUserName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-0.5">
                      <h4 className="font-semibold text-sm text-gray-900 truncate pr-2">{conv.otherUserName}</h4>
                      <span className="text-[10px] text-gray-500 whitespace-nowrap">{formatTimeAgo(conv.createdAt)}</span>
                    </div>
                    <div className="text-xs font-medium text-gray-700 truncate">{conv.listingTitle}</div>
                    <div className="text-xs text-gray-500 truncate mt-0.5">{conv.lastMessage || 'No messages'}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Chat Area */}
          <div className={`flex-1 flex flex-col bg-gray-50/50 ${!activeConversationId ? 'hidden md:flex items-center justify-center' : 'flex'}`}>
            {!activeConversationId ? (
              <div className="text-center text-gray-500">
                <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <p>Select a conversation to start messaging</p>
              </div>
            ) : (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b bg-white flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button className="md:hidden mr-2" onClick={() => setLocation('/messages')}>
                      <ArrowLeft className="h-5 w-5 text-gray-500" />
                    </button>
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={activeConv?.otherUserAvatarUrl || undefined} />
                      <AvatarFallback>{activeConv?.otherUserName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-bold text-gray-900 text-sm">{activeConv?.otherUserName}</div>
                      <div className="text-xs text-gray-500 line-clamp-1">{activeConv?.listingTitle} • {formatCurrency(activeConv?.listingPrice)}</div>
                    </div>
                  </div>
                </div>

                {/* Messages List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages?.map(msg => {
                    const isMe = msg.senderId === user.id;
                    return (
                      <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[75%] rounded-lg px-4 py-2 ${isMe ? 'bg-primary text-white rounded-br-none' : 'bg-white border rounded-bl-none shadow-sm'}`}>
                          <div className="text-sm">{msg.content}</div>
                          <div className={`text-[10px] mt-1 text-right ${isMe ? 'text-orange-100' : 'text-gray-400'}`}>
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <div className="p-4 bg-white border-t">
                  <form onSubmit={handleSend} className="flex gap-2">
                    <Input 
                      placeholder="Type your message..." 
                      className="flex-1"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                    />
                    <Button type="submit" disabled={!newMessage.trim() || sendMessage.isPending} className="bg-primary text-white">
                      <Send className="h-4 w-4" />
                    </Button>
                  </form>
                </div>
              </>
            )}
          </div>

        </div>
      </div>
    </Layout>
  );
}
