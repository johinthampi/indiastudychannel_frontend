'use client'

import React from 'react';
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { FormControl, FormField, FormItem } from "@/components/ui/form";

const TextAreaInput = ({ label, placeholder, value, onChange }) => {
  return (
    <FormField>
      <FormItem className="space-y-3">
        <Label htmlFor={label}>{label}</Label>
        <FormControl>
          <Textarea
            id={label}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            rows={3}
          />
        </FormControl>
      </FormItem>
    </FormField>
  );
};

export default TextAreaInput; 