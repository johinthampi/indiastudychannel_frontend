"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Search,
  Star,
  Filter,
  MoreVertical,
  Play,
  PlusCircle,
  Trash,
  Edit,
  Eye,
} from "lucide-react";
import toast from "react-hot-toast";

export default function TestimonialsPage() {
  // State for testimonials, loading, and error
  const { data: session } = useSession();
  const router = useRouter();
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter state
  const [filters, setFilters] = useState({
    search: "",
    type: "all",
    featured: "all",
  });

  // Fetch testimonials from the API when the component mounts
  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/testimonials`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${session.accessToken}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch testimonials");
        }

        const data = await response.json();
        // Add a `featured` field if it doesn't exist
        const testimonialsWithFeatured = data.data.map((testimonial) => ({
          ...testimonial,
          featured: testimonial.featured || false, // Default to false if `featured` is missing
        }));
        setTestimonials(testimonialsWithFeatured);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTestimonials();
  }, [session]);

  // Delete testimonial
  const handleDelete = async (id) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/testimonials/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete testimonial");
      }

      setTestimonials(testimonials.filter((item) => item.id !== id));
    } catch (err) {
      console.error("Error deleting testimonial:", err);
      alert("Failed to delete testimonial");
    }
  };

  // Toggle featured status
  const toggleFeatured = async (id) => {
    try {
      const testimonial = testimonials.find((item) => item.id === id);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/testimonials/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`,
          },
          body: JSON.stringify({ featured: !testimonial.featured }),
        }
      );
      if (!response.ok) {
        throw new Error("Failed to update testimonial");
      }
      const updatedTestimonial = await response.json();
      setTestimonials(
        testimonials.map((item) =>
          item.id === id ? updatedTestimonial.data : item
        )
      );
    } catch (err) {
      console.error("Error updating testimonial:", err);
      toast.error("Failed to update testimonial");
    }
  };

  // Filter testimonials
  const filteredTestimonials = testimonials.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      item.description.toLowerCase().includes(filters.search.toLowerCase()) ||
      item.author.toLowerCase().includes(filters.search.toLowerCase());
    const matchesType = filters.type === "all" || item.type === filters.type;
    const matchesFeatured =
      filters.featured === "all" ||
      (filters.featured === "featured" && item.featured) ||
      (filters.featured === "regular" && !item.featured);
    return matchesSearch && matchesType && matchesFeatured;
  });

  // Get initials for avatar fallback
  const getInitials = (name) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  // Render testimonial card based on type
  const renderTestimonialCard = (testimonial) => {
    return (
      <Card key={testimonial.id} className="h-full">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                {testimonial.featured && (
                  <Badge
                    variant="secondary"
                    className="bg-amber-100 text-amber-800 hover:bg-amber-100"
                  >
                    <Star className="h-3 w-3 mr-1 fill-amber-500 text-amber-500" />
                    Featured
                  </Badge>
                )}
                <Badge variant="outline" className="capitalize">
                  {testimonial.type.replace("_", " ")}
                </Badge>
              </div>
              <CardTitle className="mt-2 text-xl">
                {testimonial.title}
              </CardTitle>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Eye className="mr-2 h-4 w-4" />
                  <span>View</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Edit className="mr-2 h-4 w-4" />
                  <span>Edit</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => toggleFeatured(testimonial.id)}
                >
                  <Star className="mr-2 h-4 w-4" />
                  <span>{testimonial.featured ? "Unfeature" : "Feature"}</span>
                </DropdownMenuItem>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <DropdownMenuItem
                      onSelect={(e) => e.preventDefault()}
                      className="text-red-600"
                    >
                      <Trash className="mr-2 h-4 w-4" />
                      <span>Delete</span>
                    </DropdownMenuItem>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete the testimonial. This
                        action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDelete(testimonial.id)}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500 line-clamp-3">
            {testimonial.description}
          </p>
          {testimonial.type === "image" && testimonial.image_url && (
            <div className="mt-4 rounded-md overflow-hidden">
              <img
                src={`${
                  process.env.NEXT_PUBLIC_BACKEND_URL
                }/${testimonial.image_url.replace(/\\/g, "/")}`}
                alt={testimonial.title}
                className="w-full h-40 object-cover"
              />
            </div>
          )}
          {testimonial.type.includes("video") && testimonial.video_url && (
            <div className="mt-4 bg-gray-100 rounded-md flex items-center justify-center h-40">
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-1"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Play Video</span>
              </Button>
            </div>
          )}
        </CardContent>
        <CardFooter className="pt-2 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Avatar className="h-8 w-8">
              <AvatarImage
                src={`${
                  process.env.NEXT_PUBLIC_BACKEND_URL
                }/${testimonial.author_photo.replace(/\\/g, "/")}`}
                alt={testimonial.author}
              />
              <AvatarFallback>{getInitials(testimonial.author)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium">{testimonial.author}</p>
              <p className="text-xs text-gray-500">{testimonial.createdAt}</p>
            </div>
          </div>
        </CardFooter>
      </Card>
    );
  };

  // Render loading or error states
  if (loading) {
    return (
      <div className="bg-slate-50 min-h-screen p-6 flex items-center justify-center">
        <p>Loading testimonials...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-slate-50 min-h-screen p-6 flex items-center justify-center">
        <p className="text-red-500">Error: {error}</p>
      </div>
    );
  }

  return (
    <div>
      <div className=" mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Testimonials</h1>
            <p className="text-gray-500 mt-1">
              Manage and showcase customer feedback
            </p>
          </div>
          <Button
            className="bg-[#000] to-orange-600 hover:from-orange-700 hover:to-orange-700"
            onClick={() => router.push("testimonials/create")}
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            Add New Testimonial
          </Button>
        </div>

        <div className="bg-white rounded-lg filter-box mb-8">
          <div className="p-4 border-b">
            <Tabs defaultValue="all" className="w-full">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <TabsList>
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="featured">Featured</TabsTrigger>
                  <TabsTrigger value="recent">Recent</TabsTrigger>
                </TabsList>
                <div className="flex flex-1 items-center gap-2 max-w-md ml-auto">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                    <Input
                      type="search"
                      placeholder="Search testimonials..."
                      className="pl-8"
                      value={filters.search}
                      onChange={(e) =>
                        setFilters({ ...filters, search: e.target.value })
                      }
                    />
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon">
                        <Filter className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-[200px]">
                      <div className="p-2">
                        <p className="text-sm font-medium mb-2">Type</p>
                        <Select
                          value={filters.type}
                          onValueChange={(value) =>
                            setFilters({ ...filters, type: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="All types" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All types</SelectItem>
                            <SelectItem value="text">Text</SelectItem>
                            <SelectItem value="image">Image</SelectItem>
                            <SelectItem value="video_embed">
                              Video Embed
                            </SelectItem>
                            <SelectItem value="video_attachment">
                              Video Attachment
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-sm font-medium mb-2 mt-4">
                          Featured
                        </p>
                        <Select
                          value={filters.featured}
                          onValueChange={(value) =>
                            setFilters({ ...filters, featured: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="All testimonials" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">
                              All testimonials
                            </SelectItem>
                            <SelectItem value="featured">
                              Featured only
                            </SelectItem>
                            <SelectItem value="regular">
                              Regular only
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <TabsContent value="all" className="m-0">
                {filteredTestimonials.length === 0 ? (
                  <div className="flex flex-col items-center justify-center p-8 text-center">
                    <div className="rounded-full bg-gray-100 p-3 mb-4">
                      <Search className="h-6 w-6 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium">
                      No testimonials found
                    </h3>
                    <p className="text-gray-500 mt-1 mb-4">
                      Try adjusting your search or filter criteria
                    </p>
                    <Button
                      variant="outline"
                      onClick={() =>
                        setFilters({ search: "", type: "all", featured: "all" })
                      }
                    >
                      Reset filters
                    </Button>
                  </div>
                ) : (
                  <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredTestimonials.map((testimonial) =>
                      renderTestimonialCard(testimonial)
                    )}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="featured" className="m-0">
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {testimonials
                    .filter((t) => t.featured)
                    .map((testimonial) => renderTestimonialCard(testimonial))}
                </div>
              </TabsContent>

              <TabsContent value="recent" className="m-0">
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[...testimonials]
                    .sort(
                      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
                    )
                    .slice(0, 6)
                    .map((testimonial) => renderTestimonialCard(testimonial))}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <div className="border-t p-4 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Showing {filteredTestimonials.length} of {testimonials.length}{" "}
              testimonials
            </p>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" disabled>
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled>
                Next
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
