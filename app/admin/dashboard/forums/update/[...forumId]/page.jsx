"use client";
import { useForm } from "react-hook-form";
import { useSession } from "next-auth/react";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// Schema Validation
const formSchema = z.object({
  title: z
    .string()
    .min(10, "Title must be at least 10 characters")
    .max(100, "Title can't exceed 100 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
});

export default function UpdateForum({ params }) {
  const { data: session } = useSession();

  const router = useRouter();
  //const forumId = params.forumId; // This is where you get the dynamic `forumId`
  const forumId = params.forumId ? params.forumId[0] : null;
  const [forumData, setForumData] = useState(null);

  const form = useForm({
    mode: "onTouched",
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
    },
  });

  const { handleSubmit, reset } = form;

  // Fetch forum details when component mounts
  useEffect(() => {
    if (forumId) {
      const fetchForumDetails = async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/forums/update/${forumId}`,
            {
              credentials: "include",
              headers: {
                Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
              },
            }
          );
          const data = await response.json();
          console.log(data);

          if (response.ok) {
            setForumData(data);
            reset({
              title: data.data.title,
              description: data.data.description,
            });
          } else {
            toast.error(data.err || "Forum not found");
          }
        } catch (error) {
          toast.error("Error fetching forum details: " + error.message);
        }
      };

      fetchForumDetails();
    }
  }, [forumId, reset]);

  const onSubmit = async (data) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/forum/update/${forumId}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
          body: JSON.stringify(data),
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success("Forum thread updated successfully!");
        router.push(`/admin/dashboard/forums`); // Redirect after successful update
      } else {
        toast.error(result.err || "Something went wrong!");
      }
    } catch (error) {
      toast.error("Error submitting form: " + error.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-md p-8">
        <h1 className="text-2xl font-semibold text-gray-800 mb-6">
          Update Forum Thread
        </h1>

        {forumData ? (
          <Form {...form}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="text-sm font-medium text-gray-700">
                      Title
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter thread title"
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-sm text-red-500" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="text-sm font-medium text-gray-700">
                      Description
                    </FormLabel>
                    <FormControl>
                      <RichTextEditor
                        content={form.watch("description")} // Pass the description as is, assuming it's HTML
                        onChange={(value) => field.onChange(value)} // Ensure the editor updates the form value
                      />
                    </FormControl>
                    <FormMessage className="text-sm text-red-500" />
                  </FormItem>
                )}
              />

              <div className="flex justify-end mt-8">
                <Button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Update Thread
                </Button>
              </div>
            </form>
          </Form>
        ) : (
          <p>Loading forum details...</p>
        )}
      </div>
    </div>
  );
}
