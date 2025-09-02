"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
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

function Courses() {
  const [courses, setCourses] = useState([]);
  const [courseTypes, setCourseTypes] = useState([]);
  const [courseLevels, setCourseLevels] = useState([]);
  const [courseStreams, setCourseStreams] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState({
    type: "all",
    level: "all",
    stream: "all",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
    fetchCourseTypes();
    fetchCourseLevels();
    fetchCourseStreams();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get("http://localhost:5001/api/courses");
      setCourses(response.data.courses || []);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching courses:", error);
      toast.error("Failed to fetch courses");
      setLoading(false);
    }
  };

  const fetchCourseTypes = async () => {
    try {
      const response = await axios.get("http://localhost:5001/api/coursetypes");
      console.log("Course Types Response:", response.data);
      setCourseTypes(response.data.courseTypes || []);
    } catch (error) {
      console.error("Error fetching course types:", error);
      setCourseTypes([]);
    }
  };

  const fetchCourseLevels = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5001/api/courselevels"
      );
      setCourseLevels(response.data.courseLevels || []);
    } catch (error) {
      console.error("Error fetching course levels:", error);
      setCourseLevels([]);
    }
  };

  const fetchCourseStreams = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5001/api/coursestreams"
      );
      setCourseStreams(response.data.streams || []);
    } catch (error) {
      console.error("Error fetching course streams:", error);
      setCourseStreams([]);
    }
  };

  const handleDeleteClick = (id) => {
    setSelectedCourseId(id);
    setIsModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      const res = await axios.delete(
        `http://localhost:5001/api/courses/${selectedCourseId}`
      );
      if (res.status === 200) {
        toast.success("Course deleted successfully");
        setIsModalOpen(false);
        setSelectedCourseId(null);
        fetchCourses();
      }
    } catch (error) {
      console.error("Error deleting course:", error);
      toast.error("Failed to delete course");
    }
  };

  const filteredCourses = courses.filter((course) => {
    const matchesSearch = course.Course_Name?.toLowerCase().includes(
      searchQuery.toLowerCase()
    );
    const matchesType =
      filter.type === "all" || course.CourseType_Id?.toString() === filter.type;
    const matchesLevel =
      filter.level === "all" ||
      course.Course_Level_Id?.toString() === filter.level;
    const matchesStream =
      filter.stream === "all" ||
      course.CourseStreamId?.toString() === filter.stream;
    return matchesSearch && matchesType && matchesLevel && matchesStream;
  });

  return (
    <div className="p-8">
      <div className="mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Courses</h1>
          <Link
            href="/admin/courses/add"
            className="inline-flex items-center px-4 py-2 bg-[#000] text-white hover:text-[#000] rounded-lg hover:bg-[#ededed] transition-colors duration-200 gap-2 shadow-sm"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Add Course</span>
          </Link>
        </div>

        <div className="flex gap-4 mb-4 flex-wrap">
          <Input
            placeholder="Search courses..."
            className="bg-white max-w-xl"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Select
            value={filter.type}
            onValueChange={(value) => setFilter({ ...filter, type: value })}
          >
            <SelectTrigger className="w-40 bg-white">
              <SelectValue placeholder="Course Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {courseTypes.map((type) => (
                <SelectItem key={type.id} value={type.id.toString()}>
                  {type.CourseType}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filter.level}
            onValueChange={(value) => setFilter({ ...filter, level: value })}
          >
            <SelectTrigger className="w-40 bg-white">
              <SelectValue placeholder="Course Level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              {courseLevels.map((level) => (
                <SelectItem key={level.id} value={level.id.toString()}>
                  {level.Course_Level_Name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filter.stream}
            onValueChange={(value) => setFilter({ ...filter, stream: value })}
          >
            <SelectTrigger className="w-40 bg-white">
              <SelectValue placeholder="Course Stream" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Streams</SelectItem>
              {courseStreams.map((stream) => (
                <SelectItem key={stream.id} value={stream.id.toString()}>
                  {stream.StreamName}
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
                    Course Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Level
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredCourses.length > 0 ? (
                  filteredCourses.map((course) => (
                    <tr
                      key={course.id}
                      className="hover:bg-gray-50 transition-colors duration-150"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link
                          href={`/admin/courses/${course.id}`}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          {course.Course_Name}
                        </Link>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {course.Duration}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {courseLevels.find(
                          (level) => level.id === course.Course_Level_Id
                        )?.Course_Level_Name || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {courseTypes.find(
                          (type) => type.id === course.CourseType_Id
                        )?.CourseType || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-xs ${
                            course.Status === "active"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {course.Status || "N/A"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center space-x-3">
                          <Link
                            href={`/admin/courses/${course.id}`}
                            className="p-2 text-blue-600 bg-blue-100 hover:bg-blue-200 rounded-lg border border-blue-200 hover:border-blue-300 transition-colors duration-200"
                          >
                            <Pencil className="w-5 h-5" />
                          </Link>

                          <button
                            onClick={() => handleDeleteClick(course.id)}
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
                      No courses found.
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
          setSelectedCourseId(null);
        }}
        onConfirm={handleDeleteConfirm}
        message="Are you sure you want to delete this course?"
      />
    </div>
  );
}

export default Courses;
