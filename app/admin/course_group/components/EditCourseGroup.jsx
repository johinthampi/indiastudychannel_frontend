"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import RichTextEditor from "@/components/RichTextEditor";

export default function EditCourseGroup({ group, onSuccess }) {
  const [formData, setFormData] = useState({
    Group_Name: "",
    Summary: "",
    Description: "",
    Description2: "",
    Filename: "",
    PageTitle: "",
    Meta_Title: "",
    Meta_Description: "",
    Meta_Keywords: "",
  });
  const [loading, setLoading] = useState(true);
  const [filePreview, setFilePreview] = useState(null);

  useEffect(() => {
    if (!group?.id) {
      toast.error("No group ID provided");
      return;
    }

    // Fetch full group details from /api/coursegroups/${groupId}
    axios
      .get(`http://localhost:5001/api/coursegroups/${group.id}`)
      .then((res) => {
        if (res.data?.success && res.data.group) {
          const groupData = res.data.group;
          console.log(groupData);
          
          // Set image preview if there's a filename
        if (groupData.Filename) {
          setFilePreview(`http://localhost:5001/uploads/${groupData.Filename}`);
        }

          
          setFormData({
            Group_Name: groupData.Group_Name || "",
            Summary: groupData.Summary || "",
            Description: groupData.Description || "",
            Description2: groupData.Description2 || "",
            Filename: "",
            PageTitle: groupData.PageTitle || "",
            Meta_Title: groupData.Meta_Title || "",
            Meta_Description: groupData.Meta_Description || "",
            Meta_Keywords: groupData.Meta_Keywords || "",
          });
        } else {
          toast.error("Group data not found");
        }
      })
      .catch((error) => {
        console.error("Error fetching group data:", error);
        toast.error("Failed to load group data");
      })
      .finally(() => setLoading(false));
  }, [group]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
  
    if (name === "Filename") {
      const file = files[0];
      if (file) {
        setFilePreview(URL.createObjectURL(file)); // Preview URL
      }
  
      setFormData((prev) => ({
        ...prev,
        [name]: file, // Save the actual File object
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    const data = new FormData();
    for (const key in formData) {
      data.append(key, formData[key]);
    }
  
    try {
      await axios.put(
        `http://localhost:5001/api/coursegroups/${group.id}`,
        data,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      toast.success("Group updated successfully");
      onSuccess();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update group");
    }
  };

  if (loading) return <p>Loading group data...</p>;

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
          // value={formData.Filename}
          onChange={handleChange}
          placeholder="Enter filename"
          className="w-full"
        />

{filePreview && (
  <div className="mt-2">
    <p className="text-sm text-gray-500 mb-1">Preview:</p>

    {filePreview?.startsWith("blob:") || formData.Filename instanceof File ? (
      formData.Filename?.type?.startsWith("image/") ? (
        <img
          src={filePreview}
          alt="File Preview"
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
      )
    ) : (
      <img
        src={filePreview}
        alt="Uploaded"
        className="max-w-full max-h-48 border rounded"
      />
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
          Update Group
        </Button>
      </div>
    </form>
  );
}
