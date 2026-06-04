import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Home from "@/pages/home";
import SearchPage from "@/pages/search";
import ListingDetail from "@/pages/listing-detail";
import Login from "@/pages/login";
import PostAd from "@/pages/post-ad";
import MyAccount from "@/pages/my-account";
import Messages from "@/pages/messages";
import Admin from "@/pages/admin";
import Profile from "@/pages/profile";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/search" component={SearchPage} />
      <Route path="/listings/:id" component={ListingDetail} />
      <Route path="/login" component={Login} />
      <Route path="/post-ad" component={PostAd} />
      <Route path="/my-account" component={MyAccount} />
      <Route path="/messages" component={Messages} />
      <Route path="/admin" component={Admin} />
      <Route path="/profile/:id" component={Profile} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL?.replace(/\/$/, "") || ""}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
