"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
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

// Schema Validation
const formSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  last_date: z.string().min(1, "Last Date to Apply is required"),
  expiry_date: z.string().min(1, "Expiry Date is required"),
  salary: z.string().min(1, "Salary is required"),
  company_name: z.string().min(1, "Company Name is required"),
  description: z
    .string()
    .min(10, "Job Description must be at least 10 characters"),
  responsibilities: z
    .string()
    .min(10, "Responsibilities must be at least 10 characters"),
  requirements: z
    .string()
    .min(10, "Requirements must be at least 10 characters"),
  benefits: z.string().min(10, "Benefits must be at least 10 characters"),
  active: z.boolean(),
});

export default function UpdateCareer() {
  const { data: session } = useSession();
  const params = useParams();
  const id = params.id ? params.id[0] : null;
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  const form = useForm({
    mode: "onTouched",
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      last_date: "",
      expiry_date: "",
      salary: "",
      company_name: "",
      description: "",
      responsibilities: "",
      requirements: "",
      benefits: "",
      active: false,
    },
  });

  const { handleSubmit, reset, control, setValue } = form;

  // Fetch the existing career data
  useEffect(() => {
    const fetchCareer = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/career/${id}`,
          {
            credentials: "include",
            headers: {
              Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
            },
          }
        );
        const result = await response.json();

        if (response.ok) {
          reset({
            title: result.job.title,
            last_date: result.job.last_date,
            expiry_date: result.job.expiry_date,
            salary: result.job.salary,
            company_name: result.job.company_name,
            description: result.job.description,
            responsibilities: result.job.responsibilities,
            requirements: result.job.requirements,
            benefits: result.job.benefits,
            active: result.job.active,
          });
        } else {
          toast.error(result.err || "Failed to fetch career data");
          router.push("/admin/career");
        }
      } catch (error) {
        toast.error("Error fetching career data: " + error.message);
        router.push("/admin/career");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCareer();
  }, [id, reset, router]);

  const onSubmit = async (data) => {
    try {
      toast.loading("Updating career opportunity...", { id: "updating" });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/career/${id}`,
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
        toast.success("Career opportunity updated successfully!", {
          id: "updating",
        });
        router.push("/admin/career");
      } else {
        toast.error(result.err || "Something went wrong!", { id: "updating" });
      }
    } catch (error) {
      toast.error("Error updating career: " + error.message, {
        id: "updating",
      });
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto py-5 bg-gray-50 p-6 my-10 rounded-lg shadow-md">
      <h1 className="text-2xl font-semibold mb-4">Update Career Opportunity</h1>
      <Form {...form}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">


          {/* Title */}
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input
                    className="bg-white"
                    placeholder="Enter job title"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Last Date to Apply */}
          <FormField
            control={form.control}
            name="last_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last Date to Apply</FormLabel>
                <FormControl>
                  <Input type="date" className="bg-white" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Expiry Date */}
          <FormField
            control={form.control}
            name="expiry_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Expiry Date</FormLabel>
                <FormControl>
                  <Input type="date" className="bg-white" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Salary */}
          <FormField
            control={form.control}
            name="salary"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Salary</FormLabel>
                <FormControl>
                  <Input
                    className="bg-white"
                    placeholder="Enter salary"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Company Name */}
          <FormField
            control={form.control}
            name="company_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Company Name</FormLabel>
                <FormControl>
                  <Input
                    className="bg-white"
                    placeholder="Enter company name"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Job Description */}
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Job Description</FormLabel>
                <FormControl>
                  <Textarea
                    className="bg-white"
                    placeholder="Enter job description"
                    rows={4}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Responsibilities */}
          <FormField
            control={form.control}
            name="responsibilities"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Responsibilities</FormLabel>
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

          {/* Requirements */}
          <FormField
            control={form.control}
            name="requirements"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Requirements</FormLabel>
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

          {/* Benefits */}
          <FormField
            control={form.control}
            name="benefits"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Benefits</FormLabel>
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

          {/* Active Checkbox */}
          <FormField
            control={form.control}
            name="active"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Active</FormLabel>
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

          <Button className="mt-4">Update Career Opportunity</Button>
        </form>
      </Form>
    </div>
  );
}
