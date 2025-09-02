"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { PlusCircle, Pencil, Trash2, ExternalLink } from "lucide-react";
import Link from "next/link";
import { toast } from "react-hot-toast";
import ConfirmModal from "@/components/ConfirmModal"; // Import the ConfirmModal component
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function RedirectPage() {
  const { data: session } = useSession();
  const [redirects, setRedirects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedRedirect, setSelectedRedirect] = useState(null);
  const [formData, setFormData] = useState({
    redirect_from: "",
    redirect_to: "",
  });

  // Fetch redirects data
  useEffect(() => {
    const fetchRedirects = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/redirect`,
          {
            credentials: "include",
            headers: {
              Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
            },
          }
        );
        const data = await response.json();
        if (data.success) {
          setRedirects(data.data);
        } else {
          toast.error("Failed to fetch redirects");
        }
      } catch (error) {
        toast.error("Error fetching redirects: " + error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRedirects();
  }, []);

  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle form submission (create or update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Determine URL and method based on edit or create action
      const url = selectedRedirect
        ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/redirect/${selectedRedirect.id}` // Use :id in URL
        : `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/redirect`;
      const method = selectedRedirect ? "PUT" : "POST";

      // Send the request to the backend
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
        },
        credentials: "include", // Include credentials for authentication
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok) {
        toast.success(
          selectedRedirect
            ? "Redirect updated successfully!"
            : "Redirect created successfully!"
        );

        setIsModalOpen(false);
        setSelectedRedirect(null);
        setFormData({ redirect_from: "", redirect_to: "" });

        // Refresh the redirects list
        fetchRedirects();
      } else {
        toast.error(result.err || "Something went wrong!");
      }
    } catch (error) {
      toast.error("Error submitting form: " + error.message);
    }
  };

  // Function to fetch and update the redirects list
  const fetchRedirects = async () => {
    try {
      const fetchResponse = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/redirect`,
        {
          credentials: "include",
          headers: {
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
        }
      );
      const fetchData = await fetchResponse.json();
      if (fetchData.success) {
        setRedirects(fetchData.data);
      } else {
        toast.error("Failed to fetch redirects");
      }
    } catch (error) {
      toast.error("Error fetching redirects: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle delete redirect
  const handleDelete = async () => {
    if (!selectedRedirect) return;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/redirect/${selectedRedirect.id}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success("Redirect deleted successfully!");
        setIsDeleteModalOpen(false);
        setSelectedRedirect(null);

        // Refresh the redirects list
        const fetchResponse = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/redirect`,
          {
            credentials: "include",
          }
        );
        const fetchData = await fetchResponse.json();
        if (fetchResponse.ok) {
          setRedirects(fetchData.data);
        }
      } else {
        toast.error(result.err || "Something went wrong!");
      }
    } catch (error) {
      toast.error("Error deleting redirect: " + error.message);
    }
  };

  // Open modal for editing
  const openEditModal = (redirect) => {
    setSelectedRedirect(redirect);
    setFormData({
      redirect_from: redirect.redirect_from,
      redirect_to: redirect.redirect_to,
    });
    setIsModalOpen(true);
  };

  // Open delete confirmation modal
  const openDeleteModal = (redirect) => {
    setSelectedRedirect(redirect);
    setIsDeleteModalOpen(true);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="p-8">
      <div className="mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">301 Redirects</h1>
          <button
            onClick={() => {
              setSelectedRedirect(null);
              setFormData({ redirect_from: "", redirect_to: "" });
              setIsModalOpen(true);
            }}
            className="inline-flex items-center px-4 py-2 bg-[#000] text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 gap-2 shadow-sm"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Add Redirect</span>
          </button>
        </div>

        <div className=" rounded-xl filter-box overflow-hidden border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  No.
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Redirect From
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Redirect To
                </th>
                <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {redirects.length > 0 ? (
                redirects.map((redirect, index) => (
                  <tr
                    key={redirect.id}
                    className="hover:bg-gray-50 transition-colors duration-150"
                  >
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4">
                      <a
                        href={redirect.redirect_from}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800"
                      >
                        {redirect.redirect_from}
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </td>
                    <td className="px-6 py-4">
                      <a
                        href={redirect.redirect_to}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800"
                      >
                        {redirect.redirect_to}
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3 justify-center">
                        <button
                          onClick={() => openEditModal(redirect)}
                          className="p-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg border border-gray-200 transition-colors"
                        >
                          <Pencil className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => openDeleteModal(redirect)}
                          className="p-2 text-red-600 hover:bg-red-200 rounded-lg border border-gray-200 transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="4"
                    className="px-6 py-4 text-center text-gray-600"
                  >
                    No redirects available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Add/Edit Modal */}
        {isModalOpen && (
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>
                  {selectedRedirect ? "Edit Redirect" : "Add New Redirect"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="redirect_from">Redirect From</Label>
                    <Input
                      id="redirect_from"
                      type="url"
                      name="redirect_from"
                      value={formData.redirect_from}
                      onChange={handleInputChange}
                      required
                      minLength="3"
                      placeholder="https://www.example.com/old-page"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="redirect_to">Redirect To</Label>
                    <Input
                      id="redirect_to"
                      type="url"
                      name="redirect_to"
                      value={formData.redirect_to}
                      onChange={handleInputChange}
                      required
                      minLength="3"
                      placeholder="https://www.example.com/new-page"
                    />
                  </div>
                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    {selectedRedirect ? "Update" : "Create"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}

        {/* Confirm Modal for Delete */}
        <ConfirmModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={handleDelete}
          title="Confirm Deletion"
          message={`Are you sure you want to delete this redirect: ${selectedRedirect?.redirect_from}?`}
        />
      </div>
    </div>
  );
}
