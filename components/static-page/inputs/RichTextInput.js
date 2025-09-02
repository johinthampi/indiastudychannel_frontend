'use client'

import React from 'react';
import { Textarea } from "@/components/ui/textarea"; // Import Textarea from shadcn/ui
import { Label } from "@/components/ui/label"; // Import Label from shadcn/ui
import { FormControl, FormField, FormItem } from "@/components/ui/form"; // Import Form components

const RichTextInput = ({ label, value, onChange }) => {
  return (
    <FormField>
      <FormItem className="space-y-3">
        <Label htmlFor={label}>{label}</Label>
        <FormControl>
          <Textarea
            id={label}
            rows={5}
            value={value}
            // onChange={e => onChange(e.target.value)} // onChange should pass the value directly
          />
        </FormControl>
        <p className="mt-1 text-sm text-gray-500">Basic Rich Text Input (replace with a proper editor later)</p>
      </FormItem>
    </FormField>
  );
};

export default RichTextInput; 