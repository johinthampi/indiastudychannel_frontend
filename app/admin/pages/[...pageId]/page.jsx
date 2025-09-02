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

// Schema Validation for Pages
const formSchema = z.object({
  page_name: z.string().min(3, "Page name must be at least 3 characters"),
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
  is_dynamic: z.boolean().optional().default(false),
});

export default function UpdatePage() {
  const { data: session } = useSession();
  const params = useParams();
  const pageId = params.pageId ? params.pageId[0] : null;
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  const form = useForm({
    mode: "onTouched",
    resolver: zodResolver(formSchema),
    defaultValues: {
      page_name: "",
      title: "",
      short_description: "",
      top_description: "",
      sections: [{ heading: "", content: "" }],
      bottom_description: "",
      is_published: false,
      is_dynamic: false,
    },
  });

  const { handleSubmit, reset, control, setValue } = form;
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "sections",
  });

  // Fetch the existing page data
  useEffect(() => {
    const fetchPage = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/pages/${pageId}`,
          {
            credentials: "include",
            headers: {
              Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
            },
          }
        );
        const result = await response.json();
        console.log(result, "result");

        if (response.ok) {
          reset({
            page_name: result.data.page_name,
            title: result.data.title,
            short_description: result.data.short_description,
            top_description: result.data.top_description,
            bottom_description: result.data.bottom_description,
            sections: result.data.page_sections || [],
            is_published: result.data.is_published,
            is_dynamic: result.data.is_dynamic,
          });
        } else {
          toast.error(result.err || "Failed to fetch page data");
          router.push("/admin/pages");
        }
      } catch (error) {
        toast.error("Error fetching page data: " + error.message);
        router.push("/admin/pages");
      } finally {
        setIsLoading(false);
      }
    };

    if (pageId) {
      fetchPage();
    }
  }, [pageId, reset, router]);

  const onSubmit = async (data) => {
    const formData = {
      page_name: data.page_name,
      title: data.title,
      short_description: data.short_description,
      top_description: data.top_description,
      bottom_description: data.bottom_description,
      sections: data.sections,
      is_published: data.is_published,
      is_dynamic: data.is_dynamic,
    };

    try {
      toast.loading("Updating...", { id: "updating" });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/pages/${pageId}/update`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
          body: JSON.stringify(formData),
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success("Page updated successfully!", { id: "updating" });
      } else {
        toast.error(result.err || "Something went wrong!", { id: "updating" });
      }
    } catch (error) {
      toast.error("Error updating page: " + error.message, {
        id: "updating",
      });
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto py-5  filter-box p-6 my-10 rounded-lg ">
      <h1 className="text-2xl font-semibold mb-4">Update Page</h1>
      <Form {...form}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Page Name Input */}
          <FormField
            control={form.control}
            name="page_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Page Name</FormLabel>
                <FormControl>
                  <Input
                    className="bg-white"
                    placeholder="Enter page name"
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
                    placeholder="Enter page title"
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

          {/* Is Dynamic Checkbox */}
          <FormField
            control={form.control}
            name="is_dynamic"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Is Dynamic</FormLabel>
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

          <Button className="mt-4">Update Page</Button>
        </form>
      </Form>
    </div>
  );
}
