'use client';

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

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
            <div className="w-full border border-dashed border-gray-300 rounded-md px-3 py-12 text-center text-gray-400 italic">
              Rich Text Editor Placeholder
            </div>
          </div>
        );

      case "image":
        return (
          <div className={`${widthClass} space-y-2`} key={index}>
            <Label>{field.name}</Label>
            <div className="w-full border border-dashed border-gray-300 rounded-md px-3 py-12 text-center text-gray-400 italic">
              Image Upload Placeholder
            </div>
          </div>
        );

      case "system_video":
        return (
          <div className={`${widthClass} space-y-2`} key={index}>
            <Label>{field.name}</Label>
            <div className="w-full border border-dashed border-gray-300 rounded-md px-3 py-12 text-center text-gray-400 italic">
              Upload System Video Placeholder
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