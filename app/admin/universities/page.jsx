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
import axios from "axios";

function University() {
  const [universities, setUniversities] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPageId, setSelectedPageId] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  // Get unique states from universities
  const uniqueStates = [
    ...new Map(
      universities
        .map((uni) => uni.State)
        .filter(Boolean)
        .map((state) => [state.id, state])
    ).values(),
  ];

  const filteredUniversities = universities.filter((university) => {
    const matchesSearch = university.university_name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesStateFilter =
      filter === "all" || university.State?.name === filter;
    return matchesSearch && matchesStateFilter;
  });

  useEffect(() => {
    fetchUniversities();
  }, []);

  const fetchUniversities = async () => {
    try {
      const res = await axios.get("http://localhost:5001/api/universities/");
      setUniversities(res.data.universities);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch universities:", err);
      setLoading(false);
    }
  };

  const handleDeleteClick = (id) => {
    setSelectedPageId(id);
    setIsModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      const res = await axios.put(
        `http://localhost:5001/api/universities/hide/${selectedPageId}`
      );
      if (res.status === 200) {
        toast.success("University hidden successfully");
        setIsModalOpen(false);
        setSelectedPageId(null);
        fetchUniversities(); // Refresh list
      }
    } catch (error) {
      console.error("Error hiding university:", error);
      toast.error("Failed to hide university");
    }
  };

  
  

  return (
    <div className="p-8">
      <div className="mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Universities</h1>
          <Link
            href="/admin/universities/add"
            className="inline-flex items-center px-4 py-2 bg-[#000] text-white hover:text-[#000] rounded-lg hover:bg-[#ededed] transition-colors duration-200 gap-2 shadow-sm"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Add University</span>
          </Link>
        </div>

        <div className="flex gap-4 mb-4">
          <Input
            placeholder="Search universities..."
            className="bg-white max-w-xl"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-40 bg-white">
              <SelectValue placeholder="Filter by State" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All States</SelectItem>
              {uniqueStates.map((state) => (
                <SelectItem value={state.name} key={state.id}>
                  {state.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="text-gray-600">Loading...</div>
          </div>
        ) : (
          <div className="bg-white rounded-xl filter-box overflow-hidden border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Universities Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    City
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    State
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Country
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUniversities.length > 0 ? (
                  filteredUniversities.map((university) => (
                    <tr
                      key={university.id}
                      className="hover:bg-gray-50 transition-colors duration-150"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link
                          href={`/admin/universities/${university.id}`}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          {university.university_name}
                        </Link>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {university.city?.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {university.State?.name || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {university.country?.name|| "N/A"}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center space-x-3">
                          {/* <button
                            className="p-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg border border-gray-200 transition-colors"
                            onClick={() => {
                              setSelectedBlog(university);
                              setIsSidebarOpen(true);
                            }}
                          >
                            <FileText className="w-5 h-5" />
                          </button> */}

                          <Link
                            href={`/admin/universities/${university.id}`}
                            className="p-2 text-blue-600 bg-blue-100 hover:bg-blue-200 rounded-lg border border-blue-200 hover:border-blue-300 transition-colors duration-200"
                          >
                            <Pencil className="w-5 h-5" />
                          </Link>

                          <button
                            onClick={() => handleDeleteClick(university.id)}
                            className="p-2 text-red-600 bg-red-100 hover:bg-red-200 rounded-lg border border-red-200 hover:border-red-300 transition-colors"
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
                      No universities found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        blog={selectedBlog}
      />
      <ConfirmModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedPageId(null);
        }}
        onConfirm={handleDeleteConfirm}
        message="Are you sure you want to delete this university?"
      />
    </div>
  );
}

export default University;
