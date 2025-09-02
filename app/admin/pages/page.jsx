"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { PlusCircle, Pencil, Trash2, FileText } from "lucide-react";
import ConfirmModal from "@/components/ConfirmModal";
import Sidebar from "@/components/Sidebar";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

export default function Pages() {
  const { data: session } = useSession();
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPageId, setSelectedPageId] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const filteredPages = pages.filter((page) => {
    return (
      page.page_name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      (filter === "all" ||
        (filter === "published" ? page.is_published : !page.is_published))
    );
  });

  useEffect(() => {
    async function fetchPages() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/pages`,
          {
            credentials: "include", // Include credentials in the request
            headers: {
              Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
            },
          }
        );
        const data = await res.json();
        if (data.success) {
          setPages(data.pages);
        }
      } catch (error) {
        console.error("Failed to fetch pages:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchPages();
  }, []);

  const handleDeleteClick = (id) => {
    setSelectedPageId(id);
    setIsModalOpen(true);
  };

  const handleMetaDataSave = async (metaData) => {
    if (!selectedBlog) return;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/pages/update/${selectedBlog.id}/meta`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`,
          },
          body: JSON.stringify(metaData),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Failed to update meta data: ${response.status} ${response.statusText}`
        );
      }

      const updatedPage = await response.json();
      toast.success("Meta data updated!");

      // Optionally, update the UI state if needed
      setPages((prevPages) =>
        prevPages.map((p) => (p.id === updatedPage.id ? updatedPage : p))
      );
    } catch (error) {
      toast.error(`Error updating meta data: ${error.message}`);
      console.error("Error saving meta data:", error);
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/pages/${selectedPageId}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
        }
      );

      if (res.ok) {
        setIsModalOpen(false);
        setSelectedPageId(null); // Reset the selected page ID
        location.reload(); // Reload the page to reflect the changes
      } else {
        console.error("Failed to delete the page");
        // Optionally, show an error toast or message to the user
      }
    } catch (error) {
      console.error("Error deleting page:", error);
      // Optionally, show an error toast or message to the user
    }
  };

  const handleTogglePublish = async (id, currentStatus) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/pages/${id}/publish`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
        }
      );

      if (res.ok) {
        const data = await res.json();
        const updatedPages = pages.map((page) =>
          page.id === id ? { ...page, is_published: data.is_published } : page
        );
        toast.success("updated page");
        setPages(updatedPages); // Update the pages state with the toggled status
      } else {
        console.error("Failed to toggle publish status");
      }
    } catch (error) {
      toast.error("error updating");
      console.error("Error toggling publish status:", error);
    }
  };

  return (
    <div className="p-8">
      <div className="mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Dynamic Pages</h1>
          <Link
            href="/admin/pages/create"
            className="inline-flex items-center px-4 py-2 bg-[#000] text-white hover:text-[#000] rounded-lg hover:bg-[#ededed] transition-colors duration-200 gap-2 shadow-sm"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Add Page</span>
          </Link>
        </div>

        <div className="flex gap-4 mb-4">
          <Input
            placeholder="Search pages..."
            className="bg-white max-w-xl"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-40 bg-white">
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="unpublished">Unpublished</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="text-gray-600">Loading...</div>
          </div>
        ) : (
          <div className="bg-white rounded-xl filter-box  overflow-hidden border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Page Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Published
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {pages.length > 0 ? (
                  pages.map((page) => (
                    <tr
                      key={page.id}
                      className="hover:bg-gray-50 transition-colors duration-150"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link
                          href={`/admin/pages/${page.id}`}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          {page.page_name}
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-md truncate">
                          {page.title}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() =>
                            handleTogglePublish(page.id, page.is_published)
                          }
                          className={`inline-flex items-center px-4 py-2 text-sm font-semibold text-white rounded-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                            page.is_published
                              ? "bg-green-500 hover:bg-green-600 focus:ring-green-400"
                              : "bg-red-500 hover:bg-red-600 focus:ring-red-400"
                          }`}
                        >
                          {page.is_published ? "Published" : "Unpublished"}
                        </button>
                      </td>

                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center space-x-3">
                          <button
                            className="p-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg border border-gray-200 transition-colors"
                            onClick={() => {
                              setSelectedBlog(page); // Fix: Set the correct page data
                              setIsSidebarOpen(true);
                            }}
                          >
                            <FileText className="w-5 h-5" />
                          </button>

                          <Link
                            href={`/admin/pages/${page.id}`}
                            className="p-2 text-blue-600 bg-blue-100 hover:bg-blue-200 rounded-lg border border-blue-200 hover:border-blue-300 transition-colors duration-200"
                          >
                            <Pencil className="w-5 h-5" />
                          </Link>

                          {!page.is_published && (
                            <button
                              onClick={() => handleDeleteClick(page.id)}
                              className="p-2 text-red-600 bg-red-100 hover:bg-red-200 rounded-lg border border-red-200 hover:border-red-300 transition-colors"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="4"
                      className="px-6 py-12 text-center text-gray-500 text-sm"
                    >
                      No dynamic pages found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Sidebar Component */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        blog={selectedBlog}
        onSave={handleMetaDataSave}
      />
      <ConfirmModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedPageId(null); // Reset the selected page ID when modal is closed
        }}
        onConfirm={handleDeleteConfirm}
        message="Are you sure you want to delete this page?"
      />
    </div>
  );
}
