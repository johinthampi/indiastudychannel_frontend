import RichTextEditor from "@/components/RichTextEditor";
import { Label } from "@/components/ui/label";

export default function RichTextInput({ label, value, onChange, required }) {
  return (
    <div className="mb-4">
      <Label className="block text-sm font-medium mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </Label>
      <div className="border rounded-md">
        <RichTextEditor
          content={value}
          onChange={onChange}
        />
      </div>
    </div>
  );
}