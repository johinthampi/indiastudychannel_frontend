"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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

export default function ServicesPage() {
  const { data: session } = useSession();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("all");
  useEffect(() => {
    async function fetchServices() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/services`,
          {
            credentials: "include",
            headers: {
              Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
            },
          }
        );
        const data = await res.json();
        if (data.success) {
          setServices(data.data);
        }
      } catch (error) {
        console.error("Error fetching services:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchServices();
  }, []);

  const handleDeleteClick = (id) => {
    setSelectedServiceId(id);
    setIsModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/services/${selectedServiceId}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
        }
      );

      if (response.ok) {
        // Remove deleted service from state
        setServices((prevServices) =>
          prevServices.filter((service) => service.id !== selectedServiceId)
        );

        toast.success("Service deleted!");
        setIsModalOpen(false);
        setSelectedServiceId(null);
      } else {
        const errorData = await response.json();
        toast.error(errorData.err || "Failed to delete service");
      }
    } catch (error) {
      toast.error("Error deleting service");
      console.error("Error deleting service:", error);
    }
  };

  const handleMetaDataSave = async (metaData) => {
    if (!selectedBlog) return;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/services/update/${selectedServiceId}/meta`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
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

      toast.success("Meta data updated!");
    } catch (error) {
      toast.error(`Error updating meta data: ${error.message}`);
      console.error("Error saving meta data:", error);
    }
  };

  const toggleStatus = async (id, field, value) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/services/update/${id}/toggle-status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
          body: JSON.stringify({ field, value: !value }), // Toggle value
          credentials: "include",
        }
      );
      toast.success("Service updated!");

      if (res.ok) {
        setServices((prev) =>
          prev.map((service) =>
            service.id === id ? { ...service, [field]: !value } : service
          )
        );
      } else {
        console.error("Failed to update status");
        toast.error("Error updating service");
      }
    } catch (error) {
      toast.error("Error updating service");
      console.error("Error updating service status:", error);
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
          <h1 className="text-3xl font-bold text-gray-800">Service List</h1>
          <Link
            href="/admin/services/create"
            className="inline-flex items-center px-4 py-2 bg-[#000] text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 gap-2 shadow-sm"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Add Service</span>
          </Link>
        </div>

        <div className="flex gap-4 mb-4">
          <Input
            placeholder="Search services..."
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
                  Service Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Published
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Premium
                </th>
                <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {services.length > 0 ? (
                services.map((service) => (
                  <tr
                    key={service.id}
                    className="hover:bg-gray-50 transition-colors duration-150"
                  >
                    <td className="px-6 py-4">{service.service_name}</td>
                    <td className="px-6 py-4">{service.title}</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() =>
                          toggleStatus(
                            service.id,
                            "is_published",
                            service.is_published
                          )
                        }
                        className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                          service.is_published
                            ? "bg-green-500 text-white hover:bg-green-600 focus:ring-green-400"
                            : "bg-red-500 text-white hover:bg-red-600 focus:ring-red-400"
                        }`}
                      >
                        {service.is_published ? "Published" : "Unpublished"}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() =>
                          toggleStatus(service.id, "premium", service.premium)
                        }
                        className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                          service.premium
                            ? "bg-yellow-500 text-white hover:bg-yellow-600 focus:ring-yellow-400"
                            : "bg-gray-500 text-white hover:bg-gray-600 focus:ring-gray-400"
                        }`}
                      >
                        {service.premium ? "Premium" : "Standard"}
                      </button>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3 justify-center">
                        <button
                          className="p-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg border border-gray-200 transition-colors"
                          onClick={() => {
                            setSelectedBlog(service);
                            setSelectedServiceId(service.id);
                            setIsSidebarOpen(true);
                          }}
                        >
                          <FileText className="w-5 h-5" />
                        </button>
                        <Link
                          href={`/admin/services/${service.id}/edit`}
                          className="p-2 text-blue-600 bg-blue-100 hover:bg-blue-200 rounded-lg border border-blue-200 hover:border-blue-300 transition-colors duration-200"
                        >
                          <Pencil className="w-5 h-5" />
                        </Link>
                        {!service.is_published && (
                          <button
                            className="p-2 text-red-600 bg-red-100 hover:bg-red-200 rounded-lg border border-red-200 hover:border-red-300 transition-colors duration-200"
                            onClick={() => handleDeleteClick(service.id)}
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
                  <td colSpan="5" className="text-center py-4 text-gray-600">
                    No services available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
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
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Confirm Deletion"
        message="Are you sure you want to delete this service? "
      />
    </div>
  );
}
