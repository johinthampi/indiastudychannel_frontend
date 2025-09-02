"use client";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import ToolBar from "./ToolBar";
import Heading from "@tiptap/extension-heading";
import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import BulletList from "@tiptap/extension-bullet-list";
import OrderedList from "@tiptap/extension-ordered-list";
import ImageResize from "tiptap-extension-resize-image";

export default function RichTextEditor({ content, onChange }) {
const editor = useEditor({
    extensions: [
      StarterKit.configure(),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Heading.configure({
        levels: [1, 2, 3],
      }),
      OrderedList.configure({
        HTMLAttributes: {
          class: "list-decimal ml-3",
        },
      }),
      BulletList.configure({
        HTMLAttributes: {
          class: "list-disc ml-3",
        },
      }),
      Highlight,
      Image.configure({
        HTMLAttributes: {
          class: 'media-image',
        },
        uploadImage: file => {
          // Implement your image upload logic here
          return new Promise((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = () => resolve(reader.result)
            reader.onerror = reject
            reader.readAsDataURL(file)
          })
        },
      }),
      ImageResize,
      // Extension.create({
      //   name: 'mediaUpload',
      //   addCommands() {
      //     return {
      //       uploadVideo: () => ({ commands }) => {
      //         const input = document.createElement('input')
      //         input.type = 'file'
      //         input.accept = 'video/*'
      //         input.onchange = async () => {
      //           const file = input.files[0]
      //           if (file) {
      //             // Implement your video upload logic here
      //             const videoUrl = URL.createObjectURL(file)
      //             commands.insertContent(`<video controls src="${videoUrl}"></video>`)
      //           }
      //         }
      //         input.click()
      //         return true
      //       },
      //       uploadAudio: () => ({ commands }) => {
      //         const input = document.createElement('input')
      //         input.type = 'file'
      //         input.accept = 'audio/*'
      //         input.onchange = async () => {
      //           const file = input.files[0]
      //           if (file) {
      //             // Implement your audio upload logic here
      //             const audioUrl = URL.createObjectURL(file)
      //             commands.insertContent(`<audio controls src="${audioUrl}"></audio>`)
      //           }
      //         }
      //         input.click()
      //         return true
      //       },
      //     }
      //   },
      // }),
    ],
    content: content,
    editorProps: {
      attributes: {
        class: "min-h-[156px] border rounded-md bg-slate-50 py-2 px-3",
      },
    },
    onUpdate: ({ editor }) => {
      console.log(editor.getHTML());
      onChange(editor.getHTML());
    },
  });
  return (
    <div>
      <ToolBar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}
