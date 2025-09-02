"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { PlusCircle, Pencil, Trash2 } from "lucide-react";
import ConfirmModal from "@/components/ConfirmModal";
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

const ForumsPage = () => {
  const { data: session } = useSession();
  const [forums, setForums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedForumId, setSelectedForumId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const fetchForums = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/forums`,
          {
            credentials: "include",
            headers: {
              Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
            },
          }
        ); // Adjust API URL
        const data = await res.json();
        console.log(data);
        setForums(data.forums);
      } catch (error) {
        console.error("Error fetching forums:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchForums();
  }, []);

  const handleDeleteClick = (id) => {
    setSelectedForumId(id);
    setIsModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      // Make a DELETE request to the backend to delete the forum
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/forums/delete/${selectedForumId}`,
        {
          method: "GET",
          credentials: "include", // Include credentials if necessary
          headers: {
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
        }
      );

      const result = await response.json();

      if (response.ok) {
        // Successfully deleted the forum
        toast.success("Forum deleted successfully!");

        // Update the local state to remove the deleted forum
        setForums((prevForums) =>
          prevForums.filter((forum) => forum.id !== selectedForumId)
        );

        // Close the modal and reset the selected forum ID
        setIsModalOpen(false);
        setSelectedForumId(null);
      } else {
        // Handle errors if any
        toast.error(result.err || "Error deleting forum");
      }
    } catch (error) {
      // Handle any other errors
      toast.error("Error deleting forum: " + error.message);
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    const statuses = ["not-reviewed", "approved", "on-hold", "rejected"];
    const currentIndex = statuses.indexOf(currentStatus);
    const newStatus = statuses[(currentIndex + 1) % statuses.length]; // Get next status in cycle

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/update/forums/status/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
          credentials: "include",
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const result = await res.json();
      if (res.ok) {
        toast.success(`Status updated to ${newStatus}`);

        // Update forum state to reflect the new status
        setForums((prevForums) =>
          prevForums.map((forum) =>
            forum.id === id ? { ...forum, status: newStatus } : forum
          )
        );
      } else {
        toast.error(result.err || "Failed to update status");
      }
    } catch (error) {
      toast.error("Error updating status: " + error.message);
    }
  };

  return (
    <div className="p-8">
      <div className="mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Forums List</h1>
          <Link
            href="/admin/dashboard/forums/create"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 gap-2 shadow-sm"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Add Forum</span>
          </Link>
        </div>

        <div className="flex gap-4 mb-4">
          <Input
            placeholder="Search forum..."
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
                    Title
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Posted By
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Posted Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {forums?.length > 0 ? (
                  forums.map((forum) => (
                    <tr
                      key={forum.id}
                      className="hover:bg-gray-50 transition-colors duration-150"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link
                          href={`/dashboard/forums/${forum.id}`}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          {forum.title}
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <Link
                          href={`/dashboard/users/${forum.forum_user?.id}`}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          {forum.forum_user?.name || "Unknown"}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {new Date(forum.createdAt).toLocaleDateString("en-GB")}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => toggleStatus(forum.id, forum.status)}
                          className={`px-4 py-2 text-sm font-medium rounded-lg shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2
      ${
        forum.status === "not-reviewed"
          ? "bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-400"
          : forum.status === "approved"
          ? "bg-green-500 text-white hover:bg-green-600 focus:ring-green-400"
          : forum.status === "on-hold"
          ? "bg-yellow-400 text-white hover:bg-yellow-500 focus:ring-yellow-500"
          : forum.status === "rejected"
          ? "bg-red-500 text-white hover:bg-red-600 focus:ring-red-400"
          : "bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-400"
      }`}
                        >
                          {forum.status
                            .replace(/-/g, " ")
                            .replace(/\b\w/g, (char) => char.toUpperCase())}
                        </button>
                      </td>

                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center space-x-3">
                          <Link
                            href={`/admin/dashboard/forums/update/${forum.id}`}
                            className="p-2 text-blue-600 bg-blue-100 hover:bg-blue-200 rounded-lg border border-blue-200 hover:border-blue-300 transition-colors duration-200"
                          >
                            <Pencil className="w-5 h-5" />
                          </Link>
                          {!forum.published && (
                            <button
                              onClick={() => handleDeleteClick(forum.id)}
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
                      colSpan="5"
                      className="px-6 py-12 text-center text-gray-500 text-sm"
                    >
                      No forums found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedForumId(null);
        }}
        onConfirm={handleDeleteConfirm}
        message="Are you sure you want to delete this forum?"
      />
    </div>
  );
};

export default ForumsPage;
