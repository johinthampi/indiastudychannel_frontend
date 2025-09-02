"use client";
import { useState, useRef } from "react";
import Image from "next/image";
import { Edit, Trash } from "lucide-react";
import { Label } from "@/components/ui/label";

const ImageUpload = ({
  onImageUpload,
  aspectRatio = "1/1",
  label = "Upload Image",
  recommendedSize = "400x400",
  showEdit = false,
  showDelete = false,
  onEditClick,
  onDeleteClick,
  description
}) => {
  const [preview, setPreview] = useState(null);
  const [isHovered, setIsHovered] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
        onImageUpload(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setPreview(null);
    onDeleteClick?.();
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (fileInputRef.current) {
      fileInputRef.current.value = ''; // Clear the input to allow same file selection
      fileInputRef.current.click();
    }
    onEditClick?.();
  };

  return (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold text-gray-800">{label}</h3>

      <div
        className={`relative bg-gray-100 rounded-lg overflow-hidden group`}
        style={{ aspectRatio }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {preview ? (
          <>
            <Image
              src={preview}
              alt="Preview"
              fill
              className="object-cover pointer-events-none"
            />
            {(isHovered && (showEdit || showDelete)) && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center gap-4">
                {showEdit && (
                  <button
                    onClick={handleEdit}
                    className="p-1 hover:bg-gray-100/10 rounded-full z-50"
                  >
                    <Edit
                      className="h-5 w-5 text-white hover:text-gray-200 transition-colors"
                    />
                  </button>
                )}
                {showDelete && (
                  <button
                    onClick={handleDelete}
                    className="p-1 hover:bg-gray-100/10 rounded-full z-50"
                  >
                    <Trash
                      className="h-5 w-5 text-red-400 hover:text-red-300 transition-colors"
                    />
                  </button>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 p-4">
            <span className="text-xs">Upload</span>
          </div>
        )}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageChange}
          accept="image/*"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>
      <p className="text-xs text-gray-500">Recommended size: {recommendedSize}</p>
      
    </div>
  );
};

export default ImageUpload;
