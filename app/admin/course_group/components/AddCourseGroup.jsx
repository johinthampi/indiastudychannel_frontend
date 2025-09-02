"use client";

import { useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import RichTextEditor from "@/components/RichTextEditor";

export default function AddCourseGroup({ onSuccess }) {
  const [formData, setFormData] = useState({
    Group_Name: "",
    Summary: "",
    Description: "",
    Description2: "",
    Filename: "", // Will be a File
    PageTitle: "",
    Meta_Title: "",
    Meta_Description: "",
    Meta_Keywords: "",
  });

  const [filePreview, setFilePreview] = useState(null);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "Filename" && files.length > 0) {
      const file = files[0];
      setFilePreview(URL.createObjectURL(file)); // Show image preview
      setFormData((prev) => ({ ...prev, [name]: file })); // Save file
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    for (const key in formData) {
      data.append(key, formData[key]);
    }

    try {
      await axios.post("http://localhost:5001/api/coursegroups/add", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Group added successfully");
      onSuccess();
    } catch (error) {
      console.error(error);
      toast.error("Failed to add group");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 max-h-[70vh] overflow-y-auto p-4"
    >
      <div>
        <label className="block text-sm font-medium mb-1">Group Name *</label>
        <Input
          type="text"
          name="Group_Name"
          value={formData.Group_Name}
          onChange={handleChange}
          required
          placeholder="Enter group name"
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Summary</label>
        <RichTextEditor
          content={formData.Summary}
          onChange={(value) =>
            setFormData((prev) => ({ ...prev, Summary: value }))
          }
          className="min-h-[200px]"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <RichTextEditor
          content={formData.Description}
          onChange={(value) =>
            setFormData((prev) => ({ ...prev, Description: value }))
          }
          className="min-h-[200px]"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Description 2</label>
        <RichTextEditor
          content={formData.Description2}
          onChange={(value) =>
            setFormData((prev) => ({ ...prev, Description2: value }))
          }
          className="min-h-[200px]"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Filename</label>
        <Input
          type="file"
          name="Filename"
          onChange={handleChange}
          className="w-full"
        />

        {filePreview && (
          <div className="mt-2">
            <p className="text-sm text-gray-500 mb-1">Preview:</p>
            {formData.Filename?.type?.startsWith("image/") ? (
              <img
                src={filePreview}
                alt="Preview"
                className="max-w-full max-h-48 border rounded"
              />
            ) : (
              <a
                href={filePreview}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline text-sm"
              >
                View Selected File
              </a>
            )}
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Page Title</label>
        <Input
          type="text"
          name="PageTitle"
          value={formData.PageTitle}
          onChange={handleChange}
          placeholder="Enter page title"
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Meta Title</label>
        <Input
          type="text"
          name="Meta_Title"
          value={formData.Meta_Title}
          onChange={handleChange}
          placeholder="Enter meta title"
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">
          Meta Description
        </label>
        <Textarea
          name="Meta_Description"
          value={formData.Meta_Description}
          onChange={handleChange}
          placeholder="Enter meta description"
          className="min-h-[100px]"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Meta Keywords</label>
        <Input
          type="text"
          name="Meta_Keywords"
          value={formData.Meta_Keywords}
          onChange={handleChange}
          placeholder="Enter meta keywords"
          className="w-full"
        />
      </div>

      <div className="pt-4">
        <Button type="submit" className="w-full">
          Add Group
        </Button>
      </div>
    </form>
  );
}
