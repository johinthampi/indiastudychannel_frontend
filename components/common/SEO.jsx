"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import TextInput from "./forms/text-input";
import TextAreaInput from "./forms/text-area-input";
import ImageUploadInput from "./forms/image-file-upload";
import CreateGrid from "./create-items/create-grid";
import RichTextEditorInput from "./forms/rich-text-input";

const SEO = ({ control }) => {

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <CreateGrid >
          <TextInput
            control={control}
            name="meta_title"
            label="Meta Title"
            placeholder="e.g., Name - Premium Collection"
          // className="bg-white border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
          />

          <TextAreaInput
            control={control}
            name="meta_description"
            label="Meta Description"
            placeholder="Write a short description..."
          />

          <TextInput
            control={control}
            name="meta_keywords"
            label="Keywords"
            placeholder="e.g., Name - Premium Collection"
          // className="bg-white border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
          />

          <TextInput
            control={control}
            name="og_title"
            label="Open Graph Title"
            placeholder="e.g., Name - Premium Collection"
          // className="bg-white border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
          />

          <TextAreaInput
            control={control}
            name="og_description"
            label="Open Graph Description"
            placeholder="Write a short description..."
          // isRequired
          />

          <ImageUploadInput
            control={control}
            name="og_image"
            label="Open Graph Image"
            recommendedSize="800x600"
            // isRequired
            description={'This image will be used when sharing the product on social media platforms'}
          />

          <RichTextEditorInput
            control={control}
            name="bottom_description"
            label="Bottom Description"
            placeholder="Write the detailed bottom content..."
          />

        </CreateGrid>

      </div>

    </div>
  );
};

export default SEO;
