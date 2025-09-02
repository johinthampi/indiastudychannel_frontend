import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"

const TextAreaInput = ({
  control,
  name,
  label,
  placeholder = "",
  className = "",
  isRequired = false,
  value,
  defaultValue = "",
  onChange,
  disabled = false,
  rows = 4,
}) => {
  return (
    <FormField
      control={control}
      name={name}
      defaultValue={defaultValue}
      rules={{
        required: isRequired ? `${label || "This field"} is required` : false,
      }}
      render={({ field, fieldState }) => (
        <FormItem>
          {label && (
            <FormLabel className="text-sm font-medium text-gray-700">
              {label}
              {isRequired && ' *'}
            </FormLabel>
          )}
          <FormControl>
            <Textarea
              {...field}
              placeholder={placeholder}
              disabled={disabled}
              rows={rows}
              className={`w-full ${className} ${fieldState?.error ? 'border-red-500' : ''}`}
              value={field.value ?? value ?? ""}
              onChange={(e) => {
                field.onChange(e.target.value);
                onChange?.(e);
              }}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default TextAreaInput;
