"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Switch } from "@/components/ui/switch";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const AdminCategoryPage = () => {
  const { data: session } = useSession();
  const router = useRouter();
  const [categoryName, setCategoryName] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [keywords, setKeywords] = useState("");
  const [ogTitle, setOgTitle] = useState("");
  const [ogDescription, setOgDescription] = useState("");
  const [ogImage, setOgImage] = useState(null);
  const [ogImagePreview, setOgImagePreview] = useState(null);
  const [featuredImage, setFeaturedImage] = useState(null);
  const [bannerImage, setBannerImage] = useState(null);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const slug = categoryName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    setCategorySlug(slug);
  }, [categoryName]);

  const handleImageUpload = (setImage) => (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        toast.error("File size must be less than 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOgImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        toast.error("File size must be less than 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setOgImagePreview(reader.result);
        setOgImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!categoryName.trim()) newErrors.categoryName = "Category name is required";
    if (categoryName.length > 100) newErrors.categoryName = "Category name must be less than 100 characters";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      if (!session?.accessToken) {
        throw new Error("No access token found");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/product/category`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`,
          },
          body: JSON.stringify({
            name: categoryName.trim(),
            slug: categorySlug.trim(),
            description: categoryDescription.trim(),
            is_featured: isFeatured,
            is_published: isPublished,
            featured_image: featuredImage,
            banner_image: bannerImage,
            seo: {
              meta_title: metaTitle.trim(),
              meta_description: metaDescription.trim(),
              keywords: keywords.trim(),
              og_title: ogTitle.trim(),
              og_description: ogDescription.trim(),
              og_image: ogImage
            }
          }),
        }
      );

      if (response.ok) {
        toast.success("Category created successfully!");
        router.push("/admin/products/category");
      } else {
        const error = await response.json();
        toast.error(`Error: ${error.message}`);
      }
    } catch (error) {
      console.error("Error creating category:", error);
      toast.error("Failed to create category. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col space-y-8">
        <div className="bg-white filter-box rounded-lg p-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Category Management</h1>
              <p className="text-gray-600 mt-1">Create and manage product categories</p>
            </div>
            <Button 
              onClick={handleAddCategory}
              className="bg-blue-600 hover:bg-blue-700 text-white"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Saving..." : "Save Category"}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white filter-box rounded-lg overflow-hidden">
              <div className="border-b border-gray-200 px-6 py-4">
                <h2 className="text-xl font-semibold text-gray-800">Add New Category</h2>
              </div>
              <div className="p-6">
                <Tabs defaultValue="basicInfo" className="w-full">
                  <TabsList className="mb-6 bg-gray-50 p-1 rounded-lg border border-gray-200">
                    <TabsTrigger 
                      value="basicInfo"
                      className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
                    >
                      Basic Information
                    </TabsTrigger>
                    <TabsTrigger 
                      value="seo"
                      className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
                    >
                      SEO
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="basicInfo">
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <Label htmlFor="categoryName">Category Name *</Label>
                            <Input
                              id="categoryName"
                              value={categoryName}
                              onChange={(e) => setCategoryName(e.target.value)}
                              placeholder="Enter category name"
                              className={errors.categoryName ? "border-red-500" : ""}
                              maxLength={100}
                            />
                            {errors.categoryName && (
                              <p className="text-sm text-red-500">{errors.categoryName}</p>
                            )}
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="categorySlug">Category Slug</Label>
                            <Input
                              id="categorySlug"
                              value={categorySlug}
                              onChange={(e) => setCategorySlug(e.target.value)}
                              placeholder="Category slug will be generated automatically"
                            //   disabled
                            />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="categoryDescription">Category Description</Label>
                          <Textarea
                            id="categoryDescription"
                            value={categoryDescription}
                            onChange={(e) => setCategoryDescription(e.target.value)}
                            placeholder="Enter a brief description of the category"
                            className="min-h-[100px]"
                            maxLength={500}
                          />
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="seo">
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <Label htmlFor="metaTitle" className="text-sm font-medium text-gray-700">
                              Meta Title
                              <span className="text-xs text-gray-400 ml-1">(Max 60 chars)</span>
                            </Label>
                            <Input
                              id="metaTitle"
                              value={metaTitle}
                              onChange={(e) => setMetaTitle(e.target.value)}
                              placeholder="e.g., Category Name - Product Collection"
                              maxLength={60}
                              className="focus:ring-blue-500 focus:border-blue-500"
                            />
                            <div className="text-xs text-gray-400 text-right">
                              {metaTitle.length}/60
                            </div>
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="metaDescription" className="text-sm font-medium text-gray-700">
                              Meta Description
                              <span className="text-xs text-gray-400 ml-1">(Max 160 chars)</span>
                            </Label>
                            <Textarea
                              id="metaDescription"
                              value={metaDescription}
                              onChange={(e) => setMetaDescription(e.target.value)}
                              placeholder="e.g., Explore our wide range of products in the Category Name collection"
                              maxLength={160}
                              className="min-h-[100px] focus:ring-blue-500 focus:border-blue-500"
                            />
                            <div className="text-xs text-gray-400 text-right">
                              {metaDescription.length}/160
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <Label htmlFor="keywords" className="text-sm font-medium text-gray-700">
                              Keywords
                            </Label>
                            <Input
                              id="keywords"
                              value={keywords}
                              onChange={(e) => setKeywords(e.target.value)}
                              placeholder="e.g., brand name, premium products, luxury"
                              className="focus:ring-blue-500 focus:border-blue-500"
                            />
                            <p className="text-xs text-gray-400 mt-1">
                              Separate with commas
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <Label htmlFor="ogTitle" className="text-sm font-medium text-gray-700">
                              Open Graph Title
                            </Label>
                            <Input
                              id="ogTitle"
                              value={ogTitle}
                              onChange={(e) => setOgTitle(e.target.value)}
                              placeholder="e.g., Brand Name - Premium Products"
                              className="focus:ring-blue-500 focus:border-blue-500"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="ogDescription" className="text-sm font-medium text-gray-700">
                              Open Graph Description
                            </Label>
                            <Textarea
                              id="ogDescription"
                              value={ogDescription}
                              onChange={(e) => setOgDescription(e.target.value)}
                              placeholder="e.g., Discover our premium collection of products from Brand Name"
                              className="min-h-[100px] focus:ring-blue-500 focus:border-blue-500"
                            />
                          </div>
                        </div>
                        
                        <div className="space-y-4">
                          <h3 className="text-sm font-medium text-gray-700">Open Graph Image</h3>
                          <div className="relative aspect-[16/9] w-full bg-gray-100 rounded-lg overflow-hidden">
                            {ogImagePreview ? (
                              <Image
                                src={ogImagePreview}
                                alt="OG Image Preview"
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex flex-col items-center justify-center h-full text-gray-400 p-4">
                                <span className="mb-2">Upload Open Graph Image</span>
                                <p className="text-xs text-center">
                                  Recommended size: 1200x630 pixels
                                </p>
                              </div>
                            )}
                            <input
                              type="file"
                              onChange={handleOgImageUpload}
                              accept="image/*"
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            This image will be used when sharing the brand on social media platforms
                          </p>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white shadow-md rounded-lg overflow-hidden p-6 space-y-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800">Featured Settings</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <Switch
                        checked={isFeatured}
                        onCheckedChange={setIsFeatured}
                        className="data-[state=checked]:bg-blue-600"
                      />
                      <span className="text-sm text-gray-600">Mark as Featured</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <Switch
                        checked={isPublished}
                        onCheckedChange={setIsPublished}
                        className="data-[state=checked]:bg-green-600"
                      />
                      <span className="text-sm text-gray-600">Published</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800">Featured Image</h3>
                <div className="relative aspect-square w-32 bg-gray-100 rounded-lg overflow-hidden">
                  {featuredImage ? (
                    <Image
                      src={featuredImage}
                      alt="Featured Image"
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                      <span>Upload</span>
                    </div>
                  )}
                  <input
                    type="file"
                    onChange={handleImageUpload(setFeaturedImage)}
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Recommended size: 400x400 pixels
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800">Banner Image</h3>
                <div className="relative aspect-[16/9] w-full max-w-xs bg-gray-100 rounded-lg overflow-hidden">
                  {bannerImage ? (
                    <Image
                      src={bannerImage}
                      alt="Banner Image"
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                      <span>Upload</span>
                    </div>
                  )}
                  <input
                    type="file"
                    onChange={handleImageUpload(setBannerImage)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Recommended size: 1200x675 pixels
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminCategoryPage;
