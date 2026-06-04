import { Link } from "wouter";
import { Search, User, MessageCircle, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetMe } from "@workspace/api-client-react";

export function Navbar() {
  const { data: user } = useGetMe();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-orange-600 bg-primary text-primary-foreground shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold font-['Poppins'] tracking-tight">ikman</span>
          </Link>
          <div className="hidden md:flex items-center gap-4 text-sm font-medium">
            <Link href="/search" className="hover:text-orange-100 transition-colors">All Ads</Link>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/messages" className="hidden sm:flex items-center gap-1.5 hover:text-orange-100 transition-colors font-medium text-sm">
            <MessageCircle className="h-5 w-5" />
            <span>Chat</span>
          </Link>
          {user ? (
            <Link href="/my-account" className="flex items-center gap-1.5 hover:text-orange-100 transition-colors font-medium text-sm">
              <User className="h-5 w-5" />
              <span>My Account</span>
            </Link>
          ) : (
            <Link href="/login" className="flex items-center gap-1.5 hover:text-orange-100 transition-colors font-medium text-sm">
              <User className="h-5 w-5" />
              <span>Login</span>
            </Link>
          )}
          <Button asChild variant="secondary" className="bg-yellow-400 text-black hover:bg-yellow-500 font-bold border-0 hidden sm:flex">
            <Link href="/post-ad">
              POST YOUR AD
            </Link>
          </Button>
          <Button asChild variant="secondary" size="icon" className="bg-yellow-400 text-black hover:bg-yellow-500 font-bold border-0 sm:hidden">
            <Link href="/post-ad">
              <PlusCircle className="h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
