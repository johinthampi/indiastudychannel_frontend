import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import Image from "next/image";

export default function ImageInput({ label, value, onChange, required }) {
  const [preview, setPreview] = useState(value);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
        onChange(file);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="mb-4">
      <Label className="block text-sm font-medium mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </Label>
      <div className="mt-2 flex items-center gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => document.getElementById("image-input").click()}
        >
          Choose Image
        </Button>
        <input
          id="image-input"
          type="file"
          accept="image/*"
          // onChange={handleFileChange}
          className="hidden"
          required={required}
        />
      </div>
      {preview && (
        <div className="mt-4 relative w-48 h-48">
          <Image
            src={preview}
            alt="Preview"
            fill
            className="object-cover rounded-md"
          />
        </div>
      )}
    </div>
  );
}