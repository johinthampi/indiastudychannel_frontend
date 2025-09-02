"use client";
import { useForm } from "react-hook-form";
import { useSession } from "next-auth/react";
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
import { toast } from "react-hot-toast";

// Schema Validation
const formSchema = z.object({
  name: z.string().min(3, "Category name must be at least 3 characters"),
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  meta_title: z.string().min(3, "Meta title must be at least 3 characters"),
  meta_description: z
    .string()
    .min(10, "Meta description must be at least 10 characters"),
  status: z.number().default(0), // Default: Not Reviewed
});

export default function CreateCategory() {
  const { data: session } = useSession();
  const form = useForm({
    mode: "onTouched",
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      title: "",
      description: "",
      meta_title: "",
      meta_description: "",
      status: 0,
    },
  });

  const { handleSubmit, reset, setValue } = form;

  const onSubmit = async (data) => {
    try {
      toast.loading("Saving category...", { id: "saving" });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/category`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json", // Optional, for consistency
            Authorization: `Bearer ${session.accessToken}`,
          },
          body: JSON.stringify(data),
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success("Category created successfully!", { id: "saving" });
        reset();
      } else {
        toast.error(result.err || "Something went wrong!", { id: "saving" });
      }
    } catch (error) {
      toast.error("Error submitting form: " + error.message, { id: "saving" });
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className=" rounded-xl shadow-md p-8">
        <h1 className="text-2xl font-semibold text-gray-800 mb-6">
          Create New Category
        </h1>

        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter category name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category Description</FormLabel>
                  <FormControl>
                    <RichTextEditor
                      value={field.value}
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="p-6 rounded-lg space-y-6">
              <h2 className="text-lg font-medium text-gray-700 mb-4">
                SEO Information
              </h2>

              <FormField
                control={form.control}
                name="meta_title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Meta Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter meta title" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="meta_description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Meta Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter meta description"
                        rows={10} // Adjust the number to set the desired height
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Hidden Status Field */}
            <input type="hidden" {...form.register("status")} value={0} />

            <div className="flex justify-end mt-8">
              <Button
                type="submit"
                className="bg-blue-600 text-white hover:bg-blue-700"
              >
                Create Category
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
