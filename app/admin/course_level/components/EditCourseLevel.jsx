import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function EditCourseLevel({
  isOpen,
  onClose,
  courseLevel,
  onSuccess,
}) {
  const [formData, setFormData] = useState({
    Course_Level_Name: "",
    Is_Active: true,
  });

  useEffect(() => {
    if (courseLevel) {
      setFormData({
        Course_Level_Name: courseLevel.Course_Level_Name,
        Is_Active: courseLevel.Is_Active,
      });
    }
  }, [courseLevel]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCheckboxChange = (checked) => {
    setFormData((prev) => ({
      ...prev,
      Is_Active: checked === true,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(
        `http://localhost:5001/api/courselevels/${courseLevel.id}`,
        formData
      );
      if (response.status === 200) {
        toast.success("Course level updated successfully");
        onClose();
        onSuccess();
      }
    } catch (error) {
      console.error("Error updating course level:", error);
      toast.error("Failed to update course level");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Course Level</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Level Name *
            </label>
            <Input
              type="text"
              name="Course_Level_Name"
              value={formData.Course_Level_Name}
              onChange={handleInputChange}
              required
              placeholder="Enter course level name"
              className="w-full"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="is_active_edit"
              checked={formData.Is_Active}
              onCheckedChange={handleCheckboxChange}
            />
            <label
              htmlFor="is_active_edit"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Active
            </label>
          </div>

          <div className="flex justify-end">
            <Button type="submit">Update Course Level</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
