"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import RichTextEditor from "@/components/RichTextEditor";
import { toast } from "react-hot-toast";
import clsx from "clsx"; // ✅ Import clsx for conditional class names

const formSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  bannerImage: z.any().optional(),
  shortDescription: z
    .string()
    .min(10, "Short description must be at least 10 characters"),
  topDescription: z
    .string()
    .min(10, "Top description must be at least 10 characters"),
  sections: z.array(
    z.object({
      heading: z.string().min(3, "Section title must be at least 3 characters"),
      content: z
        .string()
        .min(5, "Section content must be at least 5 characters"),
    })
  ),
  bottomDescription: z
    .string()
    .min(10, "Bottom description must be at least 10 characters"),
  publish: z.boolean().default(false),
  premium: z.boolean().default(false),
});

export default function UpdateBlogPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const params = useParams();
  const blogId = params.blogId ? params.blogId[0] : null;
  const [loading, setLoading] = useState(true);

  const form = useForm({
    mode: "onTouched",
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      shortDescription: "",
      topDescription: "",
      bottomDescription: "",
      publish: false,
      premium: false,
      sections: [{ heading: "", content: "" }],
    },
  });

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    register,
    formState: { errors },
  } = form;

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "sections",
  });

  // Fetch Blog Data and Set Defaults
  useEffect(() => {
    if (!blogId) return;

    async function fetchBlog() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/blogs/update/${blogId}`,
          {
            method: "GET",
            credentials: "include",
            headers: {
              Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
            },
          }
        );

        const data = await res.json();

        if (res.ok) {
          reset({
            title: data.title,
            shortDescription: data.short_description,
            topDescription: data.top_description,
            bottomDescription: data.bottom_description,
            publish: data.is_published,
            premium: data.premium,
            sections: data.sections.length
              ? data.sections
              : [{ heading: "", content: "" }],
          });
          setLoading(false);
        } else {
          toast.error("Blog not found!");
          router.push("/admin/dashboard/blogs");
        }
      } catch (error) {
        toast.error("Error fetching blog data!");
      }
    }

    fetchBlog();
  }, [blogId, reset, router]);

  // Handle Update Submission
  const onSubmit = async (data) => {
    console.log("form submitted", data);
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("short_description", data.shortDescription);
    formData.append("top_description", data.topDescription);
    formData.append("bottom_description", data.bottomDescription);
    formData.append("is_published", data.publish);
    formData.append("premium", data.premium);
    formData.append(
      "sections",
      JSON.stringify(
        data.sections.map((section) => ({
          heading: section.heading, // Rename title to heading
          content: section.content,
        }))
      )
    );

    if (data.bannerImage && data.bannerImage instanceof File) {
      formData.append("image", data.bannerImage);
    }

    try {
      toast.loading("Updating blog...", { id: "update" });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/blogs/update/${blogId}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
          body: formData,
        }
      );

      const result = await response.json();
      if (response.ok) {
        toast.success("Blog updated successfully!", { id: "update" });
        router.push("/admin/dashboard/blogs");
      } else {
        toast.error(result.err || "Something went wrong!", { id: "update" });
      }
    } catch (error) {
      toast.error("Error updating blog: " + error.message, { id: "update" });
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-5 bg-gray-50 p-6 my-10 rounded-lg shadow-md">
      <h1 className="text-2xl font-semibold mb-4">Update Blog</h1>

      {loading ? (
        <p>Loading blog data...</p>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Title */}
          <div>
            <label className="block font-medium text-gray-700">Title</label>
            <Input
              {...register("title")}
              className={clsx("border", errors.title && "border-red-500")}
            />
            {errors.title && (
              <p className="text-red-500 text-sm">{errors.title.message}</p>
            )}
          </div>

          {/* Banner Image */}
          <div>
            <label className="block font-medium text-gray-700">
              Banner Image
            </label>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => setValue("bannerImage", e.target.files[0])}
            />
          </div>

          {/* Short Description */}
          <div>
            <label className="block font-medium text-gray-700">
              Short Description
            </label>
            <Textarea
              {...register("shortDescription")}
              className={clsx(
                "border",
                errors.shortDescription && "border-red-500"
              )}
            />
            {errors.shortDescription && (
              <p className="text-red-500 text-sm">
                {errors.shortDescription.message}
              </p>
            )}
          </div>

          <div>
            <label className="block font-medium text-gray-700">
              Top Description
            </label>
            <RichTextEditor
              content={form.watch("topDescription")}
              onChange={(value) => setValue("topDescription", value)}
            />
          </div>

          {/* Sections */}
          {fields.map((field, index) => (
            <div key={field.id} className="border p-4 rounded-md">
              <label className="block font-medium text-gray-700">
                Section Title
              </label>
              <Input
                {...register(`sections.${index}.heading`)}
                className={clsx(
                  "border",
                  errors.sections?.[index]?.heading && "border-red-500"
                )}
              />
              {errors.sections?.[index]?.heading && (
                <p className="text-red-500 text-sm">
                  {errors.sections[index].heading.message}
                </p>
              )}

              <label className="block font-medium text-gray-700">
                Section Content
              </label>
              <RichTextEditor
                content={form.watch(`sections.${index}.content`)}
                onChange={(value) =>
                  setValue(`sections.${index}.content`, value)
                }
              />
              {errors.sections?.[index]?.content && (
                <p className="text-red-500 text-sm">
                  {errors.sections[index].content.message}
                </p>
              )}

              <Button type="button" onClick={() => remove(index)}>
                Remove
              </Button>
            </div>
          ))}

          <div>
            <label className="block font-medium text-gray-700">
              Bottom Description
            </label>
            <RichTextEditor
              content={form.watch("bottomDescription")}
              onChange={(value) => setValue("bottomDescription", value)}
            />
          </div>
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2">
              <input type="checkbox" {...form.register("publish")} />
              <span>Publish</span>
            </label>
            <label className="flex items-center space-x-2">
              <input type="checkbox" {...form.register("premium")} />
              <span>Premium</span>
            </label>
          </div>

          <Button type="submit">Update Blog</Button>
        </form>
      )}
    </div>
  );
}
