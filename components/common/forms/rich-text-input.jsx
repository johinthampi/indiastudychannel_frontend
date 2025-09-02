"use client";

import { useEditor, EditorContent, Extension } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Heading from "@tiptap/extension-heading";
import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import BulletList from "@tiptap/extension-bullet-list";
import OrderedList from "@tiptap/extension-ordered-list";
import ImageResize from "tiptap-extension-resize-image";

import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import ToolBar from "@/components/RichTextEditor/ToolBar";

const RichTextEditorInput = ({
    control,
    name,
    label,
    isRequired = false,
    defaultValue = "",
    placeholder = "",
    className = "",
    disabled = false,
}) => {
    return (
        <FormField
            control={control}
            name={name}
            defaultValue={defaultValue}
            rules={{
                required: isRequired ? `${label || "This field"} is required` : false,
              }}
            render={({ field, fieldState }) => {
                const editor = useEditor({
                    editable: !disabled,
                    extensions: [
                        StarterKit.configure(),
                        TextAlign.configure({ types: ["heading", "paragraph"] }),
                        Heading.configure({ levels: [1, 2, 3] }),
                        OrderedList.configure({ HTMLAttributes: { class: "list-decimal ml-3" } }),
                        BulletList.configure({ HTMLAttributes: { class: "list-disc ml-3" } }),
                        Highlight,
                        Image.configure({
                            HTMLAttributes: { class: "media-image" },
                            uploadImage: (file) =>
                                new Promise((resolve, reject) => {
                                    const reader = new FileReader();
                                    reader.onload = () => resolve(reader.result);
                                    reader.onerror = reject;
                                    reader.readAsDataURL(file);
                                }),
                        }),
                        ImageResize,
                    ],
                    content: field.value,
                    editorProps: {
                        attributes: {
                            class: `min-h-[156px] border rounded-md bg-slate-50 py-2 px-3 focus:outline-none ${fieldState?.error ? "border-red-500" : ""
                                } ${className}`,
                        },
                    },
                    onUpdate: ({ editor }) => {
                        field.onChange(editor.getHTML()); // sync with RHF
                    },
                });

                return (
                    <FormItem>
                        {label && (
                            <FormLabel className="text-sm font-medium text-gray-700">
                                {label}
                                {isRequired && " *"}
                            </FormLabel>
                        )}
                        <FormControl>
                            <div>
                                <ToolBar editor={editor} />
                                <EditorContent editor={editor} />
                            </div>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                );
            }}
        />
    );
};

export default RichTextEditorInput;
