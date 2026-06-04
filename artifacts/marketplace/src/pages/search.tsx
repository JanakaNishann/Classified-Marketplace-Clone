import { Layout } from "@/components/layout/Layout";
import { useGetListings, useGetCategories } from "@workspace/api-client-react";
import { ListingCard } from "@/components/ListingCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Search, SlidersHorizontal, LayoutGrid, List } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Skeleton } from "@/components/ui/skeleton";

export default function SearchPage() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [district, setDistrict] = useState(searchParams.get("district") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [layout, setLayout] = useState<"grid" | "list">("list");
  
  const { data: categories } = useGetCategories();
  
  const { data: listingsPage, isLoading } = useGetListings({
    q: query || undefined,
    district: district || undefined,
    category: category ? parseInt(category) : undefined,
  });

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (district) params.set("district", district);
    if (category) params.set("category", category);
    setLocation(`/search?${params.toString()}`);
  };

  useEffect(() => {
    handleSearch();
  }, [district, category]);

  const districts = ["Colombo", "Gampaha", "Kalutara", "Kandy", "Galle", "Matara", "Kurunegala"];

  return (
    <Layout>
      <div className="bg-white border-b sticky top-16 z-40">
        <div className="container mx-auto px-4 py-3">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 h-4 w-4" />
              <Input 
                placeholder="What are you looking for?" 
                className="pl-9 bg-gray-100 border-transparent focus-visible:bg-white"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="w-full sm:w-48">
              <Select value={district} onValueChange={setDistrict}>
                <SelectTrigger className="bg-gray-100 border-transparent focus:bg-white">
                  <SelectValue placeholder="All of Sri Lanka" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All of Sri Lanka</SelectItem>
                  {districts.map(d => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="bg-primary text-white font-medium">Search</Button>
          </form>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 flex flex-col md:flex-row gap-6 items-start">
        {/* Sidebar Filters */}
        <div className="w-full md:w-64 shrink-0 space-y-6">
          <div className="bg-white p-4 rounded-lg border shadow-sm">
            <div className="flex items-center gap-2 font-bold text-gray-900 mb-4 pb-2 border-b">
              <SlidersHorizontal className="h-4 w-4" />
              <span>Filters</span>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Category</label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories?.map(c => (
                      <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Price Range (LKR)</label>
                <div className="flex items-center gap-2">
                  <Input type="number" placeholder="Min" className="text-sm" />
                  <span className="text-gray-500">-</span>
                  <Input type="number" placeholder="Max" className="text-sm" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 w-full">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-lg font-bold text-gray-900">
              {isLoading ? "Searching..." : `Showing ${listingsPage?.total || 0} ads`}
            </h1>
            <div className="flex items-center gap-2 hidden sm:flex">
              <span className="text-sm text-gray-500">View as:</span>
              <ToggleGroup type="single" value={layout} onValueChange={(v) => v && setLayout(v as "grid" | "list")}>
                <ToggleGroupItem value="list" aria-label="List view" className="px-2">
                  <List className="h-4 w-4" />
                </ToggleGroupItem>
                <ToggleGroupItem value="grid" aria-label="Grid view" className="px-2">
                  <LayoutGrid className="h-4 w-4" />
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[1,2,3,4].map(i => (
                <div key={i} className="flex gap-4 p-4 bg-white rounded-lg border">
                  <Skeleton className="w-40 h-32 rounded-md" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-6 w-1/3 mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : listingsPage?.data?.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-lg border">
              <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">No results found</h3>
              <p className="text-gray-500">We didn't find any ads matching your search criteria. Try adjusting your filters.</p>
            </div>
          ) : (
            <div className={layout === "grid" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-3"}>
              {listingsPage?.data.map((listing) => (
                <ListingCard key={listing.id} listing={listing} layout={layout} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
