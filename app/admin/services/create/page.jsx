"use client";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { useForm, useFieldArray } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import RichTextEditor from "@/components/RichTextEditor";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "react-hot-toast";

// Function to extract text from HTML content
function extractTextFromHTML(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  return doc.body.textContent?.trim() || "";
}

// Schema Validation for Services
const formSchema = z.object({
  service_name: z.string().min(3, "Service name must be at least 3 characters"),
  title: z.string().min(3, "Title must be at least 3 characters"),
  short_description: z
    .string()
    .min(10, "Short description must be at least 10 characters"),
  top_description: z
    .string()
    .refine((value) => extractTextFromHTML(value).length >= 10, {
      message: "Top description must be at least 10 characters",
    }),
  sections: z.array(
    z.object({
      heading: z
        .string()
        .min(3, "Section heading must be at least 3 characters"),
      content: z
        .string()
        .refine((value) => extractTextFromHTML(value).length >= 5, {
          message: "Section content must be at least 5 characters",
        }),
    })
  ),
  bottom_description: z
    .string()
    .refine((value) => extractTextFromHTML(value).length >= 10, {
      message: "Bottom description must be at least 10 characters",
    }),
  is_published: z.boolean().optional().default(false),
  premium: z.boolean().optional().default(false),
});

export default function CreateService() {
  const { data: session } = useSession();
  const form = useForm({
    mode: "onTouched",
    resolver: zodResolver(formSchema),
    defaultValues: {
      service_name: "",
      title: "",
      short_description: "",
      top_description: "",
      sections: [{ heading: "", content: "" }],
      bottom_description: "",
      is_published: false,
      premium: false,
    },
  });
  const { handleSubmit, reset, control, setValue } = form;
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "sections",
  });

  const onSubmit = async (data) => {
    const formData = {
      service_name: data.service_name,
      title: data.title,
      short_description: data.short_description,
      top_description: data.top_description,
      bottom_description: data.bottom_description,
      sections: data.sections,
      is_published: data.is_published,
      premium: data.premium,
    };

    try {
      toast.loading("Saving...", { id: "saving" });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/services/create`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
          body: JSON.stringify(formData),
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success("Service created successfully!", { id: "saving" });

        // Reset form with default values
        form.reset({
          service_name: "",
          title: "",
          short_description: "",
          top_description: "",
          bottom_description: "",
          sections: [{ heading: "", content: "" }],
          is_published: false,
          premium: false,
        });

        // Manually clear the Rich Text Editors
        form.setValue("top_description", "");
        form.setValue("bottom_description", "");
        fields.forEach((_, index) =>
          form.setValue(`sections.${index}.content`, "")
        );

        // Force re-render for rich text editors
        setTimeout(() => {
          form.setValue("top_description", "");
          form.setValue("bottom_description", "");
        }, 0);
      } else {
        toast.error(result.err || "Something went wrong!", { id: "saving" });
      }
    } catch (error) {
      toast.error("Error submitting form: " + error.message, { id: "saving" });
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-5  bg-gray-50 p-6 my-10 rounded-lg shadow-md">
      <h1 className="text-2xl font-semibold mb-4">Create Service</h1>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Service Name Input */}
          <FormField
            control={form.control}
            name="service_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Service Name</FormLabel>
                <FormControl>
                  <Input
                    className="bg-white"
                    placeholder="Enter service name"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Title Input */}
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input
                    className="bg-white"
                    placeholder="Enter service title"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Short Description */}
          <FormField
            control={form.control}
            name="short_description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Short Description</FormLabel>
                <FormControl>
                  <Textarea
                    className="bg-white"
                    placeholder="Enter a brief summary"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Top Description - Rich Text Editor */}
          <FormField
            control={form.control}
            name="top_description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Top Description</FormLabel>
                <FormControl>
                  <RichTextEditor
                    content={field.value}
                    onChange={field.onChange}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Dynamic Sections */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Sections</h3>
            {fields.map((section, index) => (
              <div
                key={section.id}
                className="p-4 border rounded-lg space-y-4 bg-white"
              >
                <FormField
                  control={form.control}
                  name={`sections.${index}.heading`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Section Heading</FormLabel>
                      <FormControl>
                        <Input
                          className="bg-white"
                          placeholder="Enter section heading"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name={`sections.${index}.content`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Section Content</FormLabel>
                      <FormControl>
                        <RichTextEditor
                          content={field.value}
                          onChange={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {fields.length > 1 && (
                  <Button
                    variant="destructive"
                    type="button"
                    onClick={() => remove(index)}
                  >
                    Remove Section
                  </Button>
                )}
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => append({ heading: "", content: "" })}
          >
            Add Section
          </Button>

          {/* Bottom Description - Rich Text Editor */}
          <FormField
            control={form.control}
            name="bottom_description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bottom Description</FormLabel>
                <FormControl>
                  <RichTextEditor
                    content={field.value}
                    onChange={field.onChange}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Is Published Checkbox */}
          <FormField
            control={form.control}
            name="is_published"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Is Published</FormLabel>
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Premium Checkbox */}
          <FormField
            control={form.control}
            name="premium"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Premium</FormLabel>
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button className="mt-4">Submit</Button>
        </form>
      </Form>
    </div>
  );
}
