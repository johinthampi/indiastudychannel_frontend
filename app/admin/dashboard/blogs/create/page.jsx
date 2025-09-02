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
import { Checkbox } from "@/components/ui/checkbox"; // ✅ Import Checkbox Component
import { toast } from "react-hot-toast";

// Function to extract text from HTML content
function extractTextFromHTML(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  return doc.body.textContent?.trim() || "";
}

// Schema Validation
const formSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  bannerImage: z.instanceof(File).optional(), // Accept File object and make it optional
  shortDescription: z
    .string()
    .min(10, "Short description must be at least 10 characters"),
  topDescription: z
    .string()
    .refine((value) => extractTextFromHTML(value).length >= 10, {
      message: "Top description must be at least 10 characters",
    }),
  sections: z.array(
    z.object({
      title: z.string().min(3, "Section title must be at least 3 characters"),
      content: z
        .string()
        .refine((value) => extractTextFromHTML(value).length >= 5, {
          message: "Section content must be at least 5 characters",
        }),
    })
  ),
  bottomDescription: z
    .string()
    .refine((value) => extractTextFromHTML(value).length >= 10, {
      message: "Bottom description must be at least 10 characters",
    }),
  publish: z.boolean().default(false),
  premium: z.boolean().default(false),
});

export default function Home() {
  const { data: session } = useSession();
  const form = useForm({
    mode: "onTouched",
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      bannerImage: "",
      shortDescription: "",
      topDescription: "",
      sections: [{ title: "", content: "" }],
      bottomDescription: "",
      publish: false, // ✅ Default value
      premium: false, // ✅ Default value
      sections: [{ title: "", content: "" }],
    },
  });
  const { handleSubmit, reset, control, setValue } = form;
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "sections",
  });

  const onSubmit = async (data) => {
    const formData = new FormData();

    // Append fields
    formData.append("title", data.title);
    formData.append("description", data.shortDescription);
    formData.append("short_description", data.shortDescription);
    formData.append("top_description", data.topDescription);
    formData.append("bottom_description", data.bottomDescription);
    formData.append("is_published", data.publish);
    formData.append("premium", data.premium);
    formData.append("sections", JSON.stringify(data.sections));

    // Append banner image if exists
    if (data.bannerImage instanceof File) {
      formData.append("image", data.bannerImage);
    }

    try {
      toast.loading("Saving...", { id: "saving" });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/blogs/create`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
          body: formData,
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success("Blog created successfully!", { id: "saving" });

        // ✅ Reset form with default values
        form.reset({
          title: "",
          shortDescription: "",
          topDescription: "",
          bottomDescription: "",
          publish: false,
          premium: false,
          sections: [{ title: "", content: "" }], // Reset sections
        });

        // ✅ Manually clear the Rich Text Editors
        form.setValue("topDescription", "");
        form.setValue("bottomDescription", "");
        fields.forEach((_, index) =>
          form.setValue(`sections.${index}.content`, "")
        );

        // ✅ Force re-render for rich text editors
        setTimeout(() => {
          form.setValue("topDescription", "");
          form.setValue("bottomDescription", "");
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
      <h1 className="text-2xl font-semibold mb-4">Create Blog</h1>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
                    placeholder="Enter blog title"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Banner Image Upload */}
          <FormField
            control={form.control}
            name="bannerImage"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Banner Image</FormLabel>
                <FormControl>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        field.onChange(file); // Store the File object
                      }
                    }}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          {/* Short Description */}
          <FormField
            control={form.control}
            name="shortDescription"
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
            name="topDescription"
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
                  name={`sections.${index}.title`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Section Title</FormLabel>
                      <FormControl>
                        <Input
                          className="bg-white"
                          placeholder="Enter section title"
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
            onClick={() => append({ title: "", content: "" })}
          >
            Add Section
          </Button>

          {/* Bottom Description - Rich Text Editor */}
          <FormField
            control={form.control}
            name="bottomDescription"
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

          {/* ✅ Publish Checkbox */}
          <FormField
            control={form.control}
            name="publish"
            render={({ field }) => (
              <FormItem className="flex items-center space-x-2">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <FormLabel>Publish</FormLabel>
              </FormItem>
            )}
          />

          {/* ✅ Premium Checkbox */}
          <FormField
            control={form.control}
            name="premium"
            render={({ field }) => (
              <FormItem className="flex items-center space-x-2">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <FormLabel>Premium</FormLabel>
              </FormItem>
            )}
          />

          <Button className="mt-4">Submit</Button>
        </form>
      </Form>
    </div>
  );
}
