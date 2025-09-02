"use client";
import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Pencil, Trash2 } from "lucide-react";
import RichTextEditor from "@/components/RichTextEditor";
import { Textarea } from "@/components/ui/textarea";

const JobCategoryForm = ({ 
  formData, 
  handleInputChange, 
  handleRichTextChange, 
  onSubmit, 
  submitText 
}) => (
  <form onSubmit={onSubmit} className="space-y-4">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium mb-1">
          Category Name *
        </label>
        <Input
          name="name"
          value={formData.name}
          onChange={handleInputChange}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Title</label>
        <Input
          name="title"
          value={formData.title}
          onChange={handleInputChange}
        />
      </div>

      <div className="col-span-2">
        <label className="block text-sm font-medium mb-1">Summary</label>
        <RichTextEditor
          content={formData.summary}
          onChange={(value) => handleRichTextChange("summary", value)}
          className="min-h-[100px]"
        />
      </div>

      <div className="col-span-2">
        <label className="block text-sm font-medium mb-1">
          Full Description
        </label>
        <RichTextEditor
          content={formData.full_description}
          onChange={(value) => handleRichTextChange("full_description", value)}
          className="min-h-[150px]"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Meta Title</label>
        <Input
          name="meta_title"
          value={formData.meta_title}
          onChange={handleInputChange}
        />
      </div>

      <div className="col-span-2">
        <label className="block text-sm font-medium mb-1">
          Meta Description
        </label>
        <Textarea
  name="meta_description"
  value={formData.meta_description}
  onChange={handleInputChange}
  className="min-h-[100px]" // Using your preferred height
/>
      </div>
    </div>

    <div className="flex justify-end">
      <Button type="submit">{submitText}</Button>
    </div>
  </form>
);

export default function JobCategoriesList() {
  const [jobCategories, setJobCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    title: "",
    summary: "",
    full_description: "",
    meta_title: "",
    meta_description: "",
  });
  const [editingCategory, setEditingCategory] = useState(null);

  useEffect(() => {
    fetchJobCategories();
  }, []);

  const fetchJobCategories = async () => {
    try {
      const response = await axios.get("http://localhost:5001/api/jobcategory");
      if (response.data.success) {
        setJobCategories(response.data.categories);
      } else {
        toast.error("Failed to fetch job categories");
      }
      setLoading(false);
    } catch (error) {
      console.error("Error fetching job categories:", error);
      toast.error("Failed to fetch job categories");
      setLoading(false);
    }
  };

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  const handleRichTextChange = useCallback((name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  const resetForm = useCallback(() => {
    setFormData({
      name: "",
      title: "",
      summary: "",
      full_description: "",
      meta_title: "",
      meta_description: "",
    });
  }, []);

  const handleAddJobCategory = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        "http://localhost:5001/api/jobcategory/add",
        formData
      );
      if (response.status === 201) {
        toast.success(response.data.message || "Job category added successfully");
        resetForm();
        setIsAddDialogOpen(false);
        fetchJobCategories();
      }
    } catch (error) {
      console.error("Error adding job category:", error);
      toast.error(error.response?.data?.error || "Failed to add job category");
    }
  };

  const handleEditClick = useCallback((category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      title: category.title || "",
      summary: category.summary || "",
      full_description: category.full_description || "",
      meta_title: category.meta_title || "",
      meta_description: category.meta_description || "",
    });
    setIsEditDialogOpen(true);
  }, []);

  const handleEditJobCategory = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(
        `http://localhost:5001/api/jobcategory/${editingCategory.id}`,
        formData
      );
      if (response.status === 200) {
        toast.success(response.data.message || "Job category updated successfully");
        setIsEditDialogOpen(false);
        setEditingCategory(null);
        fetchJobCategories();
      }
    } catch (error) {
      console.error("Error updating job category:", error);
      toast.error(error.response?.data?.error || "Failed to update job category");
    }
  };

  const handleDeleteJobCategory = async (id) => {
    if (window.confirm("Are you sure you want to delete this job category?")) {
      try {
        const response = await axios.delete(
          `http://localhost:5001/api/jobcategory/${id}`
        );
        if (response.status === 200) {
          toast.success(response.data.message || "Job category deleted successfully");
          fetchJobCategories();
        }
      } catch (error) {
        console.error("Error deleting job category:", error);
        toast.error(error.response?.data?.error || "Failed to delete job category");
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
        <h1 className="text-3xl font-bold">Job Categories</h1>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>Add New Job Category</Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Job Category</DialogTitle>
            </DialogHeader>
            <JobCategoryForm
              formData={formData}
              handleInputChange={handleInputChange}
              handleRichTextChange={handleRichTextChange}
              onSubmit={handleAddJobCategory}
              submitText="Add Job Category"
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Category Name</TableHead>
              <TableHead>Title</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {jobCategories?.length > 0 ? (
              jobCategories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell>{category.id}</TableCell>
                  <TableCell>{category.name}</TableCell>
                  <TableCell>{category.title || "-"}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleEditClick(category)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleDeleteJobCategory(category.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-4">
                  No job categories found. Add your first one!
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Job Category</DialogTitle>
          </DialogHeader>
          <JobCategoryForm
            formData={formData}
            handleInputChange={handleInputChange}
            handleRichTextChange={handleRichTextChange}
            onSubmit={handleEditJobCategory}
            submitText="Update Job Category"
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}