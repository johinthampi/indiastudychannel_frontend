import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export default function TextArea({ label, placeholder, value, onChange, required, rows = 4 }) {
  return (
    <div className="mb-4">
      <Label className="block text-sm font-medium mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </Label>
      <Textarea
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        rows={rows}
        className="w-full min-h-[100px]"
      />
    </div>
  );
}