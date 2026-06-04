import { Layout } from "@/components/layout/Layout";
import { useGetMe, useAdminGetStats, useAdminGetListings, useAdminUpdateListingStatus } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getAdminGetListingsQueryKey, getAdminGetStatsQueryKey } from "@workspace/api-client-react";

export default function Admin() {
  const { data: user, isLoading: isUserLoading } = useGetMe();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: stats } = useAdminGetStats({ query: { enabled: user?.role === 'admin' } });
  const { data: listingsPage } = useAdminGetListings({ status: 'pending' }, { query: { enabled: user?.role === 'admin' } });
  const updateStatus = useAdminUpdateListingStatus();

  if (isUserLoading) return null;
  if (!user || user.role !== 'admin') {
    setLocation("/");
    return null;
  }

  const handleStatusUpdate = (id: number, status: 'active' | 'rejected') => {
    updateStatus.mutate({ data: { status }, listingId: id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminGetListingsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getAdminGetStatsQueryKey() });
      }
    });
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-gray-500">Total Users</CardTitle></CardHeader>
            <CardContent><div className="text-2xl font-bold">{stats?.totalUsers || 0}</div></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-gray-500">Total Listings</CardTitle></CardHeader>
            <CardContent><div className="text-2xl font-bold">{stats?.totalListings || 0}</div></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-gray-500">Pending Approvals</CardTitle></CardHeader>
            <CardContent><div className="text-2xl font-bold text-orange-600">{stats?.pendingListings || 0}</div></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-gray-500">Active Listings</CardTitle></CardHeader>
            <CardContent><div className="text-2xl font-bold text-green-600">{stats?.activeListings || 0}</div></CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Pending Listings Moderation</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Listing</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {listingsPage?.data.map((listing) => (
                  <TableRow key={listing.id}>
                    <TableCell className="font-medium">
                      <div className="line-clamp-1">{listing.title}</div>
                      <Badge variant="outline" className="mt-1 text-xs font-normal">{listing.district}</Badge>
                    </TableCell>
                    <TableCell>{listing.userName}</TableCell>
                    <TableCell>{listing.categoryName}</TableCell>
                    <TableCell>{new Date(listing.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" className="text-green-600 hover:bg-green-50" onClick={() => handleStatusUpdate(listing.id, 'active')}>
                          <Check className="h-4 w-4 mr-1" /> Approve
                        </Button>
                        <Button size="sm" variant="outline" className="text-red-600 hover:bg-red-50" onClick={() => handleStatusUpdate(listing.id, 'rejected')}>
                          <X className="h-4 w-4 mr-1" /> Reject
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {!listingsPage?.data.length && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                      No pending listings found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
