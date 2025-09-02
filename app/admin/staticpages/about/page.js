'use client';

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import RichTextEditor from "@/components/RichTextEditor";
import { ImageIcon, VideoIcon } from "lucide-react";

import contentConfig from "./content.json";
import { useState } from "react";

export default function StaticPageBase({
  initialData = {},
  onSubmit,
  fieldsConfig = contentConfig.content.fields,
}) {
  const [formData, setFormData] = useState(initialData);
  const fields = fieldsConfig.filter((field) => field.enabled);

  const [pageDetail,setPageDetail]=useState({
    name: contentConfig?.title,
    short_description: contentConfig?.content?.short_description,
    slug: contentConfig?.slug,
    status: contentConfig?.status, 
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.(formData);
  };

  const handleChange = (fieldKey) => (e) => {
    const value = e.target.value;
    setFormData((prev) => ({
      ...prev,
      [fieldKey]: value,
    }));
  };

  const renderField = (field, index) => {
    const key = field.name.toLowerCase().replace(/s+/g, "_");
    const widthClass = field.width === "Half" ? "col-span-1" : "col-span-full";

    const commonProps = {
      id: key,
      value: formData[key] || "",
      onChange: handleChange(key),
      placeholder: `Enter ${field.name}`,
      className: "w-full",
    };

    switch (field.type) {
      case "text":
      case "youtube_link":
        return (
          <div className={`${widthClass} space-y-2`} key={index}>
            <Label htmlFor={key}>{field.name}</Label>
            <Input {...commonProps} />
          </div>
        );

      case "textarea":
      case "short_description":
        return (
          <div className={`${widthClass} space-y-2`} key={index}>
            <Label htmlFor={key}>{field.name}</Label>
            <Textarea {...commonProps} className="w-full h-32" />
          </div>
        );

      case "rich_text":
        return (
          <div className={`${widthClass} space-y-2`} key={index}>
            <Label>{field.name}</Label>
            <RichTextEditor
              content={formData[key] || ""}
              onChange={(value) => handleChange(key)({ target: { value } })}
            />
          </div>
        );

      case "image":
        return (
          <div className={`${widthClass} space-y-2`} key={index}>
            <Label>{field.name}</Label>
            <div
              onClick={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = 'image/*';
                input.onchange = (e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = () => {
                      handleChange(key)({ target: { value: reader.result } });
                    };
                    reader.readAsDataURL(file);
                  }
                };
                input.click();
              }}
              className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-md border-gray-300 cursor-pointer hover:border-primary transition-all"
            >
              {formData[key] ? (
                <img src={formData[key]} alt="" className="h-full object-contain" />
              ) : (
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <ImageIcon className="w-8 h-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500">Upload Image</p>
                </div>
              )}
            </div>
          </div>
        );

      case "system_video":
        return (
          <div className={`${widthClass} space-y-2`} key={index}>
            <Label>{field.name}</Label>
            <div
              onClick={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = 'video/*';
                input.onchange = (e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = () => {
                      handleChange(key)({ target: { value: reader.result } });
                    };
                    reader.readAsDataURL(file);
                  }
                };
                input.click();
              }}
              className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-md border-gray-300 cursor-pointer hover:border-primary transition-all"
            >
              {formData[key] ? (
                <video src={formData[key]} controls className="h-full" />
              ) : (
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <VideoIcon className="w-8 h-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500">Upload Video</p>
                </div>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="p-6 sm:p-10">
            <form className="space-y-8" onSubmit={handleSubmit}>
              <div className="flex items-center justify-between border-b border-gray-200 pb-4 mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">{pageDetail?.name}</h1>
                  <p className="mt-2 text-sm text-gray-500">
                   {pageDetail?.short_description}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">{pageDetail?.status ? 'Published' : 'Draft'}</span>
                  <Switch
                    checked={pageDetail?.status}
                    onCheckedChange={(checked) => setPageDetail(prev => ({ ...prev, status: checked }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                {fields.map(renderField)}
              </div>

              <div className="pt-6 mt-8 border-t border-gray-200">
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-8">
                  Save Page
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}