import { Layout } from "@/components/layout/Layout";
import { useGetUser, useGetListings } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ListingCard } from "@/components/ListingCard";
import { ShieldCheck, MapPin } from "lucide-react";
import { formatTimeAgo } from "@/lib/utils";

export default function Profile() {
  const { id } = useParams<{ id: string }>();
  const userId = parseInt(id || "0");
  
  const { data: profile } = useGetUser(userId, { query: { enabled: !!userId }});
  const { data: listingsPage } = useGetListings({ userId }, { query: { enabled: !!userId }});

  if (!profile) return null;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <Card className="mb-8 overflow-hidden">
          <div className="h-32 bg-gradient-to-r from-orange-400 to-primary"></div>
          <CardContent className="pt-0 relative px-6 sm:px-8">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 -mt-12 sm:-mt-16 mb-6">
              <Avatar className="h-24 w-24 sm:h-32 sm:w-32 border-4 border-white shadow-md bg-white">
                <AvatarImage src={profile.avatarUrl || undefined} />
                <AvatarFallback className="text-3xl font-bold bg-orange-100 text-primary">
                  {profile.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="text-center sm:text-left flex-1 mb-2">
                <h1 className="text-2xl font-bold text-gray-900">{profile.name}</h1>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 mt-2 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    <span>{profile.district || "Sri Lanka"}</span>
                  </div>
                  <div>Member since {profile.memberSince ? new Date(profile.memberSince).getFullYear() : '2023'}</div>
                </div>
              </div>
              {profile.isVerified && (
                <div className="bg-green-50 text-green-700 px-3 py-1.5 rounded-full flex items-center gap-1.5 text-sm font-medium border border-green-200 mb-2">
                  <ShieldCheck className="h-4 w-4" />
                  Verified Seller
                </div>
              )}
            </div>
            
            {profile.bio && (
              <div className="text-gray-700 max-w-2xl border-t pt-6">
                <h3 className="font-semibold mb-2">About</h3>
                <p>{profile.bio}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <h2 className="text-xl font-bold text-gray-900 mb-6">Ads from {profile.name} ({profile.listingCount})</h2>
        
        {listingsPage?.data.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {listingsPage.data.map(listing => (
              <ListingCard key={listing.id} listing={listing} layout="grid" />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg border">
            <p className="text-gray-500">This user currently has no active ads.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
