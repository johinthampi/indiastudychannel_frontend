import React from 'react'
import { Input } from "@/components/ui/input"
import { RefreshCw } from "lucide-react"

function Slug({ title, value, onChange }) {
  const generateSlug = () => {
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    onChange(slug);
  };

  return (
    <div className="relative">
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter slug"
        className="pr-10"
      />
      <button
        type="button"
        onClick={generateSlug}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full transition-colors"
        title="Generate slug from title"
      >
        <RefreshCw className="h-4 w-4 text-gray-500" />
      </button>
    </div>
  )
}

export default Slug
