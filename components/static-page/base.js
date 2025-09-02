'use client'
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Editor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
// import TipTapEditor from "@/components/ui/tiptap-editor";
// import FileUpload from "@/components/ui/file-upload";
// import VideoUpload from "@/components/ui/video-upload";
import { Switch } from "@/components/ui/switch";


export default function StaticPageBase({
  initialData = {
    title: "",
    name:'',
    shortDescription:'',
    status:false,
    slug:'',
    content: {}||null,
    image: null,
    metaTitle: "",
    metaDescription: "",
  },
  onSubmit,
}) {
  const [formData, setFormData] = useState(initialData);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (field) => (value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Main Content Section */}
      <div className="flex justify-between items-center space-y-6">
        <h2 className="text-2xl font-semibold">{formData?.name}</h2>
        <Switch
          label="Status"
          checked={formData?.status}
          onChange={(checked) => handleChange("status")(checked)}
        />
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            placeholder="Enter page title"
            value={formData.title}
            onChange={(e) => handleChange("title")(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="shortDescription">Short Description</Label>
          <Textarea
            id="shortDescription"
            placeholder="Enter a brief description"
            value={formData?.shortDescription}
            onChange={(e) => handleChange("shortDescription")(e.target.value)}
            className="w-full h-32"
            required
          />
        </div>

        {/* build error */}
        {/* <div className="space-y-2">
          <Label>Content</Label>
          <TipTapEditor
            content={formData?.content}
            onChange={(content) => handleChange("content")(content)}
          />
        </div> */}

        {/* build error */}
        {/* <div className="space-y-2">
          <Label>Featured Image</Label>
          <FileUpload
            value={formData?.image}
            onChange={(file) => handleChange("image")(file)}
            accept="image/*"
          />
        </div> */}
      </div>

      {/* SEO Section */}
      <div className="space-y-6">
        <h2 className="text-2xl font-semibold">SEO Settings</h2>
        <div className="space-y-2">
          <Label htmlFor="metaTitle">Meta Title</Label>
          <Input
            id="metaTitle"
            placeholder="Enter meta title for SEO"
            value={formData?.metaTitle}
            onChange={(e) => handleChange("metaTitle")(e?.target?.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="metaDescription">Meta Description</Label>
          <Textarea
            id="metaDescription"
            placeholder="Enter meta description for SEO"
            value={formData?.metaDescription}
            onChange={(e) => handleChange("metaDescription")(e?.target?.value)}
            rows={3}
          />
        </div>
      </div>

      <div className="pt-6">
        <button
          type="submit"
          className="w-full bg-primary text-white py-2 px-4 rounded-md hover:bg-primary/90 transition-colors"
        >
          Save Page
        </button>
      </div>
    </form>
  );
}