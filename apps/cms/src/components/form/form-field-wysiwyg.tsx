import { useEffect, useId, useState, type ReactNode } from "react";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import UnderlineExtension from "@tiptap/extension-underline";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Code,
  Code2,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Underline,
  Undo2,
  Unlink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { FormFieldWrapper } from "./form-field-wrapper";
import { useFormField } from "./use-form-field";

export type FormFieldWysiwygProps = {
  name: string;
  label?: string;
  labelRight?: ReactNode;
  description?: string;
  placeholder?: string;
  disabled?: boolean;
  containerClassName?: string;
  onApplyReadTime?: (readTime: string) => void;
};

type ToolbarButtonProps = {
  active?: boolean;
  disabled?: boolean;
  label: string;
  onClick: () => void;
  children: ReactNode;
};

function ToolbarButton({
  active = false,
  disabled = false,
  label,
  onClick,
  children,
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      title={label}
      className={cn(
        "focus-visible:ring-ring inline-flex size-8 cursor-pointer items-center justify-center rounded-md transition-colors duration-100 focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40",
        active
          ? "bg-primary/15 text-primary"
          : "text-muted-foreground hover:text-foreground hover:bg-white/[0.06]",
      )}
    >
      {children}
    </button>
  );
}

function countWordsFromHtml(html: string): number {
  const plain = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!plain) return 0;
  return plain.split(" ").length;
}

