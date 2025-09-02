"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import ProductCategoryForm from "@/components/ProductCategoryForm";
import toast from "react-hot-toast";
import { Switch } from "@/components/ui/switch";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Search, RefreshCw } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import Slug from "@/components/common/Slug";
import ImageUpload from "@/components/common/ImageUpload";
import FeaturedSection from "@/components/common/FeaturedSection";
import SEO from "@/components/common/SEO";

const AdminProductsPage = () => {
  const { data: session } = useSession();
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState(null);
  const [featuredImage, setFeaturedImage] = useState(null);
  const [bannerImage, setBannerImage] = useState(null);
  const [isFeatured, setIsFeatured] = useState(false);
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [keywords, setKeywords] = useState("");
  const [ogTitle, setOgTitle] = useState("");
  const [ogDescription, setOgDescription] = useState("");
  const [ogImage, setOgImage] = useState(null);
  const [ogImagePreview, setOgImagePreview] = useState(null);
  const [productName, setProductName] = useState("");
  const [productSlug, setProductSlug] = useState("");
  const [productStatus, setProductStatus] = useState("draft");
  const [attribute1Name, setAttribute1Name] = useState("");
  const [attribute2Name, setAttribute2Name] = useState("");
  const [attribute3Name, setAttribute3Name] = useState("");
  const [primaryCategoryId, setPrimaryCategoryId] = useState("");
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [variants, setVariants] = useState([{
    brandId: "",
    title: "",
    variantName: "",
    description: "",
    specification: "",
    defaultPrice: "",
    hasGold: false,
    hasSilver: false,
    hasPlatinum: false,
    goldWeight: "",
    silverWeight: "",
    platinumWeight: "",
    emeraldWeight: "",
    totalWeight: "",
    makingCharges: "",
    fixedCharges: "",
    status: "draft"
  }]);
  const [media, setMedia] = useState(Array(4).fill(null));
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPublished, setIsPublished] = useState(false);

  const calculateTotalWeight = (variant) => {
    let total = 0;
    if (variant.hasGold && variant.goldWeight) total += parseFloat(variant.goldWeight) || 0;
    if (variant.hasSilver && variant.silverWeight) total += parseFloat(variant.silverWeight) || 0;
    if (variant.hasPlatinum && variant.platinumWeight) total += parseFloat(variant.platinumWeight) || 0;
    if (variant.hasEmerald && variant.emeraldWeight) total += parseFloat(variant.emeraldWeight) || 0;
    return total.toFixed(2);
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/product/categories`,
        {
          credentials: "include",
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
        }
      );

      if (response.ok) {
        const result = await response.json();
        setCategories(result.data);
      } else {
        const error = await response.json();
        toast.error(`Error: ${error.message}`);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      toast.error("An error occurred while fetching categories.");
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      await fetchCategories();
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const handleImageUpload = (setImage) => (e) => {
    const file = e.target.files[0];
    if (file) {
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
      const reader = new FileReader();
      reader.onloadend = () => {
        setOgImagePreview(reader.result);
        setOgImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProductImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      const newImages = [...productImages];
      const newPreviews = [...previewImages];
      
      files.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          newImages.push(file);
          newPreviews.push(reader.result);
          if (newImages.length === files.length) {
            setProductImages(newImages);
            setPreviewImages(newPreviews);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!productName) newErrors.productName = "Product name is required";
    if (!price) newErrors.price = "Price is required";
    if (!selectedBrand) newErrors.brand = "Brand is required";
    if (!selectedCategory) newErrors.category = "Category is required";
    if (!selectedType) newErrors.type = "Type is required";
    if (productImages.length < 4) newErrors.images = "At least 4 product images are required";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const productResponse = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/product/create`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`,
          },
          body: JSON.stringify({
            name: productName,
            slug: productSlug,
            status: productStatus,
            primary_category_id: primaryCategoryId,
            category_ids: selectedCategories,
            variants: variants.map(variant => ({
              brand_id: variant.brandId,
              title: variant.title,
              variant_name: variant.variantName,
              description: variant.description,
              specification: variant.specification,
              default_price: variant.defaultPrice,
              has_gold: variant.hasGold,
              has_silver: variant.hasSilver,
              has_platinum: variant.hasPlatinum,
              gold_weight: variant.goldWeight,
              silver_weight: variant.silverWeight,
              platinum_weight: variant.platinumWeight,
              emerald_weight: variant.emeraldWeight,
              total_weight: variant.totalWeight,
              making_charges: variant.makingCharges,
              fixed_charges: variant.fixedCharges,
              status: variant.status
            })),
            media: media.map(item => ({
              media_name: item.file.name,
              filename: item.file.name,
              file_type: item.type,
              status: "active"
            }))
          }),
        }
      );

      if (productResponse.ok) {
        const productResult = await productResponse.json();
        toast.success("Product created successfully!");
      } else {
        const error = await productResponse.json();
        toast.error(`Error: ${error.message}`);
      }
    } catch (error) {
      console.error("Error creating product:", error);
      toast.error("Failed to create product. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddCategory = async (categoryData) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/product/category`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`,
          },
          body: JSON.stringify(categoryData),
        }
      );

      if (response.ok) {
        const result = await response.json();
        toast.success("Category created successfully!");
        fetchCategories();
        return result;
      } else {
        const error = await response.json();
        toast.error(`Error: ${error.message}`);
      }
    } catch (error) {
      console.error("Error creating category:", error);
      toast.error("An error occurred while creating the category.");
    }
  };


  return (
    <div className="mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col space-y-8">
        <div className="bg-white filter-box rounded-lg p-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Products Management</h1>
              <p className="text-gray-600 mt-1">Create and manage your product catalog</p>
            </div>
            <Button 
              onClick={handleAddProduct}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Save Product
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white filter-box rounded-lg overflow-hidden">
              <div className="border-b border-gray-200 px-6 py-4">
                <h2 className="text-xl font-semibold text-gray-800">Add New Product</h2>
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
                      value="attributes"
                      className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
                    >
                      Attributes
                    </TabsTrigger>
                    <TabsTrigger 
                      value="categories"
                      className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
                    >
                      Categories
                    </TabsTrigger>
                    <TabsTrigger 
                      value="variants"
                      className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
                    >
                      Variants
                    </TabsTrigger>
                    <TabsTrigger 
                      value="media"
                      className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
                    >
                      Media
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
                            <Label htmlFor="productName">Product Name *</Label>
                            <Input
                              id="productName"
                              value={productName}
                              onChange={(e) => setProductName(e.target.value)}
                              placeholder="Enter product name"
                              className={errors.productName ? "border-red-500" : ""}
                            />
                            {errors.productName && (
                              <p className="text-sm text-red-500">{errors.productName}</p>
                            )}
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="productSlug">Product Slug</Label>
                            <Slug
                              title={productName}
                              value={productSlug}
                              onChange={setProductSlug}
                            />
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="status">Status</Label>
                            <Select
                              value={productStatus}
                              onValueChange={setProductStatus}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="draft">Draft</SelectItem>
                                <SelectItem value="published">Published</SelectItem>
                                <SelectItem value="archived">Archived</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="attributes">
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="space-y-1">
                            <Label htmlFor="attribute1Name">Attribute 1 Name</Label>
                            <Input
                              id="attribute1Name"
                              value={attribute1Name}
                              onChange={(e) => setAttribute1Name(e.target.value)}
                              placeholder="Enter attribute name"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="attribute2Name">Attribute 2 Name</Label>
                            <Input
                              id="attribute2Name"
                              value={attribute2Name}
                              onChange={(e) => setAttribute2Name(e.target.value)}
                              placeholder="Enter attribute name"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="attribute3Name">Attribute 3 Name</Label>
                            <Input
                              id="attribute3Name"
                              value={attribute3Name}
                              onChange={(e) => setAttribute3Name(e.target.value)}
                              placeholder="Enter attribute name"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="categories">
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-4">
                          <div className="space-y-1">
                            <Label>Primary Category *</Label>
                            <Select
                              value={primaryCategoryId}
                              onValueChange={setPrimaryCategoryId}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select primary category" />
                              </SelectTrigger>
                              <SelectContent>
                                {categories.map((category) => (
                                  <SelectItem key={category.id} value={category.id}>
                                    {category.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-1">
                            <Label>Additional Categories</Label>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                              {categories.map((category) => (
                                <div key={category.id} className="flex items-center space-x-2">
                                  <input
                                    type="checkbox"
                                    id={`category-${category.id}`}
                                    checked={selectedCategories.includes(category.id)}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setSelectedCategories([...selectedCategories, category.id]);
                                      } else {
                                        setSelectedCategories(selectedCategories.filter(id => id !== category.id));
                                      }
                                    }}
                                  />
                                  <label htmlFor={`category-${category.id}`}>{category.name}</label>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="variants">
                    <div className="space-y-6">
                      {variants.map((variant, index) => (
                        <div key={index} className="space-y-4 border rounded-lg p-4">
                          <div className="flex justify-between items-center">
                            <h3 className="text-lg font-semibold">Variant {index + 1}</h3>
                            {index > 0 && (
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => {
                                  const newVariants = [...variants];
                                  newVariants.splice(index, 1);
                                  setVariants(newVariants);
                                }}
                              >
                                Remove
                              </Button>
                            )}
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <Label>Brand</Label>
                              <Select
                                value={variant.brandId}
                                onValueChange={(value) => {
                                  const newVariants = [...variants];
                                  newVariants[index].brandId = value;
                                  setVariants(newVariants);
                                }}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select brand" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="brand1">Brand 1</SelectItem>
                                  <SelectItem value="brand2">Brand 2</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-1">
                              <Label>Title</Label>
                              <Input
                                value={variant.title}
                                onChange={(e) => {
                                  const newVariants = [...variants];
                                  newVariants[index].title = e.target.value;
                                  setVariants(newVariants);
                                }}
                                placeholder="Enter variant title"
                              />
                            </div>
                            <div className="space-y-1">
                              <Label>Variant Name</Label>
                              <Input
                                value={variant.variantName}
                                onChange={(e) => {
                                  const newVariants = [...variants];
                                  newVariants[index].variantName = e.target.value;
                                  setVariants(newVariants);
                                }}
                                placeholder="Enter short name"
                              />
                            </div>
                            <div className="space-y-1">
                              <Label>Default Price</Label>
                              <Input
                                type="number"
                                value={variant.defaultPrice}
                                onChange={(e) => {
                                  const newVariants = [...variants];
                                  newVariants[index].defaultPrice = e.target.value;
                                  setVariants(newVariants);
                                }}
                                placeholder="Enter price"
                              />
                            </div>
                          </div>
                          <div className="space-y-1">
                            <Label>Description</Label>
                            <Textarea
                              value={variant.description}
                              onChange={(e) => {
                                const newVariants = [...variants];
                                newVariants[index].description = e.target.value;
                                setVariants(newVariants);
                              }}
                              placeholder="Enter variant description"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label>Specification</Label>
                            <Textarea
                              value={variant.specification}
                              onChange={(e) => {
                                const newVariants = [...variants];
                                newVariants[index].specification = e.target.value;
                                setVariants(newVariants);
                              }}
                              placeholder="Enter specifications"
                            />
                          </div>
                          <div className="space-y-6">
                            <div className="bg-white shadow-sm rounded-lg p-6 space-y-6">
                              <h3 className="text-lg font-semibold text-gray-800">Attributes</h3>
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                                  <h4 className="text-sm font-medium text-gray-700">Attribute 1</h4>
                                  <div className="space-y-4">
                                    <div className="space-y-1">
                                      <Label>Label</Label>
                                      <Input
                                        placeholder="Enter attribute text"
                                        value={variant.attribute1Text}
                                        onChange={(e) => {
                                          const newVariants = [...variants];
                                          newVariants[index].attribute1Text = e.target.value;
                                          setVariants(newVariants);
                                        }}
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <Label>Icon</Label>
                                      <ImageUpload
                                        onImageUpload={(preview) => {
                                          const newVariants = [...variants];
                                          newVariants[index].attribute1Icon = preview;
                                          setVariants(newVariants);
                                        }}
                                        aspectRatio="1/1"
                                        label="Attribute 1 Icon"
                                        recommendedSize="100x100"
                                        showEdit={true}
                                        showDelete={true}
                                        onDeleteClick={() => {
                                          const newVariants = [...variants];
                                          newVariants[index].attribute1Icon = null;
                                          setVariants(newVariants);
                                        }}
                                      />
                                    </div>
                                  </div>
                                </div>

                                <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                                  <h4 className="text-sm font-medium text-gray-700">Attribute 2</h4>
                                  <div className="space-y-4">
                                    <div className="space-y-1">
                                      <Label>Label</Label>
                                      <Input
                                        placeholder="Enter attribute text"
                                        value={variant.attribute2Text}
                                        onChange={(e) => {
                                          const newVariants = [...variants];
                                          newVariants[index].attribute2Text = e.target.value;
                                          setVariants(newVariants);
                                        }}
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <Label>Icon</Label>
                                      <ImageUpload
                                        onImageUpload={(preview) => {
                                          const newVariants = [...variants];
                                          newVariants[index].attribute2Icon = preview;
                                          setVariants(newVariants);
                                        }}
                                        aspectRatio="1/1"
                                        label="Attribute 2 Icon"
                                        recommendedSize="100x100"
                                        showEdit={true}
                                        showDelete={true}
                                        onDeleteClick={() => {
                                          const newVariants = [...variants];
                                          newVariants[index].attribute2Icon = null;
                                          setVariants(newVariants);
                                        }}
                                      />
                                    </div>
                                  </div>
                                </div>

                                <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                                  <h4 className="text-sm font-medium text-gray-700">Attribute 3</h4>
                                  <div className="space-y-4">
                                    <div className="space-y-1">
                                      <Label>Label</Label>
                                      <Input
                                        placeholder="Enter attribute text"
                                        value={variant.attribute3Text}
                                        onChange={(e) => {
                                          const newVariants = [...variants];
                                          newVariants[index].attribute3Text = e.target.value;
                                          setVariants(newVariants);
                                        }}
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <Label>Icon</Label>
                                      <ImageUpload
                                        onImageUpload={(preview) => {
                                          const newVariants = [...variants];
                                          newVariants[index].attribute3Icon = preview;
                                          setVariants(newVariants);
                                        }}
                                        aspectRatio="1/1"
                                        label="Attribute 3 Icon"
                                        recommendedSize="100x100"
                                        showEdit={true}
                                        showDelete={true}
                                        onDeleteClick={() => {
                                          const newVariants = [...variants];
                                          newVariants[index].attribute3Icon = null;
                                          setVariants(newVariants);
                                        }}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="bg-white shadow-sm rounded-lg p-6 space-y-6">
                              <h3 className="text-lg font-semibold text-gray-800">Metal Types & Weights</h3>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                  <h4 className="text-sm font-medium text-gray-700">Metal Types</h4>
                                  <div className="grid grid-cols-2 gap-4">
                                    <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                                      <input
                                        type="checkbox"
                                        checked={variant.hasGold}
                                        onChange={(e) => {
                                          const newVariants = [...variants];
                                          newVariants[index].hasGold = e.target.checked;
                                          if (!e.target.checked) {
                                            newVariants[index].goldWeight = "";
                                          }
                                          const total = calculateTotalWeight(newVariants[index]);
                                          newVariants[index].totalWeight = total;
                                          setVariants(newVariants);
                                        }}
                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                      />
                                      <label className="text-sm font-medium text-gray-700">Gold</label>
                                    </div>
                                    <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                                      <input
                                        type="checkbox"
                                        checked={variant.hasSilver}
                                        onChange={(e) => {
                                          const newVariants = [...variants];
                                          newVariants[index].hasSilver = e.target.checked;
                                          if (!e.target.checked) {
                                            newVariants[index].silverWeight = "";
                                          }
                                          const total = calculateTotalWeight(newVariants[index]);
                                          newVariants[index].totalWeight = total;
                                          setVariants(newVariants);
                                        }}
                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                      />
                                      <label className="text-sm font-medium text-gray-700">Silver</label>
                                    </div>
                                    <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                                      <input
                                        type="checkbox"
                                        checked={variant.hasPlatinum}
                                        onChange={(e) => {
                                          const newVariants = [...variants];
                                          newVariants[index].hasPlatinum = e.target.checked;
                                          if (!e.target.checked) {
                                            newVariants[index].platinumWeight = "";
                                          }
                                          const total = calculateTotalWeight(newVariants[index]);
                                          newVariants[index].totalWeight = total;
                                          setVariants(newVariants);
                                        }}
                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                      />
                                      <label className="text-sm font-medium text-gray-700">Platinum</label>
                                    </div>
                                    <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                                      <input
                                        type="checkbox"
                                        checked={variant.hasEmerald}
                                        onChange={(e) => {
                                          const newVariants = [...variants];
                                          newVariants[index].hasEmerald = e.target.checked;
                                          if (!e.target.checked) {
                                            newVariants[index].emeraldWeight = "";
                                          }
                                          const total = calculateTotalWeight(newVariants[index]);
                                          newVariants[index].totalWeight = total;
                                          setVariants(newVariants);
                                        }}
                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                      />
                                      <label className="text-sm font-medium text-gray-700">Emerald</label>
                                    </div>
                                  </div>
                                </div>

                                <div className="space-y-4">
                                  <h4 className="text-sm font-medium text-gray-700">Weights (in grams)</h4>
                                  <div className="space-y-3">
                                    {variant.hasGold && (
                                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <Label className="text-sm font-medium text-gray-700">Gold Weight</Label>
                                        <div className="flex items-center space-x-2">
                                          <Input
                                            type="number"
                                            placeholder="Enter weight"
                                            value={variant.goldWeight}
                                            onChange={(e) => {
                                              const newVariants = [...variants];
                                              newVariants[index].goldWeight = e.target.value;
                                              const total = calculateTotalWeight(newVariants[index]);
                                              newVariants[index].totalWeight = total;
                                              setVariants(newVariants);
                                            }}
                                            className="w-32"
                                          />
                                          <span className="text-sm text-gray-500">g</span>
                                        </div>
                                      </div>
                                    )}
                                    {variant.hasSilver && (
                                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <Label className="text-sm font-medium text-gray-700">Silver Weight</Label>
                                        <div className="flex items-center space-x-2">
                                          <Input
                                            type="number"
                                            placeholder="Enter weight"
                                            value={variant.silverWeight}
                                            onChange={(e) => {
                                              const newVariants = [...variants];
                                              newVariants[index].silverWeight = e.target.value;
                                              const total = calculateTotalWeight(newVariants[index]);
                                              newVariants[index].totalWeight = total;
                                              setVariants(newVariants);
                                            }}
                                            className="w-32"
                                          />
                                          <span className="text-sm text-gray-500">g</span>
                                        </div>
                                      </div>
                                    )}
                                    {variant.hasPlatinum && (
                                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <Label className="text-sm font-medium text-gray-700">Platinum Weight</Label>
                                        <div className="flex items-center space-x-2">
                                          <Input
                                            type="number"
                                            placeholder="Enter weight"
                                            value={variant.platinumWeight}
                                            onChange={(e) => {
                                              const newVariants = [...variants];
                                              newVariants[index].platinumWeight = e.target.value;
                                              const total = calculateTotalWeight(newVariants[index]);
                                              newVariants[index].totalWeight = total;
                                              setVariants(newVariants);
                                            }}
                                            className="w-32"
                                          />
                                          <span className="text-sm text-gray-500">g</span>
                                        </div>
                                      </div>
                                    )}
                                    {variant.hasEmerald && (
                                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <Label className="text-sm font-medium text-gray-700">Emerald Weight</Label>
                                        <div className="flex items-center space-x-2">
                                          <Input
                                            type="number"
                                            placeholder="Enter weight"
                                            value={variant.emeraldWeight}
                                            onChange={(e) => {
                                              const newVariants = [...variants];
                                              newVariants[index].emeraldWeight = e.target.value;
                                              const total = calculateTotalWeight(newVariants[index]);
                                              newVariants[index].totalWeight = total;
                                              setVariants(newVariants);
                                            }}
                                            className="w-32"
                                          />
                                          <span className="text-sm text-gray-500">g</span>
                                        </div>
                                      </div>
                                    )}
                                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border-t border-gray-200">
                                      <Label className="text-sm font-medium text-gray-700">Total Weight</Label>
                                      <div className="flex items-center space-x-2">
                                        <Input
                                          type="number"
                                          value={variant.totalWeight}
                                          readOnly
                                          className="w-32 font-medium bg-blue-100"
                                        />
                                        <span className="text-sm text-gray-500">g</span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <Label>Charges</Label>
                              <div className="space-y-2">
                                <div className="flex items-center space-x-2">
                                  <Label className="w-24 text-sm">Making</Label>
                                  <Input
                                    type="number"
                                    placeholder="Making charges"
                                    value={variant.makingCharges}
                                    onChange={(e) => {
                                      const newVariants = [...variants];
                                      newVariants[index].makingCharges = e.target.value;
                                      setVariants(newVariants);
                                    }}
                                    className="w-32"
                                  />
                                </div>
                                <div className="flex items-center space-x-2">
                                  <Label className="w-24 text-sm">Fixed</Label>
                                  <Input
                                    type="number"
                                    placeholder="Fixed charges"
                                    value={variant.fixedCharges}
                                    onChange={(e) => {
                                      const newVariants = [...variants];
                                      newVariants[index].fixedCharges = e.target.value;
                                      setVariants(newVariants);
                                    }}
                                    className="w-32"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                      <Button
                        onClick={() => {
                          setVariants([...variants, {
                            brandId: "",
                            title: "",
                            variantName: "",
                            description: "",
                            specification: "",
                            defaultPrice: "",
                            hasGold: false,
                            hasSilver: false,
                            hasPlatinum: false,
                            goldWeight: "",
                            silverWeight: "",
                            platinumWeight: "",
                            emeraldWeight: "",
                            totalWeight: "",
                            makingCharges: "",
                            fixedCharges: "",
                            status: "draft",
                            attribute1Text: "",
                            attribute2Text: "",
                            attribute3Text: "",
                            attribute1Icon: null,
                            attribute2Icon: null,
                            attribute3Icon: null
                          }]);
                        }}
                      >
                        Add Variant
                      </Button>
                    </div>
                  </TabsContent>

                  <TabsContent value="media">
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <Label>Product Media (Max 4 images)</Label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {media.map((item, index) => (
                            <div key={index} className="w-full">
                              <ImageUpload
                                onImageUpload={(preview, file) => {
                                  const newMedia = [...media];
                                  newMedia[index] = {
                                    type: 'image',
                                    preview: preview,
                                    file: file
                                  };
                                  setMedia(newMedia);
                                }}
                                aspectRatio="1/1"
                                label={item ? `Media ${index + 1}` : "Add Media"}
                                recommendedSize="400x400"
                                showEdit={!!item}
                                showDelete={!!item}
                                onDeleteClick={() => {
                                  const newMedia = [...media];
                                  newMedia[index] = null;
                                  setMedia(newMedia);
                                }}
                              />
                            </div>
                          ))}
                        </div>
                        {media.filter(Boolean).length >= 4 && (
                          <p className="text-sm text-gray-500 mt-2">
                            Maximum 4 images reached. Remove an image to add a new one.
                          </p>
                        )}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="seo">
                    <div className="space-y-6">
                      <SEO />
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white shadow-md rounded-lg overflow-hidden p-6 space-y-6">
              <FeaturedSection
                isFeatured={isFeatured}
                setIsFeatured={setIsFeatured}
                isPublished={isPublished}
                setIsPublished={setIsPublished}
                featuredImage={featuredImage}
                setFeaturedImage={setFeaturedImage}
                bannerImage={bannerImage}
                setBannerImage={setBannerImage}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProductsPage;

