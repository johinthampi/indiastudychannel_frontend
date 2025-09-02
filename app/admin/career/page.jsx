"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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

export default function CareerPage() {
  const { data: session } = useSession();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/career`,
          {
            credentials: "include",
            headers: {
              Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
            },
          }
        );
        const data = await response.json();
        if (data.success) {
          setJobs(data.jobs);
        } else {
          console.error("Failed to fetch jobs");
        }
      } catch (error) {
        console.error("Error fetching jobs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const handleDeleteClick = (id) => {
    setSelectedJobId(id);
    setIsModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      // Send DELETE request to backend
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/career/${selectedJobId}/delete`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
        }
      );

      if (response.ok) {
        toast.success("Job successfully deleted!");

        // Remove deleted job from the local state
        setJobs((prevJobs) =>
          prevJobs.filter((job) => job.id !== selectedJobId)
        );

        setIsModalOpen(false);
        setSelectedJobId(null);
      } else {
        const errorData = await response.json();
        toast.error(errorData.err || "Failed to delete job");
      }
    } catch (error) {
      console.error("Error deleting job:", error);
      toast.error("An error occurred while deleting the job");
    }
  };

  const formatDateString = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are zero-indexed
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const toggleActiveStatus = async (id, active) => {
    try {
      const response = await fetch(
        `${
          process.env.NEXT_PUBLIC_BACKEND_URL
        }/admin/career/update/toggle-active?id=${id}&active=${!active}`,
        {
          method: "PUT", // Make sure the request method matches the backend
          credentials: "include", // Include credentials for authentication
          headers: {
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
        }
      );

      const data = await response.json();

      if (data.msg) {
        // Successfully updated the job status
        setJobs((prevJobs) =>
          prevJobs.map((job) =>
            job.id === id ? { ...job, active: !active } : job
          )
        );

        toast.success("Updated career!");
      } else {
        console.error("Failed to toggle active status");
      }
    } catch (error) {
      toast.error("Error updating status: " + error.message);
      console.error("Error toggling active status:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Career List</h1>
          <Link
            href="/admin/career/create"
            className="inline-flex items-center px-4 py-2 bg-[#000] text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 gap-2 shadow-sm"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Add Job</span>
          </Link>
        </div>

        <div className="flex gap-4 mb-4">
          <Input
            placeholder="Search career..."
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

        <div className="bg-white rounded-xl filter-box overflow-hidden border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Salary
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Date
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Expiry Date
                </th>
                <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {jobs.length > 0 ? (
                jobs.map((job) => (
                  <tr
                    key={job.id}
                    className="hover:bg-gray-50 transition-colors duration-150"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link
                        href="#"
                        className="text-blue-600 hover:text-blue-800"
                      >
                        {job.title}
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      {job.salary ? (
                        <span className="text-gray-900">₹{job.salary}</span>
                      ) : (
                        <span className="text-gray-400">Not specified</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleActiveStatus(job.id, job.active)}
                        className={`inline-flex items-center px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                          job.active
                            ? "bg-green-500 text-white hover:bg-green-600 focus:ring-green-400"
                            : "bg-red-500 text-white hover:bg-red-600 focus:ring-red-400"
                        }`}
                      >
                        {job.active ? "Active" : "Inactive"}
                      </button>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-900">
                      {formatDateString(job.last_date)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {formatDateString(job.expiry_date)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center space-x-3">
                        <Link
                          href={`/admin/career/${job.id}`}
                          className="p-2 text-blue-600 bg-blue-100 hover:bg-blue-200 rounded-lg border border-blue-200 hover:border-blue-300 transition-colors duration-200"
                        >
                          <Pencil className="w-5 h-5" />
                        </Link>
                        <button
                          onClick={() => handleDeleteClick(job.id)}
                          className="p-2 text-red-600 bg-red-100 hover:bg-red-200 rounded-lg border border-red-200 hover:border-red-300 transition-colors duration-200"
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
                    colSpan="6"
                    className="px-6 py-12 text-center text-gray-500 text-sm"
                  >
                    No jobs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedJobId(null);
        }}
        onConfirm={handleDeleteConfirm}
        message="Are you sure you want to delete this job posting?"
      />
    </div>
  );
}
