"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { PlusCircle, Pencil, Trash2 } from "lucide-react";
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

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  // Get unique categories from jobs
  const uniqueCategories = [
    ...new Set(jobs.flatMap(job => 
      job.categories?.map(cat => cat.name) || []
    ))
  ].filter(Boolean);
  
  // Get unique states from jobs
  const uniqueStates = [
    ...new Set(jobs.map((job) => job.State?.name).filter(Boolean)),
  ];

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch = job.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase()) || 
      job.company_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategoryFilter =
      filter === "all" || job.categories?.some(cat => cat.name === filter);
    return matchesSearch && matchesCategoryFilter;
  });

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await axios.get("http://localhost:5001/api/jobs/");
      
      // Access jobs from res.data.data.jobs
      const jobsData = res.data.data.jobs;
      
      // Sort jobs by posted_date (newest first)
      const sortedJobs = jobsData.sort((a, b) => 
        new Date(b.posted_date) - new Date(a.posted_date)
      );
      
      setJobs(sortedJobs);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
      setLoading(false);
    }
  };

  const handleDeleteClick = (id) => {
    setSelectedJobId(id);
    setIsModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      console.log("Selected Job ID:", selectedJobId);
      const res = await axios.put(
        `http://localhost:5001/api/jobs/soft/${selectedJobId}`
      );
      if (res.status === 200) {
        toast.success("Job hidden successfully");
        setIsModalOpen(false);
        setSelectedJobId(null);
        fetchJobs(); // Refresh list
      }
    } catch (error) {
      console.error("Error hiding job:", error);
      toast.error("Failed to hide job");
    }
  };

  return (
    <div className="p-8">
      <div className="mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Jobs</h1>
          <Link
            href="/admin/jobs/add"
            className="inline-flex items-center px-4 py-2 bg-[#000] text-white hover:text-[#000] rounded-lg hover:bg-[#ededed] transition-colors duration-200 gap-2 shadow-sm"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Add Job</span>
          </Link>
        </div>

        <div className="flex gap-4 mb-4">
          <Input
            placeholder="Search jobs..."
            className="bg-white max-w-xl"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="flex gap-4">
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-40 bg-white">
                <SelectValue placeholder="Filter by Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {uniqueCategories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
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
                    Job Title
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Company
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Posted Date
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredJobs.length > 0 ? (
                  filteredJobs.map((job) => (
                    <tr
                      key={job.id}
                      className="hover:bg-gray-50 transition-colors duration-150"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link
                          href={`/admin/jobs/${job.id}`}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          {job.title}
                        </Link>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {job.company_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {job.categories?.map(cat => cat.name).join(', ') || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {job.city?.name}, {job.state?.name || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {new Date(job.posted_date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center space-x-3">
                          <Link
                            href={`/admin/jobs/${job.id}`}
                            className="p-2 text-blue-600 bg-blue-100 hover:bg-blue-200 rounded-lg border border-blue-200 hover:border-blue-300 transition-colors duration-200"
                          >
                            <Pencil className="w-5 h-5" />
                          </Link>

                          <button
                            onClick={() => handleDeleteClick(job.id)}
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
        )}
      </div>

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        job={selectedJob}
      />
      <ConfirmModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedJobId(null);
        }}
        onConfirm={handleDeleteConfirm}
        message="Are you sure you want to hide this job?"
      />
    </div>
  );
}

export default Jobs;