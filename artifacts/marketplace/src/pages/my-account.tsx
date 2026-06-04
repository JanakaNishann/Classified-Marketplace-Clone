import { Layout } from "@/components/layout/Layout";
import { useGetMe, useGetMyListingStats, useGetListings, useGetFavorites, useGetConversations, useLogout } from "@workspace/api-client-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ListingCard } from "@/components/ListingCard";
import { Button } from "@/components/ui/button";
import { useLocation, Link } from "wouter";
import { Settings, LogOut, Package, Heart, MessageCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatTimeAgo } from "@/lib/utils";
import { useEffect } from "react";

export default function MyAccount() {
  const { data: user, isLoading: isUserLoading } = useGetMe();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const logout = useLogout();

  const { data: stats } = useGetMyListingStats({ query: { enabled: !!user }});
  const { data: listingsPage } = useGetListings({ userId: user?.id }, { query: { enabled: !!user?.id }});
  const { data: favorites } = useGetFavorites({ query: { enabled: !!user }});
  const { data: conversations } = useGetConversations({ query: { enabled: !!user }});

  useEffect(() => {
    if (!isUserLoading && !user) setLocation("/login");
  }, [isUserLoading, user, setLocation]);

  if (isUserLoading || !user) return null;

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        localStorage.removeItem("auth_token");
        queryClient.clear();
        setLocation("/");
      }
    });
  };

  return (
    <Layout>
      <div className="bg-gray-100 border-b">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-6">
            <Avatar className="h-20 w-20 border-4 border-white shadow-sm">
              <AvatarImage src={user.avatarUrl || undefined} />
              <AvatarFallback className="bg-primary text-white text-2xl font-bold">
                {user.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
              <p className="text-gray-500">{user.email}</p>
              {user.isVerified && (
                <span className="inline-block mt-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded font-medium">
                  Verified Member
                </span>
              )}
            </div>
            <div className="ml-auto">
              <Button variant="outline" onClick={handleLogout} className="text-red-600 border-red-200 hover:bg-red-50">
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Active Ads</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats?.activeListings || 0}</h3>
              </div>
              <div className="h-12 w-12 bg-orange-100 text-primary rounded-full flex items-center justify-center">
                <Package className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Total Views</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats?.totalViews || 0}</h3>
              </div>
              <div className="h-12 w-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                <Package className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Messages</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats?.totalMessages || 0}</h3>
              </div>
              <div className="h-12 w-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                <MessageCircle className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Favorites</p>
                <h3 className="text-2xl font-bold text-gray-900">{favorites?.length || 0}</h3>
              </div>
              <div className="h-12 w-12 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center">
                <Heart className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="my-ads">
          <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent mb-6">
            <TabsTrigger value="my-ads" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none px-6 py-3">
              My Ads
            </TabsTrigger>
            <TabsTrigger value="favorites" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none px-6 py-3">
              Favorites
            </TabsTrigger>
            <TabsTrigger value="messages" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none px-6 py-3">
              Messages
            </TabsTrigger>
            <TabsTrigger value="settings" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none px-6 py-3">
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="my-ads" className="space-y-4 mt-0">
            {listingsPage?.data.length ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {listingsPage.data.map(listing => (
                  <ListingCard key={listing.id} listing={listing} layout="grid" />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-lg border">
                <Package className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold mb-2">You haven't posted any ads yet</h3>
                <Button asChild className="bg-primary text-white"><Link href="/post-ad">Post an ad now</Link></Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="favorites" className="space-y-4 mt-0">
            {favorites?.length ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {favorites.map(listing => (
                  <ListingCard key={listing.id} listing={listing} layout="grid" />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-lg border">
                <Heart className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold mb-2">No favorite ads yet</h3>
                <p className="text-gray-500">Save ads you like to view them later.</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="messages" className="mt-0">
            <Card>
              <div className="divide-y">
                {conversations?.map(conv => (
                  <Link key={conv.id} href={`/messages?c=${conv.id}`}>
                    <div className="p-4 flex gap-4 hover:bg-gray-50 cursor-pointer transition-colors items-center">
                      <div className="w-12 h-12 bg-gray-100 rounded-md overflow-hidden shrink-0">
                        {conv.listingImage && <img src={conv.listingImage} className="w-full h-full object-cover" alt="" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline mb-1">
                          <h4 className="font-semibold text-gray-900 truncate pr-4">{conv.otherUserName}</h4>
                          <span className="text-xs text-gray-500 whitespace-nowrap">{formatTimeAgo(conv.createdAt)}</span>
                        </div>
                        <div className="text-sm font-medium text-gray-800 truncate">{conv.listingTitle}</div>
                        <div className="text-sm text-gray-500 truncate">{conv.lastMessage || 'No messages yet'}</div>
                      </div>
                      {conv.unreadCount > 0 && (
                        <div className="bg-primary text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                          {conv.unreadCount}
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
                {!conversations?.length && (
                  <div className="p-8 text-center text-gray-500">No conversations found.</div>
                )}
              </div>
            </Card>
          </TabsContent>
          
          <TabsContent value="settings" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle>Profile Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-gray-500">Settings form placeholder</div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
