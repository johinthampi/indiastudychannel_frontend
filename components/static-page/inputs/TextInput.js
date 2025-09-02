'use client'

import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormControl, FormField, FormItem } from "@/components/ui/form";

const TextInput = ({ label, placeholder, value, onChange, fieldKey }) => {
  return (
    <FormField>
      <FormItem className="space-y-3">
        <FormControl>
          <Input
            id={fieldKey}
            placeholder={placeholder}
            value={value}
            // onChange={onChange}
          />
        </FormControl>
        <Label htmlFor={fieldKey}>{label}</Label>
      </FormItem>
    </FormField>
  );
};

export default TextInput; 