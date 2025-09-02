import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function EditCourseType({
  isOpen,
  onClose,
  courseType,
  onSuccess,
}) {
  const [formData, setFormData] = useState({
    CourseType: "",
  });

  useEffect(() => {
    if (courseType) {
      setFormData({
        CourseType: courseType.CourseType,
      });
    }
  }, [courseType]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(
        `http://localhost:5001/api/coursetypes/${courseType.id}`,
        formData
      );
      if (response.status === 200) {
        toast.success("Course type updated successfully");
        onClose();
        onSuccess();
      }
    } catch (error) {
      console.error("Error updating course type:", error);
      toast.error("Failed to update course type");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Course Type</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Course Type *
            </label>
            <Input
              type="text"
              name="CourseType"
              value={formData.CourseType}
              onChange={handleInputChange}
              required
              placeholder="Enter course type"
              className="w-full"
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit">Update Course Type</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
