import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Plus,
  X,
  Edit,
  Trash2,
  Link as LinkIcon,
  Link2,
  Upload,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import ConfirmModal from "@/components/ConfirmModal";

const SocialMediaManagement = () => {
  const { data: session } = useSession();
  const [socialPlatforms, setSocialPlatforms] = useState([]);
  const [socialLinks, setSocialLinks] = useState([]);
  const [newPlatform, setNewPlatform] = useState("");
  const [isPlatformInputVisible, setIsPlatformInputVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);
  const [editingLink, setEditingLink] = useState(null);

  const [newLink, setNewLink] = useState({
    platform: "",
    url: "",
    logo: null,
  });

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false); // State for modal visibility
  const [linkIdToDelete, setLinkIdToDelete] = useState(null);

  // Function to open the delete confirmation modal
  const handleOpenDeleteModal = (linkId) => {
    setLinkIdToDelete(linkId);
    setIsDeleteModalOpen(true);
  };

  // Function to close the delete confirmation modal
  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setLinkIdToDelete(null);
  };

  const handleAddPlatform = async () => {
    if (!newPlatform.trim()) return;
    setLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/new/setting/platform`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`,
          },
          body: JSON.stringify({ name: newPlatform }),
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success("Platform added successfully");
        setNewPlatform("");
        setIsPlatformInputVisible(false);
        fetchPlatforms();
      } else {
        toast.error(result.message || "Failed to add platform");
      }
    } catch (error) {
      console.error("Error adding platform:", error);
      toast.error("Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  const fetchPlatforms = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/get/setting/platforms`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
        }
      );

      const result = await response.json();

      if (response.ok) {
        setSocialPlatforms(result.data || []);
      } else {
        toast.error(result.message || "Failed to load platforms");
      }
    } catch (error) {
      console.error("Error fetching platforms:", error);
      toast.error("Something went wrong!");
    }
  };

  useEffect(() => {
    fetchPlatforms();
  }, []);

  const handleAddLink = async () => {
    if (!newLink.platform || !newLink.url || !newLink.logo) {
      toast.error("All fields are required!");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("socialMediaPlatformId", newLink.platform);
    formData.append("url", newLink.url);
    formData.append("logo", newLink.logo);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/add/setting/link`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
          body: formData,
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success("Social media link added successfully");
        setNewLink({ platform: "", url: "", logo: null });
        setLogoPreview(null);
        fetchSocialMediaLinks();
      } else {
        toast.error(result.message || "Failed to add social media link");
      }
    } catch (error) {
      console.error("Error adding social media link:", error);
      toast.error("Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewLink((prev) => ({
        ...prev,
        logo: file,
      }));
      const reader = new FileReader();
      reader.onload = (event) => setLogoPreview(event.target.result);
      reader.readAsDataURL(file);
    }
  };

  const fetchSocialMediaLinks = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/get/setting/link`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
        }
      );

      const result = await response.json();

      if (response.ok) {
        setSocialLinks(result.data || []); // Fix: Directly use result.data
      } else {
        toast.error(result.message || "Failed to load social media links");
      }
    } catch (error) {
      console.error("Error fetching social media links:", error);
      toast.error("Something went wrong!");
    }
  };

  // Function to handle the deletion of a social media link

  const handleDeleteLink = async () => {
    if (!linkIdToDelete) return;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/delete/setting/link/${linkIdToDelete}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${session.accessToken}`, // Assuming session is available in your component
          },
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success("Social media link deleted successfully");
        fetchSocialMediaLinks(); // Refresh the list after deletion
      } else {
        toast.error(result.message || "Failed to delete social media link");
      }
    } catch (error) {
      console.error("Error deleting social media link:", error);
      toast.error("Something went wrong!");
    } finally {
      handleCloseDeleteModal(); // Close the modal regardless of success or failure
    }
  };

  const handleStartEditLink = (link) => {
    setEditingLink(link);
  };

  const handleUpdateLink = async () => {
    if (!editingLink.url || !editingLink.socialMediaPlatformId) {
      toast.error("URL and platform are required!");
      return;
    }

    const formData = new FormData();
    formData.append("url", editingLink.url);
    formData.append("socialMediaPlatformId", editingLink.socialMediaPlatformId);
    if (editingLink.logo) {
      formData.append("logo", editingLink.logo);
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/update/setting/link/${editingLink.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
          body: formData,
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success("Social media link updated successfully");
        fetchSocialMediaLinks();
        setEditingLink(null);
      } else {
        toast.error(result.message || "Failed to update social media link");
      }
    } catch (error) {
      console.error("Error updating social media link:", error);
      toast.error("Something went wrong!");
    }
  };

  useEffect(() => {
    if (session) {
      fetchPlatforms();
      fetchSocialMediaLinks();
    }
  }, [session]);

  return (
    <>
      <Card className="w-full shadow-sm border-gray-200">
        <CardHeader className="border-b">
          <CardTitle className="text-xl font-semibold text-gray-800">
            Social Media Management
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-6">
            {/* Platform Selection and Add Platform in Same Line */}
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <Select
                  value={newLink.platform}
                  onValueChange={(value) =>
                    setNewLink((prev) => ({ ...prev, platform: value }))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select Platform" />
                  </SelectTrigger>
                  <SelectContent>
                    {socialPlatforms.map((platform) => (
                      <SelectItem key={platform.id} value={platform.name}>
                        {platform.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {!isPlatformInputVisible ? (
                <Button
                  variant="outline"
                  className="flex items-center gap-2 text-gray-600 hover:text-blue-600"
                  onClick={() => setIsPlatformInputVisible(true)}
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Platform</span>
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="New Platform Name"
                    value={newPlatform}
                    onChange={(e) => setNewPlatform(e.target.value)}
                    className="w-64"
                  />
                  <Button
                    onClick={handleAddPlatform}
                    disabled={!newPlatform.trim()}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    Save
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setIsPlatformInputVisible(false);
                      setNewPlatform("");
                    }}
                    className="text-gray-500 hover:text-red-500"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            {/* Profile URL Input */}
            <div>
              <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Link2 className="h-4 w-4 text-gray-500" />
                Profile URL
              </Label>
              <Input
                placeholder="Enter Profile URL (e.g., https://example.com)"
                value={newLink.url}
                onChange={(e) =>
                  setNewLink((prev) => ({ ...prev, url: e.target.value }))
                }
                className="mt-1"
              />
            </div>

            {/* Logo Upload */}
            <div>
              <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Upload className="h-4 w-4 text-gray-500" />
                Upload Logo
              </Label>
              <Input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="mt-1"
              />
              {logoPreview && (
                <div className="mt-3 flex items-center gap-2">
                  <img
                    src={logoPreview}
                    alt="Logo Preview"
                    className="h-12 w-12 rounded-full object-cover border"
                  />
                  <span className="text-sm text-gray-500">Logo Preview</span>
                </div>
              )}
            </div>

            {/* Add Link Button */}
            <Button
              onClick={handleAddLink}
              className=" bg-blue-600 hover:bg-blue-700 text-white"
            >
              Add Social Media Link
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Social Media Links Card */}
      <Card className="w-full shadow-sm border-gray-200">
        <CardHeader className="border-b">
          <CardTitle className="text-xl font-semibold text-gray-800">
            Social Media Links
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {socialLinks.length === 0 ? (
            <div className="text-center text-gray-500 py-6 bg-gray-50 rounded-lg">
              No social media links added yet
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {socialLinks.map((link) => (
                <div
                  key={link.id}
                  className="border rounded-lg p-4 flex items-center justify-between bg-white hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-center space-x-4">
                    {link.logoPath ? (
                      <img
                        src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${link.logoPath}`}
                        alt="Social Media Logo"
                        className="w-12 h-12 rounded-full object-cover border"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                        <LinkIcon className="text-gray-400" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-gray-800 truncate">
                        {socialPlatforms.find(
                          (p) => p.id === link.socialMediaPlatformId
                        )?.name || "Unknown"}
                      </div>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline text-sm truncate block"
                      >
                        {link.url}
                      </a>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleStartEditLink(link)}
                      className="text-gray-600 hover:text-blue-600"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleOpenDeleteModal(link.id)} // Open modal instead of direct delete
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Link Dialog */}
      {editingLink && (
        <Dialog open={!!editingLink} onOpenChange={() => setEditingLink(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold">
                Edit Social Media Link
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-5">
              <div>
                <Label className="text-sm font-medium text-gray-700">
                  Platform
                </Label>
                <Select
                  value={editingLink.socialMediaPlatformId}
                  onValueChange={(value) =>
                    setEditingLink((prev) => ({
                      ...prev,
                      socialMediaPlatformId: value,
                    }))
                  }
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select Platform" />
                  </SelectTrigger>
                  <SelectContent>
                    {socialPlatforms.map((platform) => (
                      <SelectItem key={platform.id} value={platform.id}>
                        {platform.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium text-gray-700">
                  Profile URL
                </Label>
                <Input
                  placeholder="Enter Profile URL"
                  value={editingLink.url}
                  onChange={(e) =>
                    setEditingLink((prev) => ({
                      ...prev,
                      url: e.target.value,
                    }))
                  }
                  className="mt-1"
                />
              </div>

              <div>
                <Label className="text-sm font-medium text-gray-700">
                  Change Logo
                </Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setEditingLink((prev) => ({
                        ...prev,
                        logo: file,
                      }));
                    }
                  }}
                  className="mt-1"
                />
                {editingLink.logoPath && (
                  <img
                    src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${editingLink.logoPath}`}
                    alt="Current Logo"
                    className="mt-3 h-12 w-12 rounded-full object-cover border"
                  />
                )}
              </div>

              <Button
                onClick={handleUpdateLink}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                Update Social Media Link
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
      {/* ConfirmModal for deletion */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={handleCloseDeleteModal}
        onConfirm={handleDeleteLink}
        message="Are you sure you want to delete this social media link?"
      />
    </>
  );
};

export default SocialMediaManagement;
