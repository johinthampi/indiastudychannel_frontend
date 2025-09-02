"use client"
import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit, Save, X } from 'lucide-react';

export default function JobCategoryManager() {
  const [mappings, setMappings] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    job_id: '',
    category_id: '',
  });

  // Fetch all data on component mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch job-category mappings
        const mappingsResponse = await fetch('http://localhost:5001/api/jobcategorymap/');
        const mappingsData = await mappingsResponse.json();
        
        if (!mappingsResponse.ok) {
          throw new Error(mappingsData.error || "Failed to fetch mappings");
        }
        
        // Validate and set mappings data
        if (mappingsData.data && Array.isArray(mappingsData.data)) {
          setMappings(mappingsData.data);
        } else {
          throw new Error("Invalid mappings data format");
        }
        
        // Fetch jobs for dropdown
        const jobsResponse = await fetch('http://localhost:5001/api/jobs/');
        const jobsData = await jobsResponse.json();
        
        if (!jobsResponse.ok) {
          throw new Error(jobsData.error || "Failed to fetch jobs");
        }
        
        // Validate and set jobs data
        if (jobsData.jobs && Array.isArray(jobsData.jobs)) {
          setJobs(jobsData.jobs);
        } else if (jobsData.data && Array.isArray(jobsData.data)) {
          setJobs(jobsData.data);
        } else {
          throw new Error("Invalid jobs data format");
        }
        
        // Fetch categories for dropdown
        const categoriesResponse = await fetch('http://localhost:5001/api/jobcategory/');
        const categoriesData = await categoriesResponse.json();
        
        if (!categoriesResponse.ok) {
          throw new Error(categoriesData.error || "Failed to fetch categories");
        }
        
        // Validate and set categories data
        if (categoriesData.categories && Array.isArray(categoriesData.categories)) {
          setCategories(categoriesData.categories);
        } else if (categoriesData.data && Array.isArray(categoriesData.data)) {
          setCategories(categoriesData.data);
        } else {
          throw new Error("Invalid categories data format");
        }
        
      } catch (err) {
        setError(err.message);
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const resetForm = () => {
    setFormData({ job_id: '', category_id: '' });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form data
    if (!formData.job_id || !formData.category_id) {
      setError("Please select both a job and a category");
      return;
    }

    // Convert IDs to numbers
    const jobId = parseInt(formData.job_id);
    const categoryId = parseInt(formData.category_id);
    
    try {
      // Verify job exists before proceeding
      const jobExists = jobs.some(job => job.id === jobId);
      if (!jobExists) {
        throw new Error(`Job with ID ${jobId} not found in local data`);
      }

      // Verify category exists before proceeding
      const categoryExists = categories.some(cat => cat.id === categoryId);
      if (!categoryExists) {
        throw new Error(`Category with ID ${categoryId} not found in local data`);
      }

      if (editingId) {
        // Update existing mapping
        const response = await fetch(`http://localhost:5001/api/jobcategorymap/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ job_id: jobId, category_id: categoryId })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || "Failed to update mapping");
        }

        // Find the job and category objects
        const job = jobs.find(j => j.id === jobId);
        const category = categories.find(c => c.id === categoryId);

        if (!job || !category) {
          throw new Error("Associated job or category data not found");
        }

        // Update the mappings state
        setMappings(mappings.map(mapping => 
          mapping.mapping_id === editingId ? 
          { ...mapping, job, category } : 
          mapping
        ));
        
        resetForm();
      } else {
        // Add new mapping
        const response = await fetch('http://localhost:5001/api/jobcategorymap/add', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ job_id: jobId, category_id: categoryId })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || "Failed to add mapping");
        }

        // Refetch mappings to ensure we have the latest data
        const mappingsResponse = await fetch('http://localhost:5001/api/jobcategorymap/');
        const mappingsData = await mappingsResponse.json();
        
        if (!mappingsResponse.ok) {
          throw new Error(mappingsData.error || "Failed to fetch updated mappings");
        }
        
        if (mappingsData.data && Array.isArray(mappingsData.data)) {
          setMappings(mappingsData.data);
          resetForm();
        } else {
          throw new Error("Invalid updated mappings data format");
        }
      }
    } catch (err) {
      setError(err.message);
      console.error("Error submitting form:", err);
      
      // If the error is about missing data, suggest refreshing
      if (err.message.includes("not found in local data")) {
        setError(`${err.message}. Try refreshing the page to get latest data.`);
      }
    }
  };

  const handleEdit = (mapping) => {
    if (!mapping?.job?.id || !mapping?.category?.id) {
      setError("Invalid mapping data for editing");
      return;
    }
    
    setEditingId(mapping.mapping_id);
    setFormData({
      job_id: mapping.job.id.toString(),
      category_id: mapping.category.id.toString()
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this mapping?")) return;
    
    try {
      const response = await fetch(`http://localhost:5001/api/jobcategorymap/${id}`, {
        method: 'DELETE'
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to delete mapping");
      }
      
      // Remove the deleted mapping from state
      setMappings(mappings.filter(mapping => mapping.mapping_id !== id));
    } catch (err) {
      setError(err.message);
      console.error("Error deleting mapping:", err);
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>
  );
  
  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Job Category Mapping Manager</h1>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
          <button 
            className="float-right"
            onClick={() => setError(null)}
          >
            <X size={18} />
          </button>
        </div>
      )}
      
      {/* Form for adding/editing mappings */}
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">
          {editingId ? 'Edit Mapping' : 'Add New Mapping'}
        </h2>
        
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Job *
              </label>
              <select
                name="job_id"
                value={formData.job_id}
                onChange={handleInputChange}
                className="w-full p-2 border border-gray-300 rounded"
                required
              >
                <option value="">Select Job</option>
                {Array.isArray(jobs) && jobs.map(job => (
                  <option key={job.id} value={job.id}>
                    {job.title} - {job.company_name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category *
              </label>
              <select
                name="category_id"
                value={formData.category_id}
                onChange={handleInputChange}
                className="w-full p-2 border border-gray-300 rounded"
                required
              >
                <option value="">Select Category</option>
                {Array.isArray(categories) && categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="flex justify-end gap-2">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
            )}
            
            <button
              type="submit"
              className="flex items-center gap-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              {editingId ? (
                <>
                  <Save size={16} />
                  Update
                </>
              ) : (
                <>
                  <Plus size={16} />
                  Add Mapping
                </>
              )}
            </button>
          </div>
        </form>
      </div>
      
      {/* Table of mappings */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {mappings.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-4 text-center text-gray-500">No mappings found</td>
              </tr>
            ) : (
              mappings.map((mapping) => (
                <tr key={mapping.mapping_id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {mapping.mapping_id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {mapping.job?.title || 'N/A'}
                    </div>
                    <div className="text-sm text-gray-500">
                      {mapping.job?.company_name || ''}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {mapping.category?.name || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {mapping.created_at ? new Date(mapping.created_at).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(mapping)}
                        className="text-indigo-600 hover:text-indigo-900"
                        title="Edit"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(mapping.mapping_id)}
                        className="text-red-600 hover:text-red-900"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}