import { useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function AddCourseType({ onSuccess }) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    CourseType: "",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      CourseType: "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        "http://localhost:5001/api/coursetypes/add",
        formData
      );
      if (response.status === 201) {
        toast.success("Course type added successfully");
        resetForm();
        setIsOpen(false);
        onSuccess();
      }
    } catch (error) {
      console.error("Error adding course type:", error);
      toast.error("Failed to add course type");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          onClick={() => {
            resetForm();
            setIsOpen(true);
          }}
        >
          Add New Course Type
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Course Type</DialogTitle>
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
            <Button type="submit">Add Course Type</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
