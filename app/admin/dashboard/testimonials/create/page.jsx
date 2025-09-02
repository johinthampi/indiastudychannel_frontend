"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  UploadCloud,
  Image,
  Video,
  AlertCircle,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import toast from "react-hot-toast";

export default function CreateTestimonialPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    author: "",
    type: "text",
  });
  const [authorPhoto, setAuthorPhoto] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState({
    authorPhoto: null,
    imageUrl: null,
  });
  const [activeTab, setActiveTab] = useState("basic");

  // Handle text input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // Handle type select change
  const handleTypeChange = (value) => {
    setFormData({
      ...formData,
      type: value,
    });
  };

  // Handle file input changes with preview
  const handleFileChange = (e, setFile, previewKey) => {
    const file = e.target.files[0];
    if (file) {
      setFile(file);

      // Create preview URL for images
      if (file.type.startsWith("image/") && previewKey) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreview({
            ...preview,
            [previewKey]: reader.result,
          });
        };
        reader.readAsDataURL(file);
      }
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Create FormData object
      const data = new FormData();
      data.append("title", formData.title);
      data.append("description", formData.description);
      data.append("author", formData.author);
      data.append("type", formData.type);
      if (authorPhoto) data.append("author_photo", authorPhoto);
      if (imageUrl) data.append("image_url", imageUrl);
      if (videoUrl) data.append("video_url", videoUrl);

      // Send POST request to the backend API
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/testimonials`,
        {
          method: "POST",
          body: data, // Send FormData directly
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create testimonial.");
      }

      const result = await response.json();
      toast.success("Testimonial created successfully!");

      // Reset form after successful submission
      setFormData({
        title: "",
        description: "",
        author: "",
        type: "text",
      });
      setAuthorPhoto(null);
      setImageUrl(null);
      setVideoUrl(null);
      setPreview({
        authorPhoto: null,
        imageUrl: null,
      });
      setActiveTab("basic");
    } catch (err) {
      setError(err.message);
      console.error("Error creating testimonial:", err);
    } finally {
      setLoading(false);
    }
  };

  // File upload component
  const FileUpload = ({ label, accept, onChange, file, preview, icon }) => {
    const Icon = icon;

    return (
      <div className="space-y-2">
        <Label>{label}</Label>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="col-span-2">
            <Label
              htmlFor={`upload-${label}`}
              className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-md border-gray-300 cursor-pointer hover:border-primary transition-all"
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Icon className="w-8 h-8 text-gray-400 mb-2" />
                <p className="text-sm text-gray-500">
                  {file ? file.name : `Upload ${label}`}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Click to browse files
                </p>
              </div>
              <Input
                id={`upload-${label}`}
                type="file"
                accept={accept}
                onChange={onChange}
                className="hidden"
              />
            </Label>
          </div>
          {preview && (
            <div className="flex items-center justify-center border rounded-md overflow-hidden h-32">
              <img
                src={preview}
                alt={`${label} preview`}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.push("/admin/dashboard/testimonials")}
        className="text-gray-600 hover:text-gray-800"
      >
        <ArrowLeft className="h-4 w-4 mr-1" />
        Back to Testimonials
      </Button>
      <div className=" mx-auto">
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-gray-600 to-gray-600 text-white">
            <CardTitle className="text-2xl">Create New Testimonial</CardTitle>
            <CardDescription className="text-blue-100">
              Share your customers' experiences with the world
            </CardDescription>
          </CardHeader>

          {error && (
            <div className="px-6 pt-6">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="p-6"
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="basic">Basic Information</TabsTrigger>
                <TabsTrigger value="media">Media Uploads</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="mt-6 space-y-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="Enter testimonial title"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Enter testimonial content"
                      rows={5}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="author">Author</Label>
                    <Input
                      id="author"
                      name="author"
                      value={formData.author}
                      onChange={handleInputChange}
                      placeholder="Enter author name"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="type">Testimonial Type</Label>
                    <Select
                      value={formData.type}
                      onValueChange={handleTypeChange}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text">Text</SelectItem>
                        <SelectItem value="image">Image</SelectItem>
                        <SelectItem value="video_embed">Video Embed</SelectItem>
                        <SelectItem value="video_attachment">
                          Video Attachment
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    type="button"
                    onClick={() => setActiveTab("media")}
                    variant="outline"
                    className="w-full sm:w-auto"
                  >
                    Next: Media Uploads
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="media" className="mt-6 space-y-6">
                <div className="space-y-6">
                  <FileUpload
                    label="Author Photo"
                    accept="image/*"
                    onChange={(e) =>
                      handleFileChange(e, setAuthorPhoto, "authorPhoto")
                    }
                    file={authorPhoto}
                    preview={preview.authorPhoto}
                    icon={UploadCloud}
                  />

                  <FileUpload
                    label="Testimonial Image"
                    accept="image/*"
                    onChange={(e) =>
                      handleFileChange(e, setImageUrl, "imageUrl")
                    }
                    file={imageUrl}
                    preview={preview.imageUrl}
                    icon={Image}
                  />

                  <div className="space-y-2">
                    <Label>Video</Label>
                    <Label
                      htmlFor="upload-video"
                      className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-md border-gray-300 cursor-pointer hover:border-primary transition-all"
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Video className="w-8 h-8 text-gray-400 mb-2" />
                        <p className="text-sm text-gray-500">
                          {videoUrl ? videoUrl.name : "Upload Video"}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          Click to browse files
                        </p>
                      </div>
                      <Input
                        id="upload-video"
                        type="file"
                        accept="video/*"
                        onChange={(e) => handleFileChange(e, setVideoUrl)}
                        className="hidden"
                      />
                    </Label>
                  </div>
                </div>

                <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2 justify-between">
                  <Button
                    type="button"
                    onClick={() => setActiveTab("basic")}
                    variant="outline"
                  >
                    Back to Basic Info
                  </Button>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Create Testimonial"
                    )}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </form>

          <CardFooter className="flex justify-between border-t px-6 py-4 bg-gray-50">
            <p className="text-xs text-gray-500">
              All testimonials are reviewed before publishing
            </p>
            <p className="text-xs text-gray-500">Required fields are marked</p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
