"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pencil, Trash2 } from "lucide-react";
import AddCourseLevel from "./components/AddCourseLevel";
import EditCourseLevel from "./components/EditCourseLevel";

export default function CourseLevel() {
  const [courseLevels, setCourseLevels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCourseLevel, setEditingCourseLevel] = useState(null);

  useEffect(() => {
    fetchCourseLevels();
  }, []);

  const fetchCourseLevels = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5001/api/courselevels"
      );
      setCourseLevels(response.data.courseLevels);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching course levels:", error);
      toast.error("Failed to fetch course levels");
      setLoading(false);
    }
  };

  const handleEditClick = (courseLevel) => {
    setEditingCourseLevel(courseLevel);
    setIsEditDialogOpen(true);
  };

  const handleDeleteCourseLevel = async (id) => {
    if (window.confirm("Are you sure you want to delete this course level?")) {
      try {
        const response = await axios.delete(
          `http://localhost:5001/api/courselevels/${id}`
        );
        if (response.status === 200) {
          toast.success("Course level deleted successfully");
          fetchCourseLevels();
        }
      } catch (error) {
        console.error("Error deleting course level:", error);
        toast.error("Failed to delete course level");
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Course Levels</h1>
        <AddCourseLevel onSuccess={fetchCourseLevels} />
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Level Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {courseLevels.map((courseLevel) => (
              <TableRow key={courseLevel.id}>
                <TableCell>{courseLevel.id}</TableCell>
                <TableCell>{courseLevel.Course_Level_Name}</TableCell>
                <TableCell>
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      courseLevel.Is_Active
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {courseLevel.Is_Active ? "Active" : "Inactive"}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleEditClick(courseLevel)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleDeleteCourseLevel(courseLevel.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <EditCourseLevel
        isOpen={isEditDialogOpen}
        onClose={() => {
          setIsEditDialogOpen(false);
          setEditingCourseLevel(null);
        }}
        courseLevel={editingCourseLevel}
        onSuccess={fetchCourseLevels}
      />
    </div>
  );
}
