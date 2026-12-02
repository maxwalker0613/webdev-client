"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

const tool = "rounded border px-2 py-0.5 text-sm";
const on = "border-red-600 bg-red-50 text-red-700";
const off = "border-neutral-300 bg-white text-neutral-800";

export default function RichTextEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class:
          "min-h-[120px] px-3 py-2 outline-none [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6",
      },
    },
  });

  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor?.isActive("bold") ?? false,
      italic: editor?.isActive("italic") ?? false,
      underline: editor?.isActive("underline") ?? false,
      bullets: editor?.isActive("bulletList") ?? false,
      numbers: editor?.isActive("orderedList") ?? false,
    }),
  });

  if (!editor) return null;
  const chain = () => editor.chain().focus();

  return (
    <div className="rounded border border-neutral-300 bg-white">
      <div className="flex flex-wrap gap-1 border-b border-neutral-300 p-1">
        <button type="button" className={`${tool} font-bold ${active?.bold ? on : off}`} onClick={() => chain().toggleBold().run()}>
          B
        </button>
        <button type="button" className={`${tool} italic ${active?.italic ? on : off}`} onClick={() => chain().toggleItalic().run()}>
          I
        </button>
        <button type="button" className={`${tool} underline ${active?.underline ? on : off}`} onClick={() => chain().toggleUnderline().run()}>
          U
        </button>
        <button type="button" className={`${tool} ${active?.bullets ? on : off}`} onClick={() => chain().toggleBulletList().run()}>
          Bullets
        </button>
        <button type="button" className={`${tool} ${active?.numbers ? on : off}`} onClick={() => chain().toggleOrderedList().run()}>
          Numbered
        </button>
        <button type="button" className={`${tool} ${off}`} onClick={() => chain().undo().run()}>
          Undo
        </button>
        <button type="button" className={`${tool} ${off}`} onClick={() => chain().redo().run()}>
          Redo
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
