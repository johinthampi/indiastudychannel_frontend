"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { 
  PlusCircle, 
  Pencil, 
  Trash2, 
  Search,
  Loader2,
  FileText,
  Filter
} from "lucide-react";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import axios from "axios";

function PostManagement() {
  // State for posts and categories
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  
  // State for modals
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  // State for selected items
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);

  // Form state
  const [postForm, setPostForm] = useState({
    title: "",
    content: "",
    categories_id: "",
  });

  const { data: session } = useSession();
  
  useEffect(() => {
    if (session?.accessToken) {
      fetchData();
    }
  }, [session]);
  
  const fetchData = async () => {
    setLoading(true);
    try {
      const headers = {
        Authorization: `Bearer ${session?.accessToken}`
      };

      // Fetch posts and categories in parallel
      const [postsRes, categoriesRes] = await Promise.all([
        axios.get("http://localhost:5001/api/forums/posts", { headers }),
        axios.get("http://localhost:5001/api/forums/categories", { headers })
      ]);
      
      setPosts(postsRes.data.posts);
      setCategories(categoriesRes.data.categories);
    } catch (err) {
      console.error("Failed to fetch forum data:", err);
      toast.error("Failed to load forum data");
    } finally {
      setLoading(false);
    }
  };

  // Filter posts based on search query and category filter
  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "all" || post.categories_id.toString() === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // --- Post CRUD operations ---
  const handlePostFormChange = (e) => {
    setPostForm({
      ...postForm,
      [e.target.name]: e.target.value
    });
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const headers = {
        Authorization: `Bearer ${session?.accessToken}`
      };

      if (isEditMode) {
        await axios.put(
          `http://localhost:5001/api/forums/posts/${selectedPostId}`, 
          {
            ...postForm,
            user_id: session?.user?.id
          },
          { headers }
        );
        toast.success("Post updated successfully");
      } else {
        await axios.post(
          "http://localhost:5001/api/forums/posts", 
          {
            ...postForm,
            user_id: session?.user?.id
          },
          { headers }
        );
        toast.success("Post created successfully");
      }
      
      setIsPostModalOpen(false);
      resetPostForm();
      fetchData();
    } catch (error) {
      console.error("Error saving post:", error);
      toast.error(isEditMode ? "Failed to update post" : "Failed to create post");
    }
  };

  const handleEditPost = (post) => {
    setPostForm({
      title: post.title,
      content: post.content,
      categories_id: post.categories_id.toString(),
    });
    setSelectedPostId(post.id);
    setIsEditMode(true);
    setIsPostModalOpen(true);
  };

  const handleDeletePost = async () => {
    try {
      const headers = {
        Authorization: `Bearer ${session?.accessToken}`
      };

      await axios.delete(
        `http://localhost:5001/api/forums/posts/${selectedPostId}`,
        { headers }
      );
      toast.success("Post deleted successfully");
      setIsDeleteModalOpen(false);
      fetchData();
    } catch (error) {
      console.error("Error deleting post:", error);
      toast.error("Failed to delete post");
    }
  };

  const resetPostForm = () => {
    setPostForm({
      title: "",
      content: "",
      categories_id: "",
    });
    setIsEditMode(false);
    setSelectedPostId(null);
  };

  // Function to get category name by ID
  const getCategoryName = (categoryId) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.name : "Unknown";
  };

  // Function to format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  // Function to truncate text
  const truncateText = (text, maxLength = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  return (
    <div className="p-8">
      <div className="mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Forum Posts</h1>
          <Button 
            onClick={() => {
              resetPostForm();
              setIsPostModalOpen(true);
            }}
            className="inline-flex items-center gap-2 bg-black text-white hover:bg-gray-800"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Add Post</span>
          </Button>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-grow">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <Input
              placeholder="Search posts..."
              className="bg-white pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="w-full md:w-64">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="bg-white">
                <div className="flex items-center">
                  <Filter className="w-4 h-4 mr-2 text-gray-500" />
                  <SelectValue placeholder="Filter by Category" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id.toString()}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="flex items-center gap-2">
              <Loader2 className="h-6 w-6 animate-spin text-gray-600" />
              <span className="text-gray-600">Loading posts...</span>
            </div>
          </div>
        ) : (
          <>
            {filteredPosts.length > 0 ? (
              <div className="bg-white rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Title
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Content Preview
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Category
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Created
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredPosts.map((post) => (
                        <tr
                          key={post.id}
                          className="hover:bg-gray-50 transition-colors duration-150"
                        >
                          <td className="px-6 py-4">
                            {/* <Link
                              href={`/forums/posts/${post.id}`}
                              className="flex items-center text-blue-600 hover:text-blue-800 font-medium"
                            > */}
                              {/* <FileText className="w-4 h-4 mr-2" /> */}
                              {post.title}
                            {/* </Link> */}
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-600 line-clamp-2">
                              {truncateText(post.content)}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-md">
                              {getCategoryName(post.categories_id)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(post.created_at)}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-center space-x-3">
                              <button
                                onClick={() => handleEditPost(post)}
                                className="p-2 text-blue-600 bg-blue-100 hover:bg-blue-200 rounded-lg border border-blue-200 hover:border-blue-300 transition-colors duration-200"
                                aria-label="Edit post"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedPostId(post.id);
                                  setIsDeleteModalOpen(true);
                                }}
                                className="p-2 text-red-600 bg-red-100 hover:bg-red-200 rounded-lg border border-red-200 hover:border-red-300 transition-colors"
                                aria-label="Delete post"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl p-12 border border-gray-200 text-center">
                <p className="text-gray-500">
                  {searchQuery || categoryFilter !== "all" 
                    ? "No posts match your search criteria." 
                    : "No posts found. Create your first post!"}
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Post Form Modal */}
      <Dialog open={isPostModalOpen} onOpenChange={setIsPostModalOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{isEditMode ? "Edit Post" : "Create New Post"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handlePostSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <label htmlFor="title" className="text-sm font-medium">
                  Title
                </label>
                <Input
                  id="title"
                  name="title"
                  value={postForm.title}
                  onChange={handlePostFormChange}
                  placeholder="Enter post title"
                  required
                />
              </div>
              
              <div className="grid gap-2">
                <label htmlFor="categories_id" className="text-sm font-medium">
                  Category
                </label>
                <Select 
                  value={postForm.categories_id} 
                  onValueChange={(value) => 
                    setPostForm({...postForm, categories_id: value})
                  }
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id.toString()}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <label htmlFor="content" className="text-sm font-medium">
                  Content
                </label>
                <Textarea
                  id="content"
                  name="content"
                  value={postForm.content}
                  onChange={handlePostFormChange}
                  placeholder="Write your post content here"
                  required
                  rows={8}
                />
              </div>
            </div>
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsPostModalOpen(false)}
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
            <p>Are you sure you want to delete this post? This action cannot be undone.</p>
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
              onClick={handleDeletePost}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default PostManagement;



// "use client";
// import { useEffect, useState } from "react";
// import { useSession } from "next-auth/react";
// import Link from "next/link";
// import { 
//   PlusCircle, 
//   Pencil, 
//   Trash2, 
//   Search,
//   Loader2,
//   FileText,
//   Filter
// } from "lucide-react";
// import toast from "react-hot-toast";
// import { Input } from "@/components/ui/input";
// import { Button } from "@/components/ui/button";
// import { Textarea } from "@/components/ui/textarea";
// import {
//   Select,
//   SelectTrigger,
//   SelectValue,
//   SelectContent,
//   SelectItem,
// } from "@/components/ui/select";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogFooter,
// } from "@/components/ui/dialog";
// import axios from "axios";

// function PostManagement() {
//   const [posts, setPosts] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [categoryFilter, setCategoryFilter] = useState("all");
//   const [loading, setLoading] = useState(true);
//   const [isPostModalOpen, setIsPostModalOpen] = useState(false);
//   const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
//   const [selectedPostId, setSelectedPostId] = useState(null);
//   const [isEditMode, setIsEditMode] = useState(false);

//   const [postForm, setPostForm] = useState({
//     title: "",
//     content: "",
//     categories_id: "",
//   });

//   const { data: session } = useSession();

//   useEffect(() => {
//     if (session?.accessToken) {
//       fetchData();
//     }
//   }, [session]);

//   const fetchData = async () => {
//     setLoading(true);
//     try {
//       const headers = {
//         Authorization: `Bearer ${session?.accessToken}`
//       };

//       const [postsRes, categoriesRes] = await Promise.all([
//         axios.get("http://localhost:5001/api/forums/posts", { headers }),
//         axios.get("http://localhost:5001/api/forums/categories", { headers })
//       ]);

//       setPosts(postsRes.data.posts);
//       setCategories(categoriesRes.data.categories);
//     } catch (err) {
//       console.error("Failed to fetch forum data:", err);
//       toast.error("Failed to load forum data");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const filteredPosts = posts.filter(post => {
//     const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
//                          post.content.toLowerCase().includes(searchQuery.toLowerCase());
//     const matchesCategory = categoryFilter === "all" || post.categories_id.toString() === categoryFilter;
//     return matchesSearch && matchesCategory;
//   });

//   const handlePostFormChange = (e) => {
//     setPostForm({
//       ...postForm,
//       [e.target.name]: e.target.value
//     });
//   };

//   const handlePostSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const headers = {
//         Authorization: `Bearer ${session?.accessToken}`
//       };

//       if (isEditMode) {
//         await axios.put(
//           `http://localhost:5001/api/forums/posts/${selectedPostId}`, 
//           {
//             ...postForm,
//             user_id: session?.user?.id
//           },
//           { headers }
//         );
//         toast.success("Post updated successfully");
//       } else {
//         await axios.post(
//           "http://localhost:5001/api/forums/posts", 
//           {
//             ...postForm,
//             user_id: session?.user?.id
//           },
//           { headers }
//         );
//         toast.success("Post created successfully");
//       }

//       setIsPostModalOpen(false);
//       resetPostForm();
//       fetchData();
//     } catch (error) {
//       console.error("Error saving post:", error);
//       toast.error(isEditMode ? "Failed to update post" : "Failed to create post");
//     }
//   };

//   const handleEditPost = (post) => {
//     setPostForm({
//       title: post.title,
//       content: post.content,
//       categories_id: post.categories_id.toString(),
//     });
//     setSelectedPostId(post.id);
//     setIsEditMode(true);
//     setIsPostModalOpen(true);
//   };

//   const handleDeletePost = async () => {
//     try {
//       const headers = {
//         Authorization: `Bearer ${session?.accessToken}`
//       };

//       await axios.delete(
//         `http://localhost:5001/api/forums/posts/${selectedPostId}`,
//         { headers }
//       );
//       toast.success("Post deleted successfully");
//       setIsDeleteModalOpen(false);
//       fetchData();
//     } catch (error) {
//       console.error("Error deleting post:", error);
//       toast.error("Failed to delete post");
//     }
//   };

//   const resetPostForm = () => {
//     setPostForm({
//       title: "",
//       content: "",
//       categories_id: "",
//     });
//     setIsEditMode(false);
//     setSelectedPostId(null);
//   };

//   const getCategoryName = (categoryId) => {
//     const category = categories.find(cat => cat.id === categoryId);
//     return category ? category.name : "Unknown";
//   };

//   const formatDate = (dateString) => {
//     const date = new Date(dateString);
//     return date.toLocaleDateString() + " " + date.toLocaleTimeString();
//   };

//   const truncateText = (text, maxLength = 100) => {
//     if (text.length <= maxLength) return text;
//     return text.substring(0, maxLength) + "...";
//   };

//   return (
//     <div className="p-8">
//       <div className="mx-auto">
//         <div className="flex justify-between items-center mb-6">
//           <h1 className="text-3xl font-bold text-gray-800">Forum Posts</h1>
//           <Button 
//             onClick={() => {
//               resetPostForm();
//               setIsPostModalOpen(true);
//             }}
//             className="inline-flex items-center gap-2 bg-black text-white hover:bg-gray-800"
//           >
//             <PlusCircle className="w-5 h-5" />
//             <span>Add Post</span>
//           </Button>
//         </div>

//         <div className="flex flex-col md:flex-row gap-4 mb-6">
//           <div className="relative flex-grow">
//             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//               <Search className="h-5 w-5 text-gray-400" />
//             </div>
//             <Input
//               placeholder="Search posts..."
//               className="bg-white pl-10"
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//             />
//           </div>
          
//           <div className="w-full md:w-64">
//             <Select value={categoryFilter} onValueChange={setCategoryFilter}>
//               <SelectTrigger className="bg-white">
//                 <div className="flex items-center">
//                   <Filter className="w-4 h-4 mr-2 text-gray-500" />
//                   <SelectValue placeholder="Filter by Category" />
//                 </div>
//               </SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="all">All Categories</SelectItem>
//                 {categories.map((category) => (
//                   <SelectItem key={category.id} value={category.id.toString()}>
//                     {category.name}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           </div>
//         </div>

//         {loading ? (
//           <div className="flex justify-center items-center h-64">
//             <div className="flex items-center gap-2">
//               <Loader2 className="h-6 w-6 animate-spin text-gray-600" />
//               <span className="text-gray-600">Loading posts...</span>
//             </div>
//           </div>
//         ) : (
//           <>
//             {filteredPosts.length > 0 ? (
//               <div className="bg-white rounded-xl overflow-hidden border border-gray-200 shadow-sm">
//                 <div className="overflow-x-auto">
//                   <table className="min-w-full divide-y divide-gray-200">
//                     <thead>
//                       <tr className="bg-gray-50">
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Content Preview</th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
//                         <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
//                       </tr>
//                     </thead>
//                     <tbody className="bg-white divide-y divide-gray-200">
//                       {filteredPosts.map((post) => (
//                         <tr key={post.id} className="hover:bg-gray-50 transition-colors duration-150">
//                           <td className="px-6 py-4">{post.title}</td>
//                           <td className="px-6 py-4">
//                             <div className="text-sm text-gray-600 line-clamp-2">
//                               {truncateText(post.content)}
//                             </div>
//                           </td>
//                           <td className="px-6 py-4">
//                             <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-md">
//                               {getCategoryName(post.categories_id)}
//                             </span>
//                           </td>
//                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                             {formatDate(post.created_at)}
//                           </td>
//                           <td className="px-6 py-4">
//                             <div className="flex items-center justify-center space-x-3">
//                               <button
//                                 onClick={() => handleEditPost(post)}
//                                 className="p-2 text-blue-600 bg-blue-100 hover:bg-blue-200 rounded-lg border border-blue-200 hover:border-blue-300 transition-colors duration-200"
//                                 aria-label="Edit post"
//                               >
//                                 <Pencil className="w-4 h-4" />
//                               </button>
//                               <button
//                                 onClick={() => {
//                                   setSelectedPostId(post.id);
//                                   setIsDeleteModalOpen(true);
//                                 }}
//                                 className="p-2 text-red-600 bg-red-100 hover:bg-red-200 rounded-lg border border-red-200 hover:border-red-300 transition-colors"
//                                 aria-label="Delete post"
//                               >
//                                 <Trash2 className="w-4 h-4" />
//                               </button>
//                             </div>
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//             ) : (
//               <div className="bg-white rounded-xl p-12 border border-gray-200 text-center">
//                 <p className="text-gray-500">
//                   {searchQuery || categoryFilter !== "all" 
//                     ? "No posts match your search criteria." 
//                     : "No posts found. Create your first post!"}
//                 </p>
//               </div>
//             )}
//           </>
//         )}
//       </div>

//       {/* Post Form Modal */}
//       <Dialog open={isPostModalOpen} onOpenChange={setIsPostModalOpen}>
//         <DialogContent className="sm:max-w-2xl">
//           <DialogHeader>
//             <DialogTitle>{isEditMode ? "Edit Post" : "Create New Post"}</DialogTitle>
//           </DialogHeader>
//           <form onSubmit={handlePostSubmit}>
//             <div className="grid gap-4 py-4">
//               <div className="grid gap-2">
//                 <label htmlFor="title" className="text-sm font-medium">Title</label>
//                 <Input
//                   id="title"
//                   name="title"
//                   value={postForm.title}
//                   onChange={handlePostFormChange}
//                   placeholder="Enter post title"
//                   required
//                 />
//               </div>
//               <div className="grid gap-2">
//                 <label htmlFor="categories_id" className="text-sm font-medium">Category</label>
//                 <Select 
//                   value={postForm.categories_id} 
//                   onValueChange={(value) => setPostForm({ ...postForm, categories_id: value })}
//                   required
//                 >
//                   <SelectTrigger>
//                     <SelectValue placeholder="Select a category" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     {categories.map((category) => (
//                       <SelectItem key={category.id} value={category.id.toString()}>
//                         {category.name}
//                       </SelectItem>
//                     ))}
//                   </SelectContent>
//                 </Select>
//               </div>
//               <div className="grid gap-2">
//                 <label htmlFor="content" className="text-sm font-medium">Content</label>
//                 <Textarea
//                   id="content"
//                   name="content"
//                   value={postForm.content}
//                   onChange={handlePostFormChange}
//                   placeholder="Write your post content here"
//                   required
//                   rows={8}
//                 />
//               </div>
//             </div>
//             <DialogFooter>
//               <Button type="button" variant="outline" onClick={() => setIsPostModalOpen(false)}>Cancel</Button>
//               <Button type="submit">{isEditMode ? "Update" : "Create"}</Button>
//             </DialogFooter>
//           </form>
//         </DialogContent>
//       </Dialog>

//       {/* Delete Confirmation Modal */}
//       <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
//         <DialogContent className="sm:max-w-md">
//           <DialogHeader>
//             <DialogTitle>Confirm Delete</DialogTitle>
//           </DialogHeader>
//           <div className="py-4">
//             <p>Are you sure you want to delete this post? This action cannot be undone.</p>
//           </div>
//           <DialogFooter>
//             <Button type="button" variant="outline" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
//             <Button type="button" variant="destructive" onClick={handleDeletePost}>Delete</Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>
//     </div>
//   );
// }

// export default PostManagement;
