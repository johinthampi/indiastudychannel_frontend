"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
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
import TextArea from "@/components/static-page/inputs/TextArea";
import CreateTitleSection from "../../common/create-title-section";
import CreateContainer from "@/components/common/create-container";
import EventBasicTab from "./basic-tab";
import CreateTabs from "@/components/common/create-tabs";
import EventTypeModal from "../event type/event-type-modal";
import FeaturedSection from "@/components/common/FeaturedSection";
import { EventCreateTypes } from "@/utils/Data Functions/event-create-types";
import { EventsApi } from "@/Data/Endpoints/events";



export default function CreateEvent() {

    // Function to extract text from HTML content
    function extractTextFromHTML(html) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, "text/html");
        return doc.body.textContent?.trim() || "";
    }


    // Schema Validation for Events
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


    const { data: session, status } = useSession();
    const router = useRouter();
    const pathname = usePathname();
    // Handle loading and unauthenticated states
    if (status === "loading") {
        return <div>Loading...</div>;
    }

    if (status === "unauthenticated") {
        return <div>Please log in to create an event.</div>;
    }

    const form = useForm({
        defaultValues: {
            event_name: "",
            meta_title: "",
            // Add all your fields here
        },
    });

    const { handleSubmit, control, setValue ,reset} = form;
    // const { fields, append, remove } = useFieldArray({
    //     control: form.control,
    //     name: "sections",
    // });

    const getEventType = (item) => {
        const result = EventCreateTypes.find((obj => obj?.url == item))
        return result?.type
    }

    const handleSave = async (data) => {

        console.log(data)

        const dataToSubmit = {
            slug: data?.slug,
            event_name: data?.event_name,
            event_type: eventType,
            title: data?.title,
            summary: data?.summary,
            event_venue: data?.venue,
            content: data?.content,
            why_participate: data?.why_participate,
            is_free: data?.free_or_paid,
            max_ticket_count: data?.max_ticket_count,
            ticket_cost: data?.ticket_cost,
            ctf_sub_domain: data?.ctf_sub_domain,
            ctf_api_key: data?.ctf_api_key,
            ctf_format: data?.ctf_format,
            ctf_team_size: data?.ctf_team_size,
            event_start_date: data?.event_start_date,
            event_end_date: data?.event_end_date,
            bottom_description: data?.bottom_description,
            meta_title: data?.meta_title || data?.title,
            meta_description: data?.meta_description,
            og_title: data?.og_title || data?.meta_title || data?.title,
            og_description: data?.og_description || data?.meta_description,
            is_featured: data?.is_featured,
            is_published: data?.is_published,

            event_mode: data?.event_mode,
            key_benefits: data?.key_benefits,
            speakers: data?.speakers,
            faq: data?.faq
          }
          

        // const sectionsSerialized = data.sections
        //     .map(
        //         (section) => `<h2>${section.heading}</h2><div>${section.content}</div>`
        //     )
        //     .join("");


        // console.log("Form Data being sent:", formData);

        try {
            toast.loading("Saving...", { id: "saving" });

            const response = await EventsApi.save(dataToSubmit)

            console.log(response)

            if (response.status==201) {
                toast.success(response?.data?.message, { id: "saving" });
                reset()

                // form.reset({
                //     title: "",
                //     event_start_date: "",
                //     event_end_date: "",
                //     top_description: "",
                //     sections: [{ heading: "", content: "" }],
                //     bottom_description: "",
                //     full_body_html: "",
                //     meta_title: "",
                //     meta_description: "",
                //     content_type: "Sections",
                //     summary: "",
                // });

                // form.setValue("top_description", "");
                // form.setValue("bottom_description", "");
                // fields.forEach((_, index) =>
                //     form.setValue(`sections.${index}.content`, "")
                // );

                // setTimeout(() => {
                //     form.setValue("top_description", "");
                //     form.setValue("bottom_description", "");
                // }, 0);
            } else {
                console.error("Backend error:", response);
                toast.error(response?.response?.data?.err || "Something went wrong!", { id: "saving" });
            }
        } catch (error) {
            console.error("Fetch error:", error);
            toast.error("Error submitting form: " + error.err, { id: "saving" });
        }
    };


    const tabs = [
        {
            label: 'Basic',
            componenet: <EventBasicTab control={control} setValue={setValue} />
        },

    ]


    const [eventTypeModal, setEventTypes] = useState(false)
    const handleEventTypeOpen = () => {
        setEventTypes(true)
    }

    const handleEventModalClose = () => {
        setEventTypes(false)
    }

    const [eventType, setEventType] = useState('');

    useEffect(() => {
        // Split the pathname and grab the last part
        const segments = pathname.split('/');
        const lastSegment = segments[segments.length - 1];

        if (lastSegment) {
            const type = getEventType(lastSegment)
            setEventType(type);
        }
    }, [pathname]);

    const handleEventTypeChange=(item)=>{
        console.log(item)
        const e=getEventType(item)
        // event tupe is not changing
        console.log(e)
        setEventTypes(e)
    }


    console.log(eventType)


    return (
        <>

            <EventTypeModal isOpen={eventTypeModal} onClose={handleEventModalClose} createPage={true} currentEvent={eventType} handleEventTypeChange={handleEventTypeChange} />
            {" "}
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

            <div className="mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <Form {...form}>
                    <form onSubmit={handleSubmit(handleSave)}>
                        <div className="flex flex-col space-y-8">

                            <CreateTitleSection title={'Event Management'} subTitle={'Create and manage your event catalog'} buttonText={'Save Event'} />

                            <CreateContainer title={'Add New Events'} control={control}>
                                <div className="flex items-center justify-between bg-white border border-indigo-200 p-5 rounded-xl shadow-md">
                                    <div key={eventType} className="text-base font-semibold text-indigo-600">
                                        Event Type: <span className="text-gray-900">{eventType}</span>
                                    </div>
                                    <Button onClick={handleEventTypeOpen} type="button" className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2 rounded-md">
                                        Change Event Type
                                    </Button>
                                </div>
                                <CreateTabs tabs={tabs} control={control} />
                            </CreateContainer>

                        </div>
                    </form>
                </Form>
            </div>



        </>
    );
}
