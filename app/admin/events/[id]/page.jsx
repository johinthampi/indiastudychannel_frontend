"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "react-hot-toast";
import { ArrowLeft } from "lucide-react";

// Function to extract text from HTML content
function extractTextFromHTML(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  return doc.body.textContent?.trim() || "";
}

// Schema Validation for Events (same as create)
const formSchema = z
  .object({
    title: z
      .string()
      .min(4, "Title must be at least 4 characters")
      .max(150, "Title must be less than 150 characters"),
    event_start_date: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: "Valid start date is required",
    }),
    event_end_date: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: "Valid end date is required",
    }),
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
    full_body_html: z
      .string()
      .min(10, "Full body HTML must be at least 10 characters"),
    meta_title: z.string().min(3, "Meta title must be at least 3 characters"),
    meta_description: z
      .string()
      .min(10, "Meta description must be at least 10 characters"),
    content_type: z.enum(["Sections", "Full Body HTML"]).default("Sections"),
    summary: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.event_start_date && data.event_end_date) {
      const startDate = new Date(data.event_start_date);
      const endDate = new Date(data.event_end_date);
      if (endDate <= startDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "End date must be after start date",
          path: ["event_end_date"],
        });
      }
    }
  });

export default function UpdateEvent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { id } = useParams(); // Get event ID from URL
  const [loading, setLoading] = useState(true);

  // Form setup
  const form = useForm({
    mode: "onTouched",
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      event_start_date: "",
      event_end_date: "",
      top_description: "",
      sections: [{ heading: "", content: "" }],
      bottom_description: "",
      full_body_html: "",
      meta_title: "",
      meta_description: "",
      content_type: "Sections",
      summary: "",
    },
  });
  const { handleSubmit, control, reset } = form;
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "sections",
  });

  // Fetch event data when component mounts
  useEffect(() => {
    const fetchEvent = async () => {
      if (!id) return;

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/get/event/${id}`,
          {
            method: "GET",
            credentials: "include",
            headers: {
              Authorization: `Bearer ${session?.accessToken}`,
            },
          }
        );
        const result = await response.json();

        if (response.ok && result.success) {
          const event = result.event;

          // Parse sections from summary or full_body_html if available
          let sections = [{ heading: "", content: "" }];
          if (event.content_type === "Sections" && event.summary) {
            const parser = new DOMParser();
            const doc = parser.parseFromString(event.summary, "text/html");
            const headings = doc.querySelectorAll("h2");
            const contents = doc.querySelectorAll("div");
            sections = Array.from(headings).map((h, i) => ({
              heading: h.textContent || "",
              content: contents[i]?.innerHTML || "",
            }));
          }

          // Format dates for input
          const startDate = new Date(event.event_start_date)
            .toISOString()
            .split("T")[0];
          const endDate = new Date(event.event_end_date)
            .toISOString()
            .split("T")[0];

          // Reset form with fetched data
          reset({
            title: event.title,
            event_start_date: startDate,
            event_end_date: endDate,
            top_description: event.top_description,
            sections:
              sections.length > 0 ? sections : [{ heading: "", content: "" }],
            bottom_description: event.bottom_description,
            full_body_html: event.full_body_html,
            meta_title: event.meta_title,
            meta_description: event.meta_description,
            content_type: event.content_type,
            summary: event.summary || "",
          });
        } else {
          toast.error("Failed to load event data");
        }
      } catch (error) {
        console.error("Error fetching event:", error);
        toast.error("Error loading event data");
      } finally {
        setLoading(false);
      }
    };

    if (status === "authenticated" && id) {
      fetchEvent();
    }
  }, [id, status, session, reset]);

  // Handle loading and auth states
  if (status === "loading" || loading) {
    return <div>Loading...</div>;
  }

  if (status === "unauthenticated") {
    return <div>Please log in to update an event.</div>;
  }

  const onSubmit = async (data) => {
    const sectionsSerialized = data.sections
      .map(
        (section) => `<h2>${section.heading}</h2><div>${section.content}</div>`
      )
      .join("");

    const formData = {
      title: data.title,
      event_start_date: data.event_start_date,
      event_end_date: data.event_end_date,
      content_type: data.content_type || "Sections",
      summary: data.summary || sectionsSerialized,
      top_description: data.top_description,
      bottom_description: data.bottom_description,
      full_body_html: data.full_body_html || sectionsSerialized,
      meta_title: data.meta_title,
      meta_description: data.meta_description,
      faq_id: null,
    };

    try {
      toast.loading("Updating...", { id: "updating" });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/update/event/${id}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.accessToken}`,
          },
          body: JSON.stringify(formData),
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success("Event updated successfully!", { id: "updating" });
        router.push("/admin/events");
      } else {
        toast.error(result.err || "Something went wrong!", { id: "updating" });
      }
    } catch (error) {
      console.error("Error updating event:", error);
      toast.error("Error submitting form: " + error.message, {
        id: "updating",
      });
    }
  };

  return (
    <>
      <div className="mb-4 flex items-center space-x-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/admin/events")}
          className="text-gray-600 hover:text-gray-800"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Events
        </Button>
        <span className="text-gray-500">/</span>
      </div>
      <div className="mx-auto mx-6 bg-gray-50 p-6 rounded-lg shadow-md">
        <h1 className="text-2xl font-semibold mb-6 text-gray-800">
          Update Event
        </h1>
        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Form fields remain identical to CreateEvent */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Event Title
                  </FormLabel>
                  <FormControl>
                    <Input
                      className="bg-white border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                      placeholder="Enter event title"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="event_start_date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Event Start Date
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      className="bg-white border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="event_end_date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Event End Date
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      className="bg-white border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="top_description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Top Description
                  </FormLabel>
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

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800">Sections</h3>
              {fields.map((section, index) => (
                <div
                  key={section.id}
                  className="p-4 border border-gray-200 rounded-lg space-y-4 bg-white shadow-sm"
                >
                  <FormField
                    control={form.control}
                    name={`sections.${index}.heading`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-700">
                          Section Heading
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="bg-white border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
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
                        <FormLabel className="text-sm font-medium text-gray-700">
                          Section Content
                        </FormLabel>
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
                      className="bg-red-500 hover:bg-red-600 text-white font-medium rounded-md px-4 py-2 transition-colors"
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
              className="border-blue-500 text-blue-500 hover:bg-blue-50 font-medium rounded-md px-4 py-2 transition-colors"
            >
              Add Section
            </Button>

            <FormField
              control={form.control}
              name="bottom_description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Bottom Description
                  </FormLabel>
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

            <FormField
              control={form.control}
              name="full_body_html"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Full Body HTML
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      className="bg-white border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md h-96"
                      placeholder="Enter full body HTML content"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="meta_title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Meta Title
                  </FormLabel>
                  <FormControl>
                    <Input
                      className="bg-white border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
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
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Meta Description
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      className="bg-white border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md h-24"
                      placeholder="Enter meta description"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="content_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Content Type
                  </FormLabel>
                  <FormControl>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <SelectTrigger className="bg-white border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md">
                        <SelectValue placeholder="Select content type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Sections">Sections</SelectItem>
                        <SelectItem value="Full Body HTML">
                          Full Body HTML
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="summary"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Summary
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      className="bg-white border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md h-24"
                      placeholder="Enter summary"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md px-6 py-2 transition-colors"
            >
              Update Event
            </Button>
          </form>
        </Form>
      </div>
    </>
  );
}
