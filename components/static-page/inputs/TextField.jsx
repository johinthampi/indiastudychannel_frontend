import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function TextField({ label, placeholder, value, onChange, required }) {
  return (
    <div className="mb-4">
      <Label className="block text-sm font-medium mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </Label>
      <Input
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        className="w-full"
      />
    </div>
  );
}