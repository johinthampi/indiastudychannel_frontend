"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  Copy,
  MessageSquare,
  Edit,
  Trash,
  Filter,
  X,
  Plus,
  Eye,
  FileText,
} from "lucide-react";
import ConfirmModal from "@/components/ConfirmModal";
import toast from "react-hot-toast";
import { updateBlog, updateBlogMeta } from "@/utils/api";
import Sidebar from "@/components/Sidebar";
import PlaceHolder from '@/public/blog_placeholder.webp'


const BlogsPage = () => {
  const { data: session } = useSession();
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    publish: false,
    premium: false,
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch blogs whenever page, filters, or searchQuery changes
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchBlogs();
    }, 500); // Debounce for 500ms

    return () => clearTimeout(delayDebounceFn); // Cleanup timeout
  }, [page, filters, searchQuery]);

  useEffect(() => {
    fetchBlogs();
  }, [page, filters, session, searchQuery]);

  const handleDeleteClick = (blog) => {
    setSelectedBlog(blog); // Store the blog data
    setIsModalOpen(true); // Open the modal
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedBlog(null);
  };

  const handleConfirmDelete = async () => {
    if (!selectedBlog || !session) {
      console.log("Missing selectedBlog or session:", {
        selectedBlog,
        session,
      });
      toast.error("Cannot delete: No blog selected or session not loaded");
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/blogs/delete/${selectedBlog.id}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json", // Optional, for consistency
            Authorization: `Bearer ${session.accessToken}`,
          },
          credentials: "include",
        }
      );

      // Read response body once
      const responseBody = await response.text(); // Use text() first to inspect raw response
      console.log("Raw Response Body:", responseBody);

      if (!response.ok) {
        let errorData;
        try {
          errorData = JSON.parse(responseBody); // Parse JSON manually
        } catch (jsonError) {
          console.error("Failed to parse response as JSON:", responseBody);
          throw new Error(`Failed to delete blog (Status: ${response.status})`);
        }
        console.error("Delete Response Error:", errorData);
        throw new Error(
          errorData.err || `Failed to delete blog (Status: ${response.status})`
        );
      }

      const result = JSON.parse(responseBody); // Parse successful response
      console.log("Delete Success Response:", result);

      toast.success("Blog deleted successfully!");
      await fetchBlogs(); // Refresh blog list
    } catch (error) {
      console.error("Error deleting blog:", error.message);
      toast.error(error.message);
    }

    handleCloseModal();
  };

  const fetchBlogs = async () => {
    if (!session) return; // Wait for session to load

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/blogs?page=${page}&publish=${filters.publish}&premium=${filters.premium}&query=${searchQuery}`,
        {
          method: "GET", // Explicitly specify method (optional, GET is default)
          headers: {
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
          credentials: "include", // Optional: include cookies if still needed
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.err || "Failed to fetch blogs");
      }

      const data = await response.json();
      console.log("Fetched Blogs Data:", data); // Debug response

      setBlogs(data?.data || []);
      setCategories(data?.categories || []);
      setTotalPages(data?.query?.totalPages || 1);
    } catch (error) {
      console.error("Error fetching blogs:", error);
    }
  };

  const handleFilterChange = (filter) => {
    setFilters((prevFilters) => ({
      ...prevFilters,
      [filter]: !prevFilters[filter],
    }));
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const handleUpdateBlog = async (blogId, data) => {
    const response = await updateBlog(blogId, data, session.accessToken);

    if (response && response.message === "Blog updated successfully") {
      toast.success("Blog updated!");
      setBlogs((prevBlogs) =>
        prevBlogs.map((blog) =>
          blog.id === blogId ? { ...blog, ...data } : blog
        )
      );
    } else {
      toast.error("Failed to update blog");
    }
  };

  const handleCopyTitle = (title) => {
    navigator.clipboard
      .writeText(title)
      .then(() => {
        toast.success(`Copied: "${title}"`);
      })
      .catch(() => {
        toast.error("Failed to copy title!");
      });
  };

  const handleMetaDataSave = async (metaData) => {
    if (!selectedBlog) return;

    try {
      const response = await updateBlogMeta(
        selectedBlog.id,
        metaData,
        session.accessToken
      );

      if (
        response &&
        response.message === "Blog metadata updated successfully"
      ) {
        toast.success("Meta data updated!");
        fetchBlogs(); // Refresh the list of blogs
      } else {
        toast.error("Failed to update meta data");
      }
    } catch (error) {
      console.error("Error updating meta data:", error);
      toast.error("Error updating meta data");
    }
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  return (
    <div className=" mx-auto  ">
      <div className="bg-white filter-box rounded-lg">
        <div className="p-6">
          {/* Header Section */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <h1 className="text-2xl font-bold text-gray-900">
              Blog Management
            </h1>

            <div className="flex flex-wrap items-center gap-3 custom-search">
              {/* Search Input */}
              <input
                type="text"
                placeholder="Search blogs..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {/* Filter Buttons */}
              <div className="flex flex-wrap gap-3">
                <label className="inline-flex items-center px-3 py-2 bg-blue-50 rounded-md border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.publish}
                    onChange={() => handleFilterChange("publish")}
                    className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm font-medium text-blue-700">
                    Published
                  </span>
                </label>

                <label className="inline-flex items-center px-3 py-2 bg-blue-50 rounded-md border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.premium}
                    onChange={() => handleFilterChange("premium")}
                    className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm font-medium text-blue-700">
                    Premium
                  </span>
                </label>

                <button
                  onClick={fetchBlogs}
                  className="inline-flex items-center px-4 py-2 bg-[#000] text-white text-sm font-medium rounded-md hover:bg-[#ededed] border-[#ededed] border-[1px] hover:text-[#000] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                >
                  <Filter className="w-4 h-4 mr-2" />
                  Apply Filters
                </button>

                <button
                  onClick={() => setFilters({ publish: false, premium: false })}
                  className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
                >
                  <X className="w-4 h-4 mr-2" />
                  Clear
                </button>
              </div>

              <Link
                href="/admin/dashboard/blogs/create"
                className="inline-flex items-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Blog
              </Link>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="">
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Banner
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Title
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Type
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Category
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Status
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Access
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className=" divide-y divide-gray-200">
                {blogs?.map((blog) => (
                  <tr
                    key={blog.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                     
                      <img
                        src={`${blog.banner?.path?`${process.env.NEXT_PUBLIC_BACKEND_URL}${blog.banner?.path}`:'/blog_placeholder.webp'}`}
                        alt={blog.banner?.originalname}
                        className="h-20 w-32 object-cover rounded-md"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        href={`https://swblogs.vercel.app/blogs/${blog.id}`}
                        target="_blank"
                        className="text-sm text-gray-900 hover:text-blue-600 transition-colors line-clamp-2"
                      >
                        {blog.title}
                      </Link>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => {
                          const types = [
                            "banner",
                            "featured",
                            "standard",
                            "none",
                          ];
                          const currentIndex = types.indexOf(blog.type);
                          const nextType =
                            types[(currentIndex + 1) % types.length]; // Get the next type in the sequence

                          handleUpdateBlog(blog.id, { type: nextType });
                        }}
                        className={`px-3 py-1 rounded ${
                          blog.type === "banner"
                            ? "bg-blue-500 text-white"
                            : blog.type === "featured"
                            ? "bg-emerald-500 text-white"
                            : blog.type === "standard"
                            ? "bg-pink-500 text-white"
                            : "bg-gray-500 text-white"
                        }`}
                      >
                        {blog.type.charAt(0).toUpperCase() + blog.type.slice(1)}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        className="inline-flex items-center px-3 py-1 border border-blue-200 bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100 transition-colors"
                        data-id={blog.id}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </button>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() =>
                          handleUpdateBlog(blog.id, {
                            is_published: !blog.is_published,
                          })
                        }
                        className={`px-3 py-1 text-sm font-medium text-white rounded-md ${
                          blog.is_published ? "bg-green-500" : "bg-red-500"
                        }`}
                      >
                        {blog.is_published ? "Published" : "Unpublished"}
                      </button>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() =>
                          handleUpdateBlog(blog.id, { premium: !blog.premium })
                        }
                        className={`px-3 py-1 text-sm font-medium text-white rounded-md ${
                          blog.premium ? "bg-yellow-500 " : "bg-gray-500"
                        }`}
                      >
                        {blog.premium ? "Premium" : "Standard"}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <button
                          className="p-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg border border-gray-200 transition-colors"
                          data-title={blog.title}
                          data-id={blog.id}
                          onClick={() => handleCopyTitle(blog.title)}
                        >
                          <Copy className="w-5 h-5" />
                        </button>

                        <button
                          className="p-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg border border-gray-200 transition-colors"
                          onClick={() => {
                            setSelectedBlog(blog);
                            setIsSidebarOpen(true);
                          }}
                        >
                          <FileText className="w-5 h-5" />
                        </button>

                        <Link
                          href={`/admin/dashboard/blogs/comments/${blog.id}`}
                          className="p-2 mr-1 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg border border-gray-200 transition-colors relative"
                        >
                          <MessageSquare className="w-5 h-5" />
                          {blog.comments?.length > 0 && (
                            <span className="absolute -top-1 -right-0 bg-red-600 text-white text-xs font-semibold rounded-full w-5 h-5 flex items-center justify-center transform translate-x-1/2 -translate-y-1/2">
                              {blog.comments.length}
                            </span>
                          )}
                        </Link>

                        <Link
                          href={`/admin/dashboard/blogs/update/${blog.id}`}
                          className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors"
                        >
                          <Edit className="w-5 h-5" />
                        </Link>

                        {!blog.is_published && (
                          <button
                            data-id={blog.id}
                            data-title={blog.title}
                            className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg border border-red-200 transition-colors"
                            onClick={() => handleDeleteClick(blog)}
                          >
                            <Trash className="w-5 h-5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 sm:px-6 mt-4">
            <div className="flex justify-between flex-1 sm:hidden">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages}
                className="relative ml-3 inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
            <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing page <span className="font-medium">{page}</span> of{" "}
                  <span className="font-medium">{totalPages}</span>
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <button
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page <= 1}
                    className="relative inline-flex items-center px-4 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page >= totalPages}
                    className="relative inline-flex items-center px-4 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar Component */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        blog={selectedBlog}
        onSave={handleMetaDataSave}
      />
      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onConfirm={handleConfirmDelete}
        message={`Are you sure you want to delete "${selectedBlog?.title}"?`}
      />
    </div>
  );
};

export default BlogsPage;
