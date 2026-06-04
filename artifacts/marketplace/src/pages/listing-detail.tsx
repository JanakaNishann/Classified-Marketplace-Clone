import { Layout } from "@/components/layout/Layout";
import { useGetListing } from "@workspace/api-client-react";
import { formatCurrency, formatTimeAgo } from "@/lib/utils";
import { MapPin, Clock, Phone, MessageCircle, Heart, Share2, ShieldCheck, Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState } from "react";
import { useParams } from "wouter";

export default function ListingDetail() {
  const { id } = useParams<{ id: string }>();
  const listingId = parseInt(id || "0");
  const { data: listing, isLoading } = useGetListing(listingId, { query: { enabled: !!listingId }});
  
  const [activeImage, setActiveImage] = useState(0);

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-1/3 mb-4" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="w-full aspect-[4/3] rounded-lg" />
              <Skeleton className="h-24 w-full rounded-lg" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-48 w-full rounded-lg" />
              <Skeleton className="h-48 w-full rounded-lg" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!listing) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-24 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Ad not found</h1>
          <p className="text-gray-600 mb-6">The ad you are looking for may have been removed or expired.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="mb-4 text-sm text-gray-500">
          Home &gt; {listing.categoryName} &gt; {listing.title}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
              <div className="p-4 md:p-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">{listing.title}</h1>
                <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-sm text-gray-500 mb-4 pb-4 border-b">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    <span>Posted on {formatTimeAgo(listing.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    <span>{listing.district}{listing.city ? `, ${listing.city}` : ''}</span>
                  </div>
                </div>

                {/* Gallery */}
                <div className="mb-6">
                  <div className="aspect-[4/3] w-full bg-gray-100 rounded-lg overflow-hidden mb-2 relative flex items-center justify-center">
                    {listing.images && listing.images.length > 0 ? (
                      <img src={listing.images[activeImage]} alt={listing.title} className="max-w-full max-h-full object-contain" />
                    ) : (
                      <span className="text-gray-400">No Image Available</span>
                    )}
                  </div>
                  {listing.images && listing.images.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-2">
                      {listing.images.map((img, i) => (
                        <button 
                          key={i} 
                          onClick={() => setActiveImage(i)}
                          className={`w-20 h-16 shrink-0 rounded-md overflow-hidden border-2 ${activeImage === i ? 'border-primary' : 'border-transparent'}`}
                        >
                          <img src={img} className="w-full h-full object-cover" alt="" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between mb-6">
                  <div className="text-3xl font-bold text-primary">
                    {formatCurrency(listing.price)}
                    {listing.isNegotiable && <span className="text-sm font-normal text-gray-500 ml-2">Negotiable</span>}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="icon" title="Save ad">
                      <Heart className="h-5 w-5" />
                    </Button>
                    <Button variant="outline" size="icon" title="Share ad">
                      <Share2 className="h-5 w-5" />
                    </Button>
                  </div>
                </div>

                {/* Details grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  {listing.condition && (
                    <div className="flex">
                      <span className="w-32 text-gray-500 font-medium">Condition:</span>
                      <span className="font-semibold text-gray-900 capitalize">{listing.condition}</span>
                    </div>
                  )}
                </div>

                <div className="pt-6 border-t">
                  <h3 className="text-lg font-bold text-gray-900 mb-3">Description</h3>
                  <div className="prose max-w-none text-gray-700 whitespace-pre-line">
                    {listing.description}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Seller Card */}
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center gap-4 mb-4">
                  <Avatar className="h-12 w-12 border">
                    <AvatarImage src={listing.userAvatarUrl || undefined} />
                    <AvatarFallback className="bg-orange-100 text-orange-700 font-bold">
                      {listing.userName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-bold text-lg text-gray-900">{listing.userName}</div>
                    <div className="text-xs text-gray-500">Member since {listing.userMemberSince ? new Date(listing.userMemberSince).getFullYear() : '2023'}</div>
                  </div>
                </div>
                
                {listing.userIsVerified && (
                  <div className="flex items-center gap-1.5 text-sm text-green-600 font-medium mb-4 bg-green-50 p-2 rounded">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Verified Seller</span>
                  </div>
                )}

                <div className="space-y-3">
                  <Button className="w-full bg-primary hover:bg-orange-700 text-white font-bold h-12 text-lg">
                    <Phone className="mr-2 h-5 w-5" />
                    Call seller
                  </Button>
                  <Button variant="outline" className="w-full h-12 font-bold border-primary text-primary hover:bg-orange-50">
                    <MessageCircle className="mr-2 h-5 w-5" />
                    Chat
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Safety Tips */}
            <Card className="bg-gray-50 border-gray-200">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 font-bold text-gray-900 mb-2">
                  <ShieldCheck className="h-5 w-5 text-gray-500" />
                  Safety tips
                </div>
                <ul className="text-xs text-gray-600 space-y-1.5 list-disc pl-5">
                  <li>Meet in a safe & public place</li>
                  <li>Don't pay in advance</li>
                  <li>Watch out for unrealistic offers</li>
                </ul>
                <Button variant="link" className="px-0 h-auto text-xs mt-2 text-primary font-medium">
                  See all safety tips
                </Button>
              </CardContent>
            </Card>
            
            <button className="flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-gray-900 w-full py-2">
              <Flag className="h-4 w-4" />
              Report this ad
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