export function FormFieldWysiwyg({
  name,
  label,
  labelRight,
  description,
  placeholder = "Write the project overview, architecture notes, and technical takeaways...",
  disabled,
  containerClassName,
  onApplyReadTime,
}: FormFieldWysiwygProps) {
  const generatedId = useId();
  const fieldId = `${name}-${generatedId}`;
  const errorId = `${fieldId}-error`;
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  const { formik, value, error, isSubmitting } = useFormField<string>(
    name,
    "FormFieldWysiwyg",
  );

  const isDisabled = disabled ?? isSubmitting;

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: false,
        underline: false,
      }),
      UnderlineExtension,
      LinkExtension.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: value || "",
    editable: !isDisabled,
    onUpdate: ({ editor: instance }) => {
      const html = instance.isEmpty ? "" : instance.getHTML();
      void formik.setFieldValue(name, html);
    },
    onBlur: () => {
      void formik.setFieldTouched(name, true);
    },
  });

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!isDisabled);
  }, [editor, isDisabled]);

  useEffect(() => {
    if (!editor) return;
    const currentHtml = editor.isEmpty ? "" : editor.getHTML();
    const nextHtml = value || "";
    if (nextHtml !== currentHtml) {
      editor.commands.setContent(nextHtml, { emitUpdate: false });
    }
  }, [editor, value]);

  const wordCount = countWordsFromHtml(value || "");
  const estimatedMinutes = Math.max(1, Math.ceil(wordCount / 200));
  const estimatedLabel = `${estimatedMinutes} min read`;

  const handleOpenLinkPopover = (nextOpen: boolean) => {
    if (nextOpen && editor) {
      const existingHref = editor.getAttributes("link").href as
        string | undefined;
      setLinkUrl(existingHref ?? "");
    }
    setLinkOpen(nextOpen);
  };

  const handleSetLink = () => {
    if (!editor) return;
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setLinkOpen(false);
      return;
    }

    const normalized =
      trimmed.startsWith("http://") || trimmed.startsWith("https://")
        ? trimmed
        : `https://${trimmed}`;

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: normalized })
      .run();
    setLinkOpen(false);
  };

  return (
    <FormFieldWrapper
      id={fieldId}
      label={label}
      labelRight={labelRight}
      description={description}
      error={error}
      errorId={errorId}
      className={containerClassName}
    >
      <div
        id={fieldId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          "overflow-hidden rounded-xl border bg-[#0b0d12] transition-[border-color] duration-150",
          error
            ? "border-destructive"
            : "focus-within:border-primary/70 border-white/14",
          isDisabled && "opacity-75",
        )}
      >
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-0.5 border-b border-white/[0.08] bg-[#11131a]/80 px-2 py-1.5">
          <ToolbarButton
            label="Heading 2"
            disabled={isDisabled || !editor}
            active={editor?.isActive("heading", { level: 2 })}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 2 }).run()
            }
          >
            <Heading2 size={15} strokeWidth={1.5} />
          </ToolbarButton>

          <ToolbarButton
            label="Heading 3"
            disabled={isDisabled || !editor}
            active={editor?.isActive("heading", { level: 3 })}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 3 }).run()
            }
          >
            <Heading3 size={15} strokeWidth={1.5} />
          </ToolbarButton>

          <span className="mx-1 h-4 w-px bg-white/[0.08]" aria-hidden="true" />

          <ToolbarButton
            label="Bold"
            disabled={isDisabled || !editor}
            active={editor?.isActive("bold")}
            onClick={() => editor?.chain().focus().toggleBold().run()}
          >
            <Bold size={15} strokeWidth={1.5} />
          </ToolbarButton>

          <ToolbarButton
            label="Italic"
            disabled={isDisabled || !editor}
            active={editor?.isActive("italic")}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
          >
            <Italic size={15} strokeWidth={1.5} />
          </ToolbarButton>

          <ToolbarButton
            label="Underline"
            disabled={isDisabled || !editor}
            active={editor?.isActive("underline")}
            onClick={() => editor?.chain().focus().toggleUnderline().run()}
          >
            <Underline size={15} strokeWidth={1.5} />
          </ToolbarButton>

          <ToolbarButton
            label="Inline code"
            disabled={isDisabled || !editor}
            active={editor?.isActive("code")}
            onClick={() => editor?.chain().focus().toggleCode().run()}
          >
            <Code size={15} strokeWidth={1.5} />
          </ToolbarButton>

          <span className="mx-1 h-4 w-px bg-white/[0.08]" aria-hidden="true" />

          <ToolbarButton
            label="Bullet list"
            disabled={isDisabled || !editor}
            active={editor?.isActive("bulletList")}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
          >
            <List size={15} strokeWidth={1.5} />
          </ToolbarButton>

          <ToolbarButton
            label="Numbered list"
            disabled={isDisabled || !editor}
            active={editor?.isActive("orderedList")}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered size={15} strokeWidth={1.5} />
          </ToolbarButton>

          <ToolbarButton
            label="Blockquote"
            disabled={isDisabled || !editor}
            active={editor?.isActive("blockquote")}
            onClick={() => editor?.chain().focus().toggleBlockquote().run()}
          >
            <Quote size={15} strokeWidth={1.5} />
          </ToolbarButton>

          <ToolbarButton
            label="Code block"
            disabled={isDisabled || !editor}
            active={editor?.isActive("codeBlock")}
            onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
          >
            <Code2 size={15} strokeWidth={1.5} />
          </ToolbarButton>

          <span className="mx-1 h-4 w-px bg-white/[0.08]" aria-hidden="true" />

          <Popover open={linkOpen} onOpenChange={handleOpenLinkPopover}>
            <PopoverTrigger asChild>
              <button
                type="button"
                disabled={isDisabled || !editor}
                aria-label="Insert link"
                title="Insert link"
                className={cn(
                  "focus-visible:ring-ring inline-flex size-8 cursor-pointer items-center justify-center rounded-md transition-colors duration-100 focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40",
                  editor?.isActive("link")
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/[0.06]",
                )}
              >
                <Link2 size={15} strokeWidth={1.5} />
              </button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-72 space-y-2 p-2.5">
              <p className="text-muted-foreground text-xs font-medium">
                Link URL
              </p>
              <div className="flex items-center gap-1.5">
                <Input
                  type="url"
                  value={linkUrl}
                  onChange={(event) => setLinkUrl(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleSetLink();
                    }
                  }}
                  placeholder="https://example.com"
                  className="h-8 text-xs"
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={handleSetLink}
                  className="h-8 px-2.5 text-xs"
                >
                  Apply
                </Button>
              </div>
            </PopoverContent>
          </Popover>

          {editor?.isActive("link") && (
            <ToolbarButton
              label="Remove link"
              disabled={isDisabled}
              onClick={() =>
                editor.chain().focus().extendMarkRange("link").unsetLink().run()
              }
            >
              <Unlink size={15} strokeWidth={1.5} />
            </ToolbarButton>
          )}

          <div className="ml-auto flex items-center gap-0.5">
            <ToolbarButton
              label="Undo"
              disabled={isDisabled || !editor?.can().undo()}
              onClick={() => editor?.chain().focus().undo().run()}
            >
              <Undo2 size={15} strokeWidth={1.5} />
            </ToolbarButton>
            <ToolbarButton
              label="Redo"
              disabled={isDisabled || !editor?.can().redo()}
              onClick={() => editor?.chain().focus().redo().run()}
            >
              <Redo2 size={15} strokeWidth={1.5} />
            </ToolbarButton>
          </div>
        </div>

        {/* Editor surface */}
        <EditorContent
          editor={editor}
          className="[&_.ProseMirror_a]:text-primary [&_.is-editor-empty:first-child::before]:text-muted-foreground/60 px-4 py-3.5 text-sm leading-relaxed text-slate-200 [&_.ProseMirror]:min-h-[320px] [&_.ProseMirror]:outline-none [&_.ProseMirror_a]:underline [&_.ProseMirror_a]:underline-offset-4 [&_.ProseMirror_blockquote]:my-3 [&_.ProseMirror_blockquote]:border-l-2 [&_.ProseMirror_blockquote]:border-white/20 [&_.ProseMirror_blockquote]:pl-4 [&_.ProseMirror_blockquote]:text-slate-400 [&_.ProseMirror_code]:rounded [&_.ProseMirror_code]:border [&_.ProseMirror_code]:border-white/[0.08] [&_.ProseMirror_code]:bg-white/[0.04] [&_.ProseMirror_code]:px-1.5 [&_.ProseMirror_code]:py-0.5 [&_.ProseMirror_code]:font-mono [&_.ProseMirror_code]:text-xs [&_.ProseMirror_code]:text-slate-100 [&_.ProseMirror_h2]:mt-5 [&_.ProseMirror_h2]:mb-2 [&_.ProseMirror_h2]:text-base [&_.ProseMirror_h2]:font-medium [&_.ProseMirror_h2]:tracking-[-0.01em] [&_.ProseMirror_h2]:text-slate-100 [&_.ProseMirror_h2:first-child]:mt-0 [&_.ProseMirror_h3]:mt-4 [&_.ProseMirror_h3]:mb-1.5 [&_.ProseMirror_h3]:text-sm [&_.ProseMirror_h3]:font-medium [&_.ProseMirror_h3]:text-slate-100 [&_.ProseMirror_ol]:mb-3 [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:space-y-1 [&_.ProseMirror_ol]:pl-5 [&_.ProseMirror_p]:mb-3 [&_.ProseMirror_p:last-child]:mb-0 [&_.ProseMirror_pre]:my-3 [&_.ProseMirror_pre]:overflow-x-auto [&_.ProseMirror_pre]:rounded-lg [&_.ProseMirror_pre]:border [&_.ProseMirror_pre]:border-white/[0.08] [&_.ProseMirror_pre]:bg-[#11131a] [&_.ProseMirror_pre]:p-3 [&_.ProseMirror_pre_code]:border-0 [&_.ProseMirror_pre_code]:bg-transparent [&_.ProseMirror_pre_code]:p-0 [&_.ProseMirror_strong]:font-medium [&_.ProseMirror_strong]:text-slate-100 [&_.ProseMirror_ul]:mb-3 [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:space-y-1 [&_.ProseMirror_ul]:pl-5 [&_.is-editor-empty:first-child::before]:pointer-events-none [&_.is-editor-empty:first-child::before]:float-left [&_.is-editor-empty:first-child::before]:h-0 [&_.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]"
        />

        {/* Quiet status footer */}
        <div className="text-muted-foreground flex items-center justify-between gap-3 border-t border-white/[0.07] bg-[#11131a]/60 px-4 py-2 font-mono text-[11px] tabular-nums">
          <span>
            {wordCount} {wordCount === 1 ? "word" : "words"} · ~{estimatedLabel}
          </span>

          {onApplyReadTime && wordCount > 0 && !isDisabled && (
            <button
              type="button"
              onClick={() => onApplyReadTime(estimatedLabel)}
              className="text-primary cursor-pointer underline-offset-4 hover:underline"
            >
              Use {estimatedLabel}
            </button>
          )}
        </div>
      </div>
    </FormFieldWrapper>
  );
}
