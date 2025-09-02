'use client'

import React from 'react';
import { Input } from "@/components/ui/input"; // Import Input from shadcn/ui
import { Label } from "@/components/ui/label"; // Import Label from shadcn/ui
import { FormControl, FormField, FormItem } from "@/components/ui/form"; // Import Form components

const SystemVideoInput = ({ label, placeholder, value, onChange }) => {
  return (
    <FormField>
      <FormItem className="space-y-3">
        <Label htmlFor={label}>{label}</Label>
        <FormControl>
          <Input
            type="text"
            id={label}
            placeholder={placeholder || "Enter video URL or system path"}
            value={value}
            onChange={onChange}
          />
        </FormControl>
      </FormItem>
    </FormField>
  );
};

export default SystemVideoInput; 