"use client";

import { Controller } from "react-hook-form";
import { Switch } from "@/components/ui/switch";

const ToggleSwitch = ({
  control,
  name,
  label = "",
  isRequired = false,
  defaultValue = false,
  className = "",
  disabled = false,
  color
}) => {
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue}
      rules={{ required: isRequired }}
      render={({ field: { onChange, value }, fieldState: { error } }) => (
        <div className="flex items-center space-x-4">
          <Switch
            checked={value}
            onCheckedChange={onChange}
            disabled={disabled}
            className={`data-[state=checked]:bg-${color || 'blue'}-600 ${className} ${error ? "border-red-500" : ""}`}
          />
          {label && <span className="text-sm text-gray-600">{label}{isRequired && " *"}</span>}
        </div>
      )}
    />
  );
};

export default ToggleSwitch;
