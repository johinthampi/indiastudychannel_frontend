"use client";

import { useState, useEffect } from "react";

const ProductCategoryForm = ({
  categories,
  onAddProduct,
  onAddCategory,
  editingProduct,
  onUpdateProduct,
  onCancelEdit,
}) => {
  const [product, setProduct] = useState({
    name: "",
    status: "",
    primary_category_id: "",
    variants: [],
    media: [],
  });
  const [newCategory, setNewCategory] = useState({
    name: "",
    status: "",
  });
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [activeTab, setActiveTab] = useState("product");

  // Handle product form submission
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    if (editingProduct) {
      await onUpdateProduct({ ...product, id: editingProduct.id }); // Call update function
    } else {
      await onAddProduct(product); // Call add function
    }
  };

  // Handle category form submission
  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    const newCategoryData = await onAddCategory(newCategory); // Call the API via the parent component
    if (newCategoryData) {
      setProduct((prev) => ({
        ...prev,
        primary_category_id: newCategoryData.id, // Update the selected category
      }));
      setShowCategoryForm(false); // Hide the category form
    }
  };

  // Add a new variant
  const addVariant = () => {
    setProduct({
      ...product,
      variants: [
        ...product.variants,
        {
          title: "",
          description: "",
          specification: "",
          default_price: "",
          status: "",
        },
      ],
    });
  };

  // Update a variant
  const updateVariant = (index, field, value) => {
    const updatedVariants = [...product.variants];
    updatedVariants[index][field] = value;
    setProduct({ ...product, variants: updatedVariants });
  };

  // Remove a variant
  const removeVariant = (index) => {
    const updatedVariants = [...product.variants];
    updatedVariants.splice(index, 1);
    setProduct({ ...product, variants: updatedVariants });
  };

  // Add a new media file
  const addMedia = () => {
    setProduct({
      ...product,
      media: [
        ...product.media,
        {
          media_name: "",
          filename: "",
          file_type: "Image",
          status: "",
        },
      ],
    });
  };

  // Update a media file
  const updateMedia = (index, field, value) => {
    const updatedMedia = [...product.media];
    updatedMedia[index][field] = value;
    setProduct({ ...product, media: updatedMedia });
  };

  // Remove a media item
  const removeMedia = (index) => {
    const updatedMedia = [...product.media];
    updatedMedia.splice(index, 1);
    setProduct({ ...product, media: updatedMedia });
  };

  useEffect(() => {
    if (editingProduct) {
      setProduct({
        name: editingProduct.name,
        status: editingProduct.status,
        primary_category_id: editingProduct.primary_category_id,
        variants: editingProduct.variants || [],
        media: editingProduct.media || [],
      });
    } else {
      // Reset the form if not editing
      setProduct({
        name: "",
        status: "",
        primary_category_id: "",
        variants: [],
        media: [],
      });
    }
  }, [editingProduct]);

  return (
    <div className="max-w-7xl mx-auto  overflow-hidden">
      <div className="border-b border-gray-200">
        <nav className="flex">
          <button
            onClick={() => setActiveTab("product")}
            className={`px-6 py-4 text-sm font-medium ${
              activeTab === "product"
                ? "border-b-2 border-blue-500 text-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Product Details
          </button>
          <button
            onClick={() => setActiveTab("variants")}
            className={`px-6 py-4 text-sm font-medium ${
              activeTab === "variants"
                ? "border-b-2 border-blue-500 text-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Variants
          </button>
          <button
            onClick={() => setActiveTab("media")}
            className={`px-6 py-4 text-sm font-medium ${
              activeTab === "media"
                ? "border-b-2 border-blue-500 text-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Media
          </button>
        </nav>
      </div>

      <form onSubmit={handleProductSubmit} className="p-6">
        {/* Product Details Tab */}
        {activeTab === "product" && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Product Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Name
                </label>
                <input
                  type="text"
                  value={product.name}
                  onChange={(e) =>
                    setProduct({ ...product, name: e.target.value })
                  }
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                  placeholder="Enter product name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={product.status}
                  onChange={(e) =>
                    setProduct({ ...product, status: e.target.value })
                  }
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Primary Category
              </label>
              <div className="flex gap-2">
                <select
                  value={product.primary_category_id}
                  onChange={(e) =>
                    setProduct({
                      ...product,
                      primary_category_id: e.target.value,
                    })
                  }
                  className="flex-1 p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowCategoryForm(!showCategoryForm)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition"
                >
                  {showCategoryForm ? "Cancel" : "New Category"}
                </button>
              </div>
            </div>

            {showCategoryForm && (
              <div className="mt-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Create New Category
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category Name
                    </label>
                    <input
                      type="text"
                      value={newCategory.name}
                      onChange={(e) =>
                        setNewCategory({ ...newCategory, name: e.target.value })
                      }
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                      placeholder="Enter category name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <select
                      value={newCategory.status}
                      onChange={(e) =>
                        setNewCategory({
                          ...newCategory,
                          status: e.target.value,
                        })
                      }
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="">Select status</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={handleCategorySubmit}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                  >
                    Add Category
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Variants Tab */}
        {activeTab === "variants" && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">
                Product Variants
              </h2>
              <button
                type="button"
                onClick={addVariant}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition flex items-center gap-2"
              >
                <span>Add Variant</span>
              </button>
            </div>

            {product.variants.length === 0 ? (
              <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                <p className="text-gray-500">
                  No variants added yet. Click "Add Variant" to create one.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {product.variants.map((variant, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-lg overflow-hidden"
                  >
                    <div className="bg-gray-50 px-4 py-3 flex justify-between items-center">
                      <h3 className="font-medium">
                        Variant {index + 1}: {variant.title || "Untitled"}
                      </h3>
                      <button
                        type="button"
                        onClick={() => removeVariant(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Title
                        </label>
                        <input
                          type="text"
                          value={variant.title}
                          onChange={(e) =>
                            updateVariant(index, "title", e.target.value)
                          }
                          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          required
                          placeholder="Variant title"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Default Price
                        </label>
                        <input
                          type="number"
                          value={variant.default_price}
                          onChange={(e) =>
                            updateVariant(
                              index,
                              "default_price",
                              e.target.value
                            )
                          }
                          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          required
                          min="0"
                          step="0.01"
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Status
                        </label>
                        <select
                          value={variant.status}
                          onChange={(e) =>
                            updateVariant(index, "status", e.target.value)
                          }
                          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          required
                        >
                          <option value="">Select status</option>
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Specification
                        </label>
                        <input
                          type="text"
                          value={variant.specification}
                          onChange={(e) =>
                            updateVariant(
                              index,
                              "specification",
                              e.target.value
                            )
                          }
                          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          required
                          placeholder="Size, color, etc."
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Description
                        </label>
                        <textarea
                          value={variant.description}
                          onChange={(e) =>
                            updateVariant(index, "description", e.target.value)
                          }
                          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          required
                          rows="3"
                          placeholder="Variant description"
                        ></textarea>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Media Tab */}
        {activeTab === "media" && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Product Media</h2>
              <button
                type="button"
                onClick={addMedia}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition flex items-center gap-2"
              >
                <span>Add Media</span>
              </button>
            </div>

            {product.media.length === 0 ? (
              <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                <p className="text-gray-500">
                  No media added yet. Click "Add Media" to upload files.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {product.media.map((media, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-lg overflow-hidden"
                  >
                    <div className="bg-gray-50 px-4 py-3 flex justify-between items-center">
                      <h3 className="font-medium">
                        {media.file_type}: {media.media_name || "Untitled"}
                      </h3>
                      <button
                        type="button"
                        onClick={() => removeMedia(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="p-4 space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Media Name
                        </label>
                        <input
                          type="text"
                          value={media.media_name}
                          onChange={(e) =>
                            updateMedia(index, "media_name", e.target.value)
                          }
                          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          required
                          placeholder="Enter media name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          File Type
                        </label>
                        <select
                          value={media.file_type}
                          onChange={(e) =>
                            updateMedia(index, "file_type", e.target.value)
                          }
                          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          required
                        >
                          <option value="Image">Image</option>
                          <option value="Video">Video</option>
                          <option value="Document">Document</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Status
                        </label>
                        <select
                          value={media.status}
                          onChange={(e) =>
                            updateMedia(index, "status", e.target.value)
                          }
                          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          required
                        >
                          <option value="">Select status</option>
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Upload File
                        </label>
                        <div className="border border-dashed border-gray-300 rounded-md p-4 text-center">
                          <input
                            type="file"
                            onChange={(e) => {
                              const file = e.target.files[0];
                              if (file) {
                                updateMedia(index, "file", file);
                              }
                            }}
                            className="hidden"
                            id={`file-upload-${index}`}
                          />
                          <label
                            htmlFor={`file-upload-${index}`}
                            className="cursor-pointer px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition inline-block"
                          >
                            Choose File
                          </label>
                          <p className="mt-2 text-sm text-gray-500">
                            {media.filename || "No file selected"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Submit Button - Always visible */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="flex justify-end">
            {editingProduct && (
              <button
                type="button"
                onClick={onCancelEdit}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md mr-4 hover:bg-gray-300 transition"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
            >
              {editingProduct ? "Update Product" : "Save Product"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ProductCategoryForm;
