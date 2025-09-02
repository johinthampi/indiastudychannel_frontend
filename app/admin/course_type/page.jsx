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
import AddCourseType from "./components/AddCourseType";
import EditCourseType from "./components/EditCourseType";

export default function CourseType() {
  const [courseTypes, setCourseTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCourseType, setEditingCourseType] = useState(null);

  useEffect(() => {
    fetchCourseTypes();
  }, []);

  const fetchCourseTypes = async () => {
    try {
      const response = await axios.get("http://localhost:5001/api/coursetypes");
      setCourseTypes(response.data.courseTypes);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching course types:", error);
      toast.error("Failed to fetch course types");
      setLoading(false);
    }
  };

  const handleEditClick = (courseType) => {
    setEditingCourseType(courseType);
    setIsEditDialogOpen(true);
  };

  const handleDeleteCourseType = async (id) => {
    if (window.confirm("Are you sure you want to delete this course type?")) {
      try {
        const response = await axios.delete(
          `http://localhost:5001/api/coursetypes/${id}`
        );
        if (response.status === 200) {
          toast.success("Course type deleted successfully");
          fetchCourseTypes();
        }
      } catch (error) {
        console.error("Error deleting course type:", error);
        toast.error("Failed to delete course type");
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
        <h1 className="text-3xl font-bold">Course Types</h1>
        <AddCourseType onSuccess={fetchCourseTypes} />
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Course Type</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {courseTypes.map((courseType) => (
              <TableRow key={courseType.id}>
                <TableCell>{courseType.id}</TableCell>
                <TableCell>{courseType.CourseType}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleEditClick(courseType)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleDeleteCourseType(courseType.id)}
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

      <EditCourseType
        isOpen={isEditDialogOpen}
        onClose={() => {
          setIsEditDialogOpen(false);
          setEditingCourseType(null);
        }}
        courseType={editingCourseType}
        onSuccess={fetchCourseTypes}
      />
    </div>
  );
}
