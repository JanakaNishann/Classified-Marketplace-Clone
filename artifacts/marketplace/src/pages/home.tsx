import { Layout } from "@/components/layout/Layout";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, MapPin } from "lucide-react";
import { useGetHomeStats, useGetCategories, useGetFeaturedListings, useGetTrendingListings } from "@workspace/api-client-react";
import { ListingCard } from "@/components/ListingCard";
import * as LucideIcons from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

const DynamicIcon = ({ name, className }: { name: string; className?: string }) => {
  const Icon = (LucideIcons as any)[name] || LucideIcons.HelpCircle;
  return <Icon className={className} />;
};

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [, setLocation] = useLocation();

  const { data: stats } = useGetHomeStats();
  const { data: categories } = useGetCategories();
  const { data: featuredListings } = useGetFeaturedListings();
  const { data: trendingListings } = useGetTrendingListings();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery)}`);
    } else {
      setLocation('/search');
    }
  };

  return (
    <Layout>
      {/* Hero Section */}
      <section className="bg-primary text-white py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-8">
              Buy and sell everything from used cars to mobile phones and computers, or search for property, jobs and more
            </h1>
            
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-2 bg-white/10 p-2 rounded-lg backdrop-blur-sm">
              <div className="relative flex-1">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 h-5 w-5" />
                <Input 
                  placeholder="All of Sri Lanka" 
                  className="pl-10 h-12 bg-white text-black border-0 focus-visible:ring-1 focus-visible:ring-orange-300"
                  readOnly
                  onClick={() => setLocation('/search')}
                />
              </div>
              <div className="relative flex-[2]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 h-5 w-5" />
                <Input 
                  placeholder="What are you looking for?" 
                  className="pl-10 h-12 bg-white text-black border-0 focus-visible:ring-1 focus-visible:ring-orange-300"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button type="submit" className="h-12 bg-yellow-400 text-black hover:bg-yellow-500 font-bold px-8">
                <Search className="mr-2 h-5 w-5" />
                Search
              </Button>
            </form>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-8 bg-white border-b">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-xl font-bold mb-6 text-gray-900">Browse items by category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {categories?.map((category) => (
              <Link key={category.id} href={`/search?category=${category.id}`}>
                <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-orange-50 transition-colors cursor-pointer border border-transparent hover:border-orange-200 group">
                  <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    <DynamicIcon name={category.icon} className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 group-hover:text-primary transition-colors">{category.name}</div>
                    <div className="text-xs text-gray-500">{category.listingCount.toLocaleString()} ads</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Top / Promoted Ads */}
      {featuredListings && featuredListings.length > 0 && (
        <section className="py-8 bg-gray-50">
          <div className="container mx-auto px-4 max-w-5xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Top Ads</h2>
              <Link href="/search?promoted=true" className="text-sm font-medium text-primary hover:underline">
                View more
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {featuredListings.slice(0, 4).map(listing => (
                <ListingCard key={listing.id} listing={listing} layout="grid" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trending Ads */}
      <section className="py-8 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Trending Ads</h2>
            <Link href="/search" className="text-sm font-medium text-primary hover:underline">
              View more
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trendingListings?.slice(0, 6).map(listing => (
              <ListingCard key={listing.id} listing={listing} layout="list" />
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-gray-100 border-t">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-gray-200">
            <div>
              <div className="text-3xl font-bold text-primary mb-1">{stats?.totalListings.toLocaleString() || '0'}</div>
              <div className="text-sm text-gray-600">Live Ads</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-1">{stats?.totalUsers.toLocaleString() || '0'}</div>
              <div className="text-sm text-gray-600">Verified Members</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-1">{stats?.totalCategories.toLocaleString() || '0'}</div>
              <div className="text-sm text-gray-600">Categories</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-1">{stats?.newTodayCount.toLocaleString() || '0'}</div>
              <div className="text-sm text-gray-600">New Ads Today</div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
