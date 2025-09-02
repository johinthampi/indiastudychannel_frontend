"use client";
import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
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
import { Switch } from "@/components/ui/switch";
import { useRouter } from "next/navigation";
// Function to extract text from HTML content
function extractTextFromHTML(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  return doc.body.textContent?.trim() || "";
}

// Function to generate slug from title
function generateSlug(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

// Schema Validation
const formSchema = z.object({
  page_name: z.string().min(3, "Page name must be at least 3 characters"),
  title: z.string().min(3, "Page head must be at least 3 characters"),
  slug: z.string().min(3, "Slug must be at least 3 characters"),
  short_description: z
    .string()
    .min(0, "Short description must be at least 10 characters").nullable(),
  is_published: z.boolean().default(false),
  fields: z.array(z.object({
    name: z.string(),
    type: z.string(),    width: z.string().default('full'),
    enabled: z.boolean().default(true),
    content: z.string().optional()
  })).default([])
});

const WIDTH_OPTIONS = [
  { label: "Full Width", value: "full" },
  { label: "Half Width", value: "half" }
];

const FIELD_TYPES = [
  { label: "Title", value: "text" },
  { label: "System Video", value: "system_video" },
  { label: "YouTube Link", value: "youtube_link" },
  { label: "Image", value: "image" },
  { label: "Text Area", value: "textarea" },
  { label: "Rich Text Editor", value: "rich_text" },
  { label: "Short Description", value: "short_description" }
];

export default function UpdatePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const params = useParams();
  const slug = params.slug;
  const [showCustomField, setShowCustomField] = useState(false);
  const [customFieldType, setCustomFieldType] = useState("");
  const [customFieldName, setCustomFieldName] = useState("");
  const [editingStates, setEditingStates] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  const form = useForm({
    mode: "onTouched",
    resolver: zodResolver(formSchema),
    defaultValues: {
      page_name: "",
      title: "",
      slug: "",
      short_description: "",
      is_published: false,
      fields: []
    },
  });

  const { handleSubmit, reset, control, setValue,watch } = form;
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "sections",
  });

  useEffect(() => {
    const fetchPage = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/staticpage/${slug}`,
          {
            credentials: "include",
            headers: {
              Authorization: `Bearer ${session.accessToken}`
            },
          }
        );
        const result = await response.json();
        console.log({result});
        
        
        if (response.ok) {
          reset({
            page_name: result.data.heading,
            title: result.data.heading || result.data.title,
            slug: result.data.slug,
            short_description: result.data.content?.short_description || '',
            is_published: result.data.status,
            fields: JSON.parse(result.data.content)?.fields?.map(field => ({
              name: field.name,
              type: field.type,
              width: field.width || 'full',
              enabled: field.enabled,
              content: field.content || ""
            })) || FIELD_TYPES.map(type => ({
              name: type.label,
              type: type.value,
              width: 'full',
              enabled: false,
              content: ""
            }))
          });
        } else {
          toast.error(result.err || "Failed to fetch page data");
          router.push("/admin/staticpages");
        }
      } catch (error) {
        toast.error("Error fetching page data: " + error.message);
        router.push("/admin/staticpages");
      } finally {
        setIsLoading(false);
      }
    };

    if (slug) {
      fetchPage();
    }
  }, [slug, reset, router]);

  const onSubmit = async (data) => {
    try {
      const enabledFields = data.fields.filter(field => field.enabled);
      const pageName = data.page_name.toLowerCase().replace(/\s+/g, '-');
      
      let dataToSubmit = {
        title: data.title,
        name: data.page_name,
        slug: data.slug,
        status: data.is_published ? true : false,
        fields: enabledFields,
        content: {
          fields: enabledFields.map(field => ({
            ...field,
            width: field.width || 'full'
          })),
          short_description: data.short_description,
          sections: enabledFields.map(field => ({
            heading: field.name,
            content: field.content || '',
            width: field.width || 'full'
          }))
        }
      }

    try {
      toast.loading(slug ? "Updating static page..." : "Creating static page...", { id: "saving" });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/staticpage${slug ? `/${slug}` : ''}`,
        {
          method:"PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`
          },
          body: JSON.stringify(dataToSubmit),
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success(`Page ${slug ? 'updated' : 'created'} successfully!`, { id: "saving" });
        router.push('/admin/staticpages')
        if (!slug) {
          reset({
            page_name: "",
            title: "",
            short_description: "",
            top_description: "",
            bottom_description: "",
            sections: [{ heading: "", content: "" }],
            is_published: false,
            is_dynamic: false,
          });
          
          setTimeout(() => {
            setValue("top_description", "");
            setValue("bottom_description", "");
          }, 0);
        }
      } else {
        toast.error(result.err || "Something went wrong!", { id: "saving" });
      }
    } catch (error) {
      toast.error("Error submitting form: " + error.message, { id: "saving" });
    }
  }catch (error) {
    toast.error("Error submitting form: " + error.message, { id: "saving" });
  }
}

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="p-6 sm:p-10">
            <Form {...form}>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-12">
                <div className="flex items-center justify-between border-b border-gray-200 pb-6 mb-8">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900">{watch('title')}</h1>
                    <p className="mt-2 text-sm text-gray-500">{watch('short_description')}</p>
                  </div>
                  <FormField
                    control={form.control}
                    name="is_published"
                    render={({ field }) => (
                      <FormItem className="flex items-center gap-3">
                        <FormLabel className="text-sm font-medium text-gray-700 order-2 mb-0">
                          {field.value ? 'Published' : 'Draft'}
                        </FormLabel>
                        <FormControl className="w-11 h-6">
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            className="data-[state=checked]:bg-blue-600"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
            <div className="bg-gray-50 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">Basic Information</h2>
              <div className="grid gap-8 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="page_name"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-sm font-medium text-gray-700">
                        Page Name
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter page name"
                          className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            setValue('slug', generateSlug(e.target.value));
                          }}
                        />
                      </FormControl>
                      <FormMessage className="text-sm text-red-500" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-sm font-medium text-gray-700">
                        URL Slug
                      </FormLabel>
                      <div className="flex gap-2">
                        <FormControl>
                          <Input
                            placeholder="page-url-slug"
                            className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white"
                            {...field}
                          />
                        </FormControl>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className="h-10 w-10 shrink-0"
                          onClick={() => {
                            const title = form.getValues('page_name');
                            setValue('slug', generateSlug(title));
                          }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.3"/></svg>
                        </Button>
                      </div>
                      <FormMessage className="text-sm text-red-500" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-sm font-medium text-gray-700">
                        Page Title
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter page title"
                          className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-sm text-red-500" />
                    </FormItem>
                  )}
                />

                {/* <FormField
                  control={form.control}
                  name="short_description"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-sm font-medium text-gray-700">
                        Short Description
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Brief description of the page"
                          className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 min-h-[120px] bg-white resize-y"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-sm text-red-500" />
                    </FormItem>
                  )}
                /> */}
              </div>
            </div>



            <div className="bg-gray-50 rounded-xl p-6 mt-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Field Configuration</h2>
                  <p className="text-sm text-gray-500 mt-1">Customize your page fields</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {form.watch('fields').map((field, index) => {
                  const isEditing = editingStates[index] || false;
                  const editName = editingStates[`${index}-name`] || field.name;
                  const editType = editingStates[`${index}-type`] || field.type;

                  const handleSave = () => {
                    const newFields = [...form.getValues('fields')];
                    newFields[index] = {
                      ...newFields[index],
                      name: editName,
                      type: editType
                    };
                    form.setValue('fields', newFields);
                    setEditingStates(prev => ({
                      ...prev,
                      [index]: false
                    }));
                  };

                  return (
                    <div 
                      key={index} 
                      className={`bg-white border ${field.enabled ? 'border-blue-200' : 'border-gray-200'} 
                        rounded-lg transition-all duration-200 hover:border-blue-300 group`}
                    >
                      {isEditing ? (
                        <div className="p-4 space-y-4">
                          <Input
                            value={editName}
                            onChange={(e) => setEditingStates(prev => ({
                              ...prev,
                              [`${index}-name`]: e.target.value
                            }))}
                            placeholder="Field Name"
                            className="text-sm"
                          />
                          <div className="space-y-4">
                            <select
                              value={editType}
                              onChange={(e) => setEditingStates(prev => ({
                                ...prev,
                                [`${index}-type`]: e.target.value
                              }))}
                              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                              {FIELD_TYPES.map((type) => (
                                <option key={type.value} value={type.value}>
                                  {type.label}
                                </option>
                              ))}
                            </select>
                            <div className="space-y-2">
                              <label className="text-sm font-medium text-gray-700">Width</label>
                              <FormField
                                control={form.control}
                                name={`fields.${index}.width`}
                                render={({ field: widthField }) => (
                                  <select
                                    value={widthField.value}
                                    onChange={widthField.onChange}
                                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  >
                                    {WIDTH_OPTIONS.map((option) => (
                                      <option key={option.value} value={option.value}>
                                        {option.label}
                                      </option>
                                    ))}
                                  </select>
                                )}
                              />
                            </div>
                          </div>
                          <div className="flex justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setEditingStates(prev => ({
                                ...prev,
                                [index]: false
                              }))}
                              size="sm"
                              className="text-sm"
                            >
                              Cancel
                            </Button>
                            <Button
                              type="button"
                              onClick={handleSave}
                              size="sm"
                              className="text-sm bg-blue-600 hover:bg-blue-700"
                            >
                              Save Changes
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between p-4">
                          <div 
                            className="flex-1 cursor-pointer"
                            onClick={() => {
                              setEditingStates(prev => ({
                                ...prev,
                                [index]: true,
                                [`${index}-name`]: field.name,
                                [`${index}-type`]: field.type
                              }));
                            }}
                          >
                            <div className="flex items-center gap-3">
                              <div className="flex-1">
                                <h3 className="text-sm font-medium text-gray-900 group-hover:text-blue-600">
                                  {field.name}
                                </h3>
                                <p className="text-xs text-gray-500 mt-0.5">{field.type}</p>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3 ml-4">
                            <FormField
                              control={form.control}
                              name={`fields.${index}.enabled`}
                              render={({ field: switchField }) => (
                                <div className="flex items-center gap-2">
                                  <Switch
                                    checked={switchField.value}
                                    onCheckedChange={switchField.onChange}
                                    className="data-[state=checked]:bg-blue-600"
                                  />
                                  <span className="text-xs text-gray-500">
                                    {switchField.value ? 'Enabled' : 'Disabled'}
                                  </span>
                                </div>
                              )}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50"
                              onClick={() => {
                                const newFields = [...form.getValues('fields')];
                                newFields.splice(index, 1);
                                form.setValue('fields', newFields);
                              }}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {!showCustomField ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCustomField(true)}
                    className="flex items-center gap-2 text-sm hover:bg-gray-50"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
                    Add Custom Field
                  </Button>
                ) : (
                  <div className="w-full max-w-md bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-gray-200 bg-gray-50">
                      <h3 className="text-sm font-medium text-gray-900">Add New Field</h3>
                    </div>
                    <div className="p-4 space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Field Name</label>
                        <Input
                          placeholder="Enter field name"
                          value={customFieldName}
                          onChange={(e) => setCustomFieldName(e.target.value)}
                          className="text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Field Type</label>
                        <select
                          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                          value={customFieldType}
                          onChange={(e) => setCustomFieldType(e.target.value)}
                        >
                          <option value="">Select a type...</option>
                          {FIELD_TYPES.map((type) => (
                            <option key={type.value} value={type.value}>
                              {type.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex items-center justify-end gap-2 pt-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setShowCustomField(false);
                            setCustomFieldName("");
                            setCustomFieldType("");
                          }}
                          className="text-sm"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => {
                            if (customFieldName && customFieldType) {
                              const newFields = [...form.getValues('fields')];
                              newFields.push({
                                name: customFieldName,
                                type: customFieldType,
                                enabled: true,
                                content: ""
                              });
                              form.setValue('fields', newFields);
                              setShowCustomField(false);
                              setCustomFieldName("");
                              setCustomFieldType("");
                            }
                          }}
                          className="text-sm bg-blue-600 hover:bg-blue-700"
                          disabled={!customFieldName || !customFieldType}
                        >
                          Add Field
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-4 mt-8 pt-6 border-t border-gray-200">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/admin/staticpages')}
                className="text-sm"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="text-sm bg-blue-600 hover:bg-blue-700 text-white px-8"
              >
                Update Page
              </Button>
            </div>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
