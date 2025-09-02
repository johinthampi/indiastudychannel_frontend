import { useState } from "react";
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
  DialogTrigger,
} from "@/components/ui/dialog";

export default function AddCourseLevel({ onSuccess }) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    Course_Level_Name: "",
    Is_Active: true,
  });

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

  const resetForm = () => {
    setFormData({
      Course_Level_Name: "",
      Is_Active: true,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        "http://localhost:5001/api/courselevels/add",
        formData
      );
      if (response.status === 201) {
        toast.success("Course level added successfully");
        resetForm();
        setIsOpen(false);
        onSuccess();
      }
    } catch (error) {
      console.error("Error adding course level:", error);
      toast.error("Failed to add course level");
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
          Add New Course Level
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Course Level</DialogTitle>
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
              id="is_active"
              checked={formData.Is_Active}
              onCheckedChange={handleCheckboxChange}
            />
            <label
              htmlFor="is_active"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Active
            </label>
          </div>

          <div className="flex justify-end">
            <Button type="submit">Add Course Level</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
