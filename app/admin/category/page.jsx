"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { PlusCircle, Pencil, Trash2, ExternalLink } from "lucide-react";
import ConfirmModal from "@/components/ConfirmModal"; // Adjust the import path as needed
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

export default function CategoryPage() {
  const { data: session } = useSession();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");

  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/category`,
          {
            credentials: "include",
            headers: {
              Authorization: `Bearer ${session.accessToken}`,
            },
          }
        );
        if (!res.ok) throw new Error("Failed to fetch categories");
        const data = await res.json();
        setCategories(data);
      } catch (error) {
        console.error("Error fetching categories:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchCategories();
  }, []);

  const handleDeleteClick = (id) => {
    setSelectedCategoryId(id);
    setIsModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedCategoryId) return;

    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/category/${selectedCategoryId}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
        }
      );

      setCategories((prev) =>
        prev.filter((category) => category.id !== selectedCategoryId)
      );

      setIsModalOpen(false);
      toast.success("category deleted!");
    } catch (error) {
      console.error("Error deleting category:", error);
      toast.error("Error deleting category");
    }
  };

  // Filtered categories based on search input
  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="mx-auto">
        {/* Header Section */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Categories</h1>
          <Link
            href="/admin/category/create"
            className="inline-flex items-center px-4 py-2 bg-[#000] text-white rounded-lg hover:bg-[#ededed] hover:text-[#000] border border-[#ededed] transition-colors duration-200 gap-2 shadow-sm"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Add Category</span>
          </Link>
        </div>

        {/* Search and Filter Row */}
        <div className="flex items-center space-x-4 mb-6 ">
          <Input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full md:w-96"
          />

          <Select onValueChange={setSelectedFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Category Table */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="text-gray-600">Loading categories...</div>
          </div>
        ) : (
          <div className=" rounded-xl overflow-hidden filter-box ">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="">
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Slug
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className=" divide-y divide-gray-200">
                {filteredCategories.length > 0 ? (
                  filteredCategories.map((category) => (
                    <tr
                      key={category.id}
                      className="hover:bg-gray-50 transition-colors duration-150"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link
                          href={`https://swblogs.vercel.app/blogs/category/${category.id}/${category.slug}`}
                          className="flex items-center text-[#000] hover:text-[#3d3d3d] gap-1"
                          target="_blank"
                        >
                          {category.name}
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-md truncate">
                          {category.title}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-500 max-w-md truncate">
                          {category.slug}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center space-x-3">
                          <Link
                            href={`/admin/category/${category.id}`}
                            className="p-2 text-gray-700 bg-white hover:bg-gray-50 rounded-lg border border-blue-200 hover:border-blue-300 transition-colors duration-200"
                          >
                            <Pencil className="w-5 h-5" />
                          </Link>
                          <button
                            onClick={() => handleDeleteClick(category.id)}
                            className="p-2 text-red-600 bg-[#000] hover:bg-red-200 rounded-lg border border-red-200 hover:border-red-300 transition-colors duration-200"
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
                      className="px-6 py-12 text-center text-gray-500 text-sm"
                    >
                      No categories found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirm Modal */}
      <ConfirmModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        message="Are you sure you want to delete this category?"
      />
    </div>
  );
}
