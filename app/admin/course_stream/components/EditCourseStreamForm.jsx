"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import RichTextEditor from "@/components/RichTextEditor";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

export default function EditCourseStreamForm({ stream, onSuccess }) {
  const [formData, setFormData] = useState({
    StreamName: "",
    Description: "",
    Description2: "",
    Filename: "",
    PageTitle: "",
    BrowserTitle: "",
    MetaKeywords: "",
    Summary: "",
    Meta_Title: "",
    Meta_Description: "",
    groupIds: [],
  });

  const [groups, setGroups] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Fetch all available groups
        const groupsResponse = await axios.get("http://localhost:5001/api/coursegroups");
        setGroups(groupsResponse.data.groups);

        // Fetch current stream with its groups
        const streamResponse = await axios.get(
          `http://localhost:5001/api/coursestreams/${stream.id}`
        );
        
        const currentStream = streamResponse.data.stream;
        setFormData({
          StreamName: currentStream.StreamName || "",
          Description: currentStream.Description || "",
          Description2: currentStream.Description2 || "",
          Filename: currentStream.Filename || "",
          PageTitle: currentStream.PageTitle || "",
          BrowserTitle: currentStream.BrowserTitle || "",
          MetaKeywords: currentStream.MetaKeywords || "",
          Summary: currentStream.Summary || "",
          Meta_Title: currentStream.Meta_Title || "",
          Meta_Description: currentStream.Meta_Description || "",
          groupIds: currentStream.groups?.map(g => g.id) || [],
        });
      } catch (error) {
        toast.error("Failed to load data");
        console.error("Error:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (stream) {
      fetchData();
    }
  }, [stream]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleGroupToggle = (groupId) => {
    setFormData((prev) => ({
      ...prev,
      groupIds: prev.groupIds.includes(groupId)
        ? prev.groupIds.filter((id) => id !== groupId)
        : [...prev.groupIds, groupId],
    }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData((prev) => ({ ...prev, Filename: e.target.files[0].name }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await axios.put(
        `http://localhost:5001/api/coursestreams/${stream.id}`,
        formData
      );
      toast.success("Stream updated successfully");
      onSuccess();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.error || "Failed to update stream");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left Column */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Stream Name *</label>
            <Input
              type="text"
              name="StreamName"
              value={formData.StreamName}
              onChange={handleChange}
              required
              placeholder="Enter stream name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Page Title</label>
            <Input
              type="text"
              name="PageTitle"
              value={formData.PageTitle}
              onChange={handleChange}
              placeholder="Enter page title"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Browser Title</label>
            <Input
              type="text"
              name="BrowserTitle"
              value={formData.BrowserTitle}
              onChange={handleChange}
              placeholder="Enter browser title"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Meta Keywords</label>
            <Input
              type="text"
              name="MetaKeywords"
              value={formData.MetaKeywords}
              onChange={handleChange}
              placeholder="Enter meta keywords"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Filename</label>
            <div className="flex items-center gap-2">
              <Input
                type="text"
                name="Filename"
                value={formData.Filename}
                onChange={handleChange}
                placeholder="Filename"
                readOnly
              />
              <Input
                type="file"
                onChange={handleFileChange}
                className="w-auto"
              />
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Meta Title</label>
            <Input
              type="text"
              name="Meta_Title"
              value={formData.Meta_Title}
              onChange={handleChange}
              placeholder="Enter meta title"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Meta Description</label>
            <Textarea
              name="Meta_Description"
              value={formData.Meta_Description}
              onChange={handleChange}
              placeholder="Enter meta description"
              className="min-h-[100px]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Course Groups</label>
            <div className="space-y-2 max-h-[200px] overflow-y-auto p-2 border rounded">
              {groups.map((group) => (
                <div key={group.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`group-${group.id}`}
                    checked={formData.groupIds.includes(group.id)}
                    onCheckedChange={() => handleGroupToggle(group.id)}
                  />
                  <Label htmlFor={`group-${group.id}`}>{group.Group_Name}</Label>
                </div>
              ))}
              {groups.length === 0 && (
                <p className="text-sm text-muted-foreground">No groups available</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Full-width fields */}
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
        <label className="block text-sm font-medium mb-1">Summary</label>
        <RichTextEditor
          content={formData.Summary}
          onChange={(value) =>
            setFormData((prev) => ({ ...prev, Summary: value }))
          }
          className="min-h-[200px]"
        />
      </div>

      <div className="pt-4">
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Updating...
            </>
          ) : (
            "Update Stream"
          )}
        </Button>
      </div>
    </form>
  );
}