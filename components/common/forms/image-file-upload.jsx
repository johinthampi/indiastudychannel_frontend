"use client";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Edit, Trash } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";

const ImageUploadInput = ({
    control,
    name,
    label = "Upload Image",
    aspectRatio = "1/1",
    recommendedSize = "400x400",
    showEdit = true,
    showDelete = true,
    isRequired = false,
    description,
}) => {
    const fileInputRef = useRef(null);
    const [isHovered, setIsHovered] = useState(false);
    const [previewUrl, setPreviewUrl] = useState(null);

    useEffect(() => {
        return () => {
            // Cleanup object URL on unmount
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    return (
        <FormField
            control={control}
            name={name}
            rules={{
                required: isRequired ? `${label || "This field"} is required` : false,
            }}
            render={({ field, fieldState }) => {
                useEffect(() => {
                    if (field.value instanceof File) {
                        const objectUrl = URL.createObjectURL(field.value);
                        setPreviewUrl(objectUrl);
                        return () => URL.revokeObjectURL(objectUrl); // Cleanup when value changes
                    } else {
                        setPreviewUrl(null);
                    }
                }, [field.value]);

                const handleImageChange = (e) => {
                    const file = e.target.files[0];
                    if (file) {
                        field.onChange(file); // Store raw File object
                    }
                };

                const handleDelete = (e) => {
                    e.preventDefault();
                    field.onChange(null);
                    setPreviewUrl(null);
                };

                const handleEdit = (e) => {
                    e.preventDefault();
                    fileInputRef.current.value = "";
                    fileInputRef.current.click();
                };

                return (
                    <FormItem>
                        {label && (
                            <FormLabel className="text-sm font-medium text-gray-700">
                                {label}
                                {isRequired && " *"}
                            </FormLabel>
                        )}
                        <FormControl>
                            <div className="space-y-2">
                                <div
                                    className="relative bg-gray-100 rounded-lg overflow-hidden group"
                                    style={{ aspectRatio }}
                                    onMouseEnter={() => setIsHovered(true)}
                                    onMouseLeave={() => setIsHovered(false)}
                                >
                                    {previewUrl ? (
                                        <>
                                            <Image
                                                src={previewUrl}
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
                                                            <Edit className="h-5 w-5 text-white hover:text-gray-200 transition-colors" />
                                                        </button>
                                                    )}
                                                    {showDelete && (
                                                        <button
                                                            onClick={handleDelete}
                                                            className="p-1 hover:bg-gray-100/10 rounded-full z-50"
                                                        >
                                                            <Trash className="h-5 w-5 text-red-400 hover:text-red-300 transition-colors" />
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
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    />
                                </div>
                                <p className="text-xs text-gray-500">Recommended size: {recommendedSize}</p>

                                {
                                    description &&
                                    <p className="text-xs text-gray-500 mt-1">
                                        {description}
                                    </p>
                                }
                            </div>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                );
            }}
        />
    );
};

export default ImageUploadInput;
