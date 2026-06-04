import { Layout } from "@/components/layout/Layout";
import { useGetCategories, useCreateListing, useGetMe } from "@workspace/api-client-react";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import * as LucideIcons from "lucide-react";
import { ChevronRight, UploadCloud } from "lucide-react";
import { ListingInputCondition } from "@workspace/api-client-react/src/generated/api.schemas";

const DynamicIcon = ({ name, className }: { name: string; className?: string }) => {
  const Icon = (LucideIcons as any)[name] || LucideIcons.HelpCircle;
  return <Icon className={className} />;
};

const districts = ["Colombo", "Gampaha", "Kalutara", "Kandy", "Galle", "Matara", "Kurunegala", "Jaffna"];

const formSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  price: z.coerce.number().optional().nullable(),
  isNegotiable: z.boolean().default(false),
  district: z.string().min(1, "District is required"),
  city: z.string().optional(),
  condition: z.enum(["new", "used"]).optional(),
  images: z.array(z.string()).max(10, "Max 10 images allowed").default([]),
});

export default function PostAd() {
  const { data: user, isLoading: isUserLoading } = useGetMe();
  const [, setLocation] = useLocation();
  const { data: categories } = useGetCategories();
  const createListing = useCreateListing();
  const { toast } = useToast();

  const [step, setStep] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      price: null,
      isNegotiable: false,
      district: "",
      city: "",
      condition: "new",
      images: ["https://placehold.co/800x600/e2e8f0/64748b?text=Sample+Image"],
    },
  });

  useEffect(() => {
    if (!isUserLoading && !user) {
      setLocation("/login");
    }
  }, [isUserLoading, user, setLocation]);

  if (isUserLoading || !user) return null;

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (!selectedCategory) return;
    
    createListing.mutate({
      data: {
        ...values,
        categoryId: selectedCategory,
        subcategoryId: null,
        condition: values.condition as ListingInputCondition,
        images: values.images,
      }
    }, {
      onSuccess: (res) => {
        toast({ title: "Ad posted successfully", description: "Your ad is now pending review." });
        setLocation(`/my-account`);
      },
      onError: () => {
        toast({ title: "Failed to post ad", description: "Please try again.", variant: "destructive" });
      }
    });
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Post an ad</h1>

        {step === 1 && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-lg font-semibold mb-4">Select a category</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {categories?.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setStep(2);
                  }}
                  className="flex items-center justify-between p-4 border rounded-lg hover:border-primary hover:bg-orange-50 transition-colors text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-gray-500">
                      <DynamicIcon name={cat.icon} className="h-6 w-6" />
                    </div>
                    <span className="font-medium text-gray-700">{cat.name}</span>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between mb-6 pb-4 border-b">
              <h2 className="text-lg font-semibold">Fill in the details</h2>
              <Button variant="ghost" onClick={() => setStep(1)} size="sm">Change Category</Button>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                <div className="space-y-4">
                  <h3 className="font-medium text-gray-900 border-b pb-2">Photos</h3>
                  <div className="flex gap-4">
                    <div className="h-24 w-24 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-500 bg-gray-50 hover:bg-gray-100 cursor-pointer">
                      <UploadCloud className="h-6 w-6 mb-1" />
                      <span className="text-xs">Add photo</span>
                    </div>
                    <div className="text-xs text-gray-500 max-w-xs self-center">
                      Adding photos increases your chances of selling by 5x. Max 10 photos.
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-medium text-gray-900 border-b pb-2">Item details</h3>
                  <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl><Input placeholder="Keep it short and catchy" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="condition" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Condition</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select condition" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="new">New</SelectItem>
                          <SelectItem value="used">Used</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl><Textarea placeholder="More details = more buyers" className="h-32" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <div className="space-y-4">
                  <h3 className="font-medium text-gray-900 border-b pb-2">Price & Location</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={form.control} name="price" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price (LKR)</FormLabel>
                        <FormControl><Input type="number" placeholder="Leave empty if negotiable" {...field} value={field.value || ''} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="district" render={({ field }) => (
                      <FormItem>
                        <FormLabel>District</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select district" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {districts.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                </div>

                <div className="pt-4 border-t flex justify-end">
                  <Button type="submit" className="bg-primary hover:bg-orange-700 text-white font-bold h-12 px-8" disabled={createListing.isPending}>
                    {createListing.isPending ? "Posting..." : "Post Ad"}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        )}
      </div>
    </Layout>
  );
}
