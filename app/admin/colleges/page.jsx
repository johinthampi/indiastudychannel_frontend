"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { PlusCircle, Pencil, Trash2, Undo2 } from "lucide-react";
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
import axios from "axios";



function Colleges() {
  const [colleges, setColleges] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPageId, setSelectedPageId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  // Get unique states from colleges
  const uniqueStates = [
    ...new Set(colleges.map((college) => college.State?.name).filter(Boolean)),
  ];

  // const filteredColleges = colleges.filter((college) => {
  //   const matchesSearch = college.college_name
  //     .toLowerCase()
  //     .includes(searchQuery.toLowerCase());
  //   const matchesStateFilter =
  //     filter === "all" || college.State?.name === filter;
  //   return matchesSearch && matchesStateFilter;
  // });
  const filteredColleges = colleges.filter((college) => {
    const matchesSearch = college.college_name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesStateFilter =
      filter === "all" || college.State?.name === filter;
    return matchesSearch && matchesStateFilter && !college.is_hidden; // Ensure hidden colleges are excluded
  });

  useEffect(() => {
    fetchColleges();
  }, []);

  const fetchColleges = async () => {
    try {
      const res = await axios.get("http://localhost:5001/api/college");
      if (res.data.success) {
        setColleges(res.data.colleges);
      }
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch colleges:", err);
      toast.error("An error occurred while fetching colleges");
      setLoading(false);
    }
  };
  console.log(colleges);
  

  const handleDeleteClick = (id) => {
    setSelectedPageId(id);
    setIsModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      const res = await axios.delete(
        `http://localhost:5001/api/college/${selectedPageId}`
      );
      if (res.status === 200) {
        toast.success("College deleted successfully");
        setIsModalOpen(false);
        setSelectedPageId(null);
        fetchColleges();
      }
    } catch (error) {
      console.error("Error deleting college:", error);
      toast.error("Failed to delete college");
    }
  };

  // const handleRestore = async (id) => {
  //   try {
  //     const res = await axios.put(`http://localhost:5001/api/college/${id}/restore`);
  //     if (res.status === 200) {
  //       toast.success("College restored successfully");
  //       fetchColleges(); // refresh the list
  //     }
  //   } catch (error) {
  //     console.error("Error restoring college:", error);
  //     toast.error("Failed to restore college");
  //   }
  // };

  return (
    <div className="p-8">
      <div className="mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Colleges</h1>
          <Link
            href="/admin/colleges/add"
            className="inline-flex items-center px-4 py-2 bg-[#000] text-white hover:text-[#000] rounded-lg hover:bg-[#ededed] transition-colors duration-200 gap-2 shadow-sm"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Add College</span>
          </Link>
        </div>

        <div className="flex gap-4 mb-4">
          <Input
            placeholder="Search colleges..."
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
                <SelectItem key={state} value={state}>
                  {state}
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
                    College Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    City
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    State
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    University
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredColleges.length > 0 ? (
                  filteredColleges.map((college) => (
                    <tr
                      key={college.id}
                      className="hover:bg-gray-50 transition-colors duration-150"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link
                          href={`/admin/colleges/${college.id}`}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          {college.college_name}
                        </Link>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {college.city.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {college.state?.name || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {college.University?.name || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center space-x-3">
                          <Link
                            href={`/admin/colleges/${college.id}`}
                            className="p-2 text-blue-600 bg-blue-100 hover:bg-blue-200 rounded-lg border border-blue-200 hover:border-blue-300 transition-colors duration-200"
                          >
                            <Pencil className="w-5 h-5" />
                          </Link>

                          <button
                            onClick={() => handleDeleteClick(college.id)}
                            className="p-2 text-red-600 bg-red-100 hover:bg-red-200 rounded-lg border border-red-200 hover:border-red-300 transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                          {/* {college.is_hidden ? (
  <button
    onClick={() => handleRestore(college.id)}
    className="p-2 text-green-600 bg-green-100 hover:bg-green-200 rounded-lg border border-green-200 hover:border-green-300 transition-colors"
  >
    <Undo2 className="w-5 h-5" />
  </button>
) : (
  <button
    onClick={() => handleDeleteClick(college.id)}
    className="p-2 text-red-600 bg-red-100 hover:bg-red-200 rounded-lg border border-red-200 hover:border-red-300 transition-colors"
  >
    <Trash2 className="w-5 h-5" />
  </button>
)} */}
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
                      No colleges found.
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
          setSelectedPageId(null);
        }}
        onConfirm={handleDeleteConfirm}
        message="Are you sure you want to delete this college?"
      />
    </div>
  );
}

export default Colleges;
