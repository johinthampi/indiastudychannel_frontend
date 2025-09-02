"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { 
  PlusCircle, 
  Pencil, 
  Trash2, 
  Search,
  Loader2 
} from "lucide-react";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import axios from "axios";
//import { useSession } from "next-auth/react";


function CategoryManagement() {
  // State for categories
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  //const { data: session } = useSession();
  
  // State for modals
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  // State for selected items
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);

  // Form state
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    description: "",
  });

  const { data: session } = useSession();
  
  useEffect(() => {
    fetchCategories();
  }, []);
  
  useEffect(() => {
    if (session?.accessToken) {
      fetchCategories();
    }
  }, [session]);
  

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:5001/api/forums/categories", {
        headers: {
          Authorization: `Bearer ${session?.accessToken}`,
        },
      });
      setCategories(response.data.categories);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  // Filter categories based on search query
  const filteredCategories = categories.filter(category => 
    category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (category.description && category.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // --- Category CRUD operations ---
  const handleCategoryFormChange = (e) => {
    setCategoryForm({
      ...categoryForm,
      [e.target.name]: e.target.value
    });
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (isEditMode) {
        await axios.put(`http://localhost:5001/api/forums/categories/${selectedCategoryId}`, {
          ...categoryForm,
          user_id: session?.user?.id
        },
        {
          headers: {
            Authorization: `Bearer ${session?.accessToken}`,
          }
        }
        );
        toast.success("Category updated successfully");
      } else {
        await axios.post("http://localhost:5001/api/forums/categories", {
          ...categoryForm,
          user_id: session?.user?.id
        },
        {
          headers: {
            Authorization: `Bearer ${session?.accessToken}`,
          }
        }
        );
        
        toast.success("Category created successfully");
      }
      
      setIsCategoryModalOpen(false);
      resetCategoryForm();
      fetchCategories();
    } catch (error) {
      console.error("Error saving category:", error);
      toast.error(isEditMode ? "Failed to update category" : "Failed to create category");
    }
  };

  const handleEditCategory = (category) => {
    setCategoryForm({
      name: category.name,
      description: category.description || "",
    });
    setSelectedCategoryId(category.id);
    setIsEditMode(true);
    setIsCategoryModalOpen(true);
  };

  const handleDeleteCategory = async () => {
    try {
      await axios.delete(`http://localhost:5001/api/forums/categories/${selectedCategoryId}`);
      toast.success("Category deleted successfully");
      setIsDeleteModalOpen(false);
      fetchCategories();
    } catch (error) {
      console.error("Error deleting category:", error);
      toast.error("Failed to delete category");
    }
  };

  const resetCategoryForm = () => {
    setCategoryForm({
      name: "",
      description: "",
    });
    setIsEditMode(false);
    setSelectedCategoryId(null);
  };

  // Function to format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  return (
    <div className="p-8">
      <div className="mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Forum Categories</h1>
          <Button 
            onClick={() => {
              resetCategoryForm();
              setIsCategoryModalOpen(true);
            }}
            className="inline-flex items-center gap-2 bg-black text-white hover:bg-gray-800"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Add Category</span>
          </Button>
        </div>

        <div className="relative mb-6">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <Input
            placeholder="Search categories..."
            className="bg-white pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="flex items-center gap-2">
              <Loader2 className="h-6 w-6 animate-spin text-gray-600" />
              <span className="text-gray-600">Loading categories...</span>
            </div>
          </div>
        ) : (
          <>
            {filteredCategories.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredCategories.map((category) => (
                  <div 
                    key={category.id}
                    className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-semibold text-gray-800">{category.name}</h3>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEditCategory(category)}
                          className="p-1.5 text-blue-600 bg-blue-100 hover:bg-blue-200 rounded-lg border border-blue-200 hover:border-blue-300 transition-colors"
                          aria-label="Edit category"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedCategoryId(category.id);
                            setIsDeleteModalOpen(true);
                          }}
                          className="p-1.5 text-red-600 bg-red-100 hover:bg-red-200 rounded-lg border border-red-200 hover:border-red-300 transition-colors"
                          aria-label="Delete category"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    <p className="text-gray-600 mb-4 line-clamp-3">
                      {category.description || "No description provided."}
                    </p>
                    
                    <div className="text-xs text-gray-500">
                      Created: {formatDate(category.created_at)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl p-12 border border-gray-200 text-center">
                <p className="text-gray-500">
                  {searchQuery ? "No categories match your search." : "No categories found. Create your first category!"}
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Category Form Modal */}
      <Dialog open={isCategoryModalOpen} onOpenChange={setIsCategoryModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{isEditMode ? "Edit Category" : "Create New Category"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCategorySubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <label htmlFor="name" className="text-sm font-medium">
                  Category Name
                </label>
                <Input
                  id="name"
                  name="name"
                  value={categoryForm.name}
                  onChange={handleCategoryFormChange}
                  placeholder="Enter category name"
                  required
                />
              </div>
              
              <div className="grid gap-2">
                <label htmlFor="description" className="text-sm font-medium">
                  Description
                </label>
                <Textarea
                  id="description"
                  name="description"
                  value={categoryForm.description}
                  onChange={handleCategoryFormChange}
                  placeholder="Enter category description"
                  rows={4}
                />
              </div>
            </div>
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsCategoryModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                {isEditMode ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p>Are you sure you want to delete this category? This action cannot be undone.</p>
          </div>
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button 
              type="button"
              variant="destructive"
              onClick={handleDeleteCategory}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default CategoryManagement;