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
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize] = useState(10);

  const filteredPages = pages.filter((page) => {
    return (
      page.heading?.toLowerCase().includes(searchQuery.toLowerCase()) &&
      (filter === "all" ||
        (filter === "published" ? page?.status : !page.status))
    );
  });

  useEffect(() => {
    async function fetchPages() {
      try {
        const statusParam = filter !== 'all' ? `&status=${filter === 'published'}` : '';
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/staticpage?page=${currentPage}&limit=${pageSize}${searchQuery ? `&query=${searchQuery}` : ''}${statusParam}`,
          {
            credentials: "include",
            headers: {
              Authorization: `Bearer ${session.accessToken}`,
            },
          }
        );
        
        const data = await res.json();
        setPages(data?.data || []);
        setTotalPages(data?.pagination?.totalPages || 1);
      } catch (error) {
        console.error("Failed to fetch pages:", error);
        toast.error("Failed to fetch pages");
      } finally {
        setLoading(false);
      }
    }
    fetchPages();
  }, [currentPage, searchQuery, pageSize, session?.accessToken, filter]);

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
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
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
        prevPages?.map((p) => (p.id === updatedPage.id ? updatedPage : p))
      );
    } catch (error) {
      toast.error(`Error updating meta data: ${error.message}`);
      console.error("Error saving meta data:", error);
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/staticpage/${selectedPageId}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
        }
      );

      if (res.ok) {
        toast.success("Page deleted successfully");
        setPages((prevPages) => prevPages.filter((page) => page.id !== selectedPageId));
        setIsModalOpen(false);
        setSelectedPageId(null);
      } else {
        const error = await res.json();
        toast.error(error.message || "Failed to delete the page");
      }
    } catch (error) {
      console.error("Error deleting page:", error);
      toast.error("Error deleting page");
    }
  };

  const handleTogglePublish = async (id, currentStatus) => {
    try {
      // Optimistically update UI
      setPages(prevPages => 
        prevPages?.map(page => 
          page.id === id ? { ...page, status: !currentStatus } : page
        )
      );
      
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/staticpage/${id}/status`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
          body: JSON.stringify({ status: currentStatus }),
        }
      );

      if (!res.ok) {
        // Revert if API call fails
        setPages(prevPages => 
          prevPages?.map(page => 
            page.id === id ? { ...page, status: currentStatus } : page
          )
        );
        throw new Error("Failed to toggle status");
      }
      
      const data = await res.json();
      toast.success(`Page ${data.status ? "published" : "unpublished"} successfully`);
    } catch (error) {
      toast.error(error.message || "Error updating status");
      console.error("Error toggling publish status:", error);
    }
  };

  return (
    <div className="p-8">
      <div className="mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Static Pages</h1>
          <Link
            href="/admin/staticpages/create"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 gap-2 shadow-sm"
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
          <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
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
                {pages?.length > 0 ? (
                  pages?.map((page) => (
                    <tr
                      key={page.id}
                      className="hover:bg-gray-50 transition-colors duration-150"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link
                          href={`/admin/staticpages/${page?.slug}`}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          {page?.heading}
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-md truncate">
                          {page?.title||page?.name}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() =>
                            handleTogglePublish(page.slug, page?.status)
                          }
                          className={`inline-flex items-center px-4 py-2 text-sm font-semibold text-white rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                            page?.status
                              ? "bg-green-500 hover:bg-green-600 focus:ring-green-400"
                              : "bg-red-500 hover:bg-red-600 focus:ring-red-400"
                          }`}
                        >
                          {page?.status ? "Published" : "Unpublished"}
                        </button>
                      </td>

                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center space-x-3">
                          <button
                            className="p-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors duration-200"
                            onClick={() => {
                              setSelectedBlog(page); // Fix: Set the correct page data
                              setIsSidebarOpen(true);
                            }}
                          >
                            <FileText className="w-5 h-5" />
                          </button>
                          <Link
                            href={`/admin/staticpages/update/${page?.slug}`}
                            className="p-2 text-blue-600 bg-blue-100 hover:bg-blue-200 rounded-lg border border-blue-200 hover:border-blue-300 transition-colors duration-200"
                          >
                            <Pencil className="w-5 h-5" />
                          </Link>
                          {!page?.status && (
                            <button
                              onClick={() => handleDeleteClick(page.id)}
                              className="p-2 text-red-600 bg-red-100 hover:bg-red-200 rounded-lg border border-red-200 hover:border-red-300 transition-colors duration-200"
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
                      No Static Pages Found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {/* Sidebar Component */}
      {/* Pagination Controls */}
      <div className="flex items-center justify-between px-4 py-3 sm:px-6 bg-white border-t">
        <div className="flex flex-1 justify-between sm:hidden">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Previous
          </button>
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Next
          </button>
        </div>
        <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-gray-700">
              Page <span className="font-medium">{currentPage}</span> of{' '}
              <span className="font-medium">{totalPages}</span>
            </p>
          </div>
          <div>
            <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50"
              >
                <span className="sr-only">Previous</span>
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
                </svg>
              </button>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50"
              >
                <span className="sr-only">Next</span>
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                </svg>
              </button>
            </nav>
          </div>
        </div>
      </div>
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
