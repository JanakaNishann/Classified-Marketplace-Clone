import { Link } from "wouter";
import { formatCurrency, formatTimeAgo } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock } from "lucide-react";
import type { Listing } from "@workspace/api-client-react/src/generated/api.schemas";

interface ListingCardProps {
  listing: Listing;
  layout?: "grid" | "list";
}

export function ListingCard({ listing, layout = "grid" }: ListingCardProps) {
  const imageUrl = listing.images && listing.images.length > 0 ? listing.images[0] : "https://placehold.co/400x300/e2e8f0/64748b?text=No+Image";

  if (layout === "list") {
    return (
      <Link href={`/listings/${listing.id}`}>
        <Card className="overflow-hidden hover:shadow-md transition-shadow duration-200 border-gray-200 cursor-pointer flex flex-col sm:flex-row h-full sm:h-40">
          <div className="w-full sm:w-48 h-48 sm:h-full flex-shrink-0 relative bg-gray-100">
            <img src={imageUrl} alt={listing.title} className="w-full h-full object-cover" />
            {listing.isPromoted && (
              <Badge className="absolute top-2 left-2 bg-yellow-400 text-black hover:bg-yellow-400 border-0 rounded-sm font-bold text-xs uppercase shadow-sm">
                Top Ad
              </Badge>
            )}
          </div>
          <CardContent className="p-4 flex flex-col justify-between flex-1">
            <div>
              <h3 className="font-semibold text-lg text-gray-900 line-clamp-1 mb-1">{listing.title}</h3>
              <div className="text-sm text-gray-500 mb-2">{listing.categoryName}</div>
            </div>
            
            <div className="mt-auto">
              <div className="font-bold text-primary text-lg mb-2">
                {formatCurrency(listing.price)}
              </div>
              <div className="flex items-center text-xs text-gray-500 gap-4">
                <div className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  <span className="truncate">{listing.district}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{formatTimeAgo(listing.createdAt)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    );
  }

  return (
    <Link href={`/listings/${listing.id}`}>
      <Card className="overflow-hidden hover:shadow-md transition-shadow duration-200 border-gray-200 cursor-pointer h-full flex flex-col group">
        <div className="aspect-[4/3] w-full relative bg-gray-100 overflow-hidden">
          <img src={imageUrl} alt={listing.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          {listing.isPromoted && (
            <Badge className="absolute top-2 left-2 bg-yellow-400 text-black hover:bg-yellow-400 border-0 rounded-sm font-bold text-xs uppercase shadow-sm">
              Top Ad
            </Badge>
          )}
        </div>
        <CardContent className="p-3 flex flex-col flex-1">
          <h3 className="font-semibold text-gray-900 line-clamp-1 mb-1">{listing.title}</h3>
          <div className="text-xs text-gray-500 mb-2">{listing.categoryName}</div>
          
          <div className="mt-auto pt-2">
            <div className="font-bold text-primary mb-2">
              {formatCurrency(listing.price)}
            </div>
            <div className="flex items-center text-xs text-gray-500 gap-3 border-t pt-2">
              <div className="flex items-center gap-1 truncate">
                <MapPin className="h-3 w-3" />
                <span className="truncate">{listing.district}</span>
              </div>
              <div className="flex items-center gap-1 ml-auto shrink-0">
                <span>{formatTimeAgo(listing.createdAt)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
