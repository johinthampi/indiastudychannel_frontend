'use client'

import React from 'react';
import { Label } from "@/components/ui/label"; // Import Label from shadcn/ui
import { FormControl, FormField, FormItem } from "@/components/ui/form"; // Import Form components

const VideoInput = ({ label, value, onChange }) => {
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    onChange(file); // Pass the file object to onChange
  };

  return (
    <FormField>
      <FormItem className="space-y-3">
        <Label>{label}</Label>
        <FormControl>
          <input
            type="file"
            accept="video/*"
            className="block w-full text-sm text-gray-500 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary/80" // Basic styling for file input
            onChange={handleFileChange}
          />
        </FormControl>
        {value && typeof value !== 'string' && ( // Display preview if value is a File object
          <div className="mt-2">
            <video src={URL.createObjectURL(value)} controls className="max-h-48 rounded-md" />
          </div>
        )}
        {value && typeof value === 'string' && ( // Display preview if value is a URL string
          <div className="mt-2">
            <video src={value} controls className="max-h-48 rounded-md" />
          </div>
        )}
      </FormItem>
    </FormField>
  );
};

export default VideoInput; 