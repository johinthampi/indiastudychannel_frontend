"use client";
import { useState, useEffect } from "react";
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
import { useParams, useRouter } from "next/navigation";

// Function to extract text from HTML content
function extractTextFromHTML(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  return doc.body.textContent?.trim() || "";
}

// Schema Validation for Categories
const formSchema = z.object({
  name: z.string().min(3, "Category name must be at least 3 characters"),
  title: z.string().min(3, "Title must be at least 3 characters"),

  description: z
    .string()
    .refine((value) => extractTextFromHTML(value).length >= 10, {
      message: "Description must be at least 10 characters",
    }),

  meta_title: z.string().min(3, "Meta title must be at least 3 characters"),
  meta_description: z
    .string()
    .min(10, "Meta description must be at least 10 characters"),
  is_published: z.boolean().optional().default(false),
  featured: z.boolean().optional().default(false),
});

export default function UpdateCategory() {
  const { data: session } = useSession();
  const params = useParams();
  const categoryId = params.Id ? params.Id[0] : null;
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  const form = useForm({
    mode: "onTouched",
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      title: "",

      description: "",

      meta_title: "",
      meta_description: "",
      is_published: false,
      featured: false,
    },
  });

  const { handleSubmit, reset, control } = form;
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "sections",
  });

  // Fetch category details when component mounts
  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/category/${categoryId}`,
          {
            method: "GET",
            credentials: "include",
            headers: {
              Authorization: `Bearer ${session.accessToken}`,
            },
          }
        );

        const { data } = await response.json();

        if (response.ok) {
          reset({
            name: data.name,
            title: data.title,

            description: data.description,

            meta_title: data.meta_title,
            meta_description: data.meta_description,
            is_published: data.is_published || false,
            featured: data.featured || false,
          });
        } else {
          toast.error(data.err || "Failed to load category details");
          router.push("/admin/category");
        }
      } catch (error) {
        toast.error("Error fetching category: " + error.message);
        router.push("/admin/category");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategory();
  }, [categoryId, reset, router]);

  const onSubmit = async (data) => {
    try {
      toast.loading("Updating category...", { id: "updating" });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/category/${categoryId}`,
        {
          method: "PUT",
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
        toast.success("Category updated successfully!", { id: "updating" });
        router.push("/admin/category");
      } else {
        toast.error(result.err || "Something went wrong!", { id: "updating" });
      }
    } catch (error) {
      toast.error("Error updating category: " + error.message, {
        id: "updating",
      });
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto py-5 bg-gray-50 p-6 my-10 rounded-lg shadow-md">
      <h1 className="text-2xl font-semibold mb-4">Update Category</h1>
      <Form {...form}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Category Name Input */}
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category Name</FormLabel>
                <FormControl>
                  <Input
                    className=""
                    placeholder="Enter category name"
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
                    className=""
                    placeholder="Enter title"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Main Description - Rich Text Editor */}
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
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

          {/* SEO Section */}
          <div className="p-6 rounded-lg space-y-6">
            <h2 className="text-lg font-medium text-gray-700">
              SEO Information
            </h2>

            <FormField
              control={form.control}
              name="meta_title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Meta Title</FormLabel>
                  <FormControl>
                    <Input
                      className=""
                      placeholder="Enter meta title"
                      {...field}
                    />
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
                      className=""
                      placeholder="Enter meta description"
                      rows={10}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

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

          {/* Featured Checkbox */}
          <FormField
            control={form.control}
            name="featured"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Featured</FormLabel>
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

          <Button type="submit" className="mt-4">
            Update Category
          </Button>
        </form>
      </Form>
    </div>
  );
}
