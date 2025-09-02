import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

const RadioInput = ({
  control,
  name,
  label,
  options = [],
  isRequired = false,
  className = "",
  onChange,
  rules = {},
}) => {

  const mergedRules = {
    ...rules,
    required: isRequired ? `${label || "This field"} is required` : false,
  };

  return (
    <FormField
      control={control}
      name={name}
      rules={mergedRules}
      render={({ field, fieldState }) => (
        <FormItem>
          {label && (
            <FormLabel className="text-sm font-medium text-gray-700">
              {label}
              {isRequired && " *"}
            </FormLabel>
          )}
          <FormControl>
            <div className={`flex items-center gap-4 ${className}`}>
              {options.map(({ label, value }) => (
                <label key={value} className="flex items-center space-x-2">
                  <Input
                    type="radio"
                    value={value}
                    checked={field.value === value}
                    onChange={(e) => {
                      field.onChange(e.target.value);
                      if (onChange) {
                        onChange(e); 
                      }
                    }}
                    className="w-4 h-4"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default RadioInput;
