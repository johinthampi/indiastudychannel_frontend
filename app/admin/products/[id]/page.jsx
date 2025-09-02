"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const ProductDetailsPage = ({ params }) => {
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch product details based on the ID from the URL
  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/product/${params.id}`,
          {
            credentials: "include",
          }
        );

        if (response.ok) {
          const result = await response.json();
          console.log(result, "res...");
          setProduct(result.data);
        } else {
          const error = await response.json();
          toast.error(`Error: ${error.message}`);
        }
      } catch (error) {
        console.error("Error fetching product details:", error);
        toast.error("An error occurred while fetching product details.");
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#000]"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center p-8 text-gray-500">Product not found.</div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="bg-white shadow rounded-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-800">{product.name}</h1>
            <span className="px-3 py-1 text-sm rounded-full bg-blue-100 text-[#000]">
              {product.status}
            </span>
          </div>
        </div>

        {/* Product Information */}
        <div className="p-6">
          <h2 className="text-lg font-medium text-gray-800 mb-4">
            Product Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-4 rounded">
              <h3 className="text-sm text-gray-500 mb-1">Primary Category</h3>
              <p className="font-medium">
                {product.primary_category_id || "Not categorized"}
              </p>
            </div>
          </div>
        </div>

        {/* Variants */}
        <div className="px-6 pb-6">
          <h2 className="text-lg font-medium text-gray-800 mb-4">Variants</h2>
          {product.variants && product.variants.length > 0 ? (
            <div className="grid gap-4">
              {product.variants.map((variant, index) => (
                <div key={index} className="bg-gray-50 p-4 rounded">
                  <div className="flex justify-between">
                    <h3 className="font-medium">{variant.title}</h3>
                    <span className="text-[#000] font-medium">
                      ${variant.default_price}
                    </span>
                  </div>
                  {variant.description && (
                    <p className="text-sm text-gray-600 mt-2">
                      {variant.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No variants available.</p>
          )}
        </div>

        {/* Media */}
        <div className="px-6 pb-6">
          <h2 className="text-lg font-medium text-gray-800 mb-4">Media</h2>
          {product.media && product.media.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {product.media.map((media, index) => (
                <div key={index} className="bg-gray-50 rounded overflow-hidden">
                  {media.file_type === "Image" ? (
                    <div className="h-40 overflow-hidden">
                      <img
                        src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/uploads/${media.filename}`}
                        alt={media.media_name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : media.file_type === "Video" ? (
                    <video controls className="w-full h-40 object-cover">
                      <source
                        src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/uploads/${media.filename}`}
                        type="video/mp4"
                      />
                      Your browser does not support the video tag.
                    </video>
                  ) : (
                    <div className="h-40 flex items-center justify-center bg-gray-100">
                      <span className="text-gray-400">File</span>
                    </div>
                  )}
                  <div className="p-3">
                    <p
                      className="text-sm font-medium truncate"
                      title={media.media_name}
                    >
                      {media.media_name}
                    </p>
                    <p className="text-xs text-gray-500">{media.file_type}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No media available.</p>
          )}
        </div>

        {/* Back Button */}
        <div className="px-6 pb-6">
          <button
            onClick={() => router.push("/admin/products")}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Back to Products
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsPage;
