import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import slugify from "slugify";

const TextInput = ({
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
  type = "text",
  isSlug = false,
  watchKey // 👈 this is the name of the field to watch (e.g., "event_name")
}) => {
  const { setValue } = useFormContext();
  const watchedValue = useWatch({ name: watchKey, control });

  useEffect(() => {
    if (isSlug && watchKey && watchedValue) {
      const generatedSlug = slugify(watchedValue, { lower: true, strict: true });
      setValue(name, generatedSlug);
    }
  }, [watchedValue, isSlug, watchKey, name, setValue]);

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
            <Input
              {...field}
              type={type}
              placeholder={placeholder}
              disabled={disabled}
              className={`w-full ${className} ${fieldState?.error ? 'border-red-500' : ''}`}
              value={field.value ?? value ?? ""}
              onChange={(e) => {
                const inputValue = e.target.value;
                const processedValue = isSlug
                  ? slugify(inputValue, { lower: true, strict: true })
                  : inputValue;

                field.onChange(processedValue); // update RHF state
                onChange?.({ ...e, target: { ...e.target, value: processedValue } }); // optional external onChange
              }}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default TextInput;
