import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ExternalLink, FileText, ImageIcon, Loader2, X } from "lucide-react";
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  type AttachmentState,
} from "@/components/ui/attachment";
import { Input } from "@/components/ui/input";
import type { MediaFieldValue } from "@/lib/form-data";
import { formatBytes } from "@/lib/media-api";
import { FormFieldWrapper } from "./form-field-wrapper";
import { useFormField } from "./use-form-field";

export type FormFieldMediaProps = {
  name: string;
  label?: string;
  labelRight?: ReactNode;
  description?: string;
  accept?: string;
  kind?: "image" | "document";
  disabled?: boolean;
  containerClassName?: string;
};

function getFilenameFromUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl, "http://localhost");
    const lastSegment = parsed.pathname.split("/").filter(Boolean).pop();
    return lastSegment ? decodeURIComponent(lastSegment) : rawUrl;
  } catch {
    const lastSegment = rawUrl.split("/").filter(Boolean).pop();
    return lastSegment || rawUrl;
  }
}

function isPreviewableUrl(value: string): boolean {
  return (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("/") ||
    value.startsWith("blob:")
  );
}

export function FormFieldMedia({
  name,
  label,
  labelRight,
  description,
  accept = "image/*",
  kind = "image",
  disabled,
  containerClassName,
}: FormFieldMediaProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const generatedId = useId();
  const fieldId = `${name}-${generatedId}`;
  const errorId = `${fieldId}-error`;

  const { formik, value, error, isSubmitting } = useFormField<MediaFieldValue>(
    name,
    "FormFieldMedia",
  );

  const isFile = value instanceof File;
  const stringUrl = typeof value === "string" ? value.trim() : "";
  const [imageLoadError, setImageLoadError] = useState(false);

  const objectUrl = useMemo(() => {
    if (!(value instanceof File)) return null;
    return URL.createObjectURL(value);
  }, [value]);

  useEffect(() => {
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [objectUrl]);

  // Reset native file input whenever form resets or value switches back to a saved URL/empty
  useEffect(() => {
    if (!(value instanceof File) && fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setImageLoadError(false);
  }, [value]);

  const isDisabled = disabled ?? isSubmitting;
  const hasValue = isFile || stringUrl.length > 0;

  const previewUrl = isFile
    ? objectUrl
    : isPreviewableUrl(stringUrl)
      ? stringUrl
      : null;

  const attachmentState: AttachmentState = error
    ? "error"
    : isFile
      ? isSubmitting
        ? "uploading"
        : "pending"
      : "done";

  const title = isFile
    ? value.name
    : stringUrl
      ? getFilenameFromUrl(stringUrl)
      : "";

  const subtitle = isFile
    ? isSubmitting
      ? `${formatBytes(value.size)} · Uploading to Cloudinary...`
      : `${formatBytes(value.size)} · Ready to upload on save`
    : stringUrl.startsWith("http")
      ? "Cloudinary · Stored"
      : stringUrl;

  const handleClear = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    void formik.setFieldValue(name, "");
    void formik.setFieldTouched(name, true, false);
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
      <div className="space-y-2.5">
        <Input
          ref={fileInputRef}
          id={fieldId}
          name={name}
          type="file"
          accept={accept}
          disabled={isDisabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onBlur={formik.handleBlur}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (!file) return;
            void formik.setFieldValue(name, file);
            void formik.setFieldTouched(name, true, false);
          }}
        />

        {hasValue ? (
          <Attachment state={attachmentState}>
            <AttachmentMedia
              variant={
                kind === "image" && previewUrl && !imageLoadError
                  ? "image"
                  : "default"
              }
            >
              {isFile && isSubmitting ? (
                <Loader2
                  size={16}
                  strokeWidth={1.75}
                  className="text-primary animate-spin"
                />
              ) : kind === "image" && previewUrl && !imageLoadError ? (
                <img
                  src={previewUrl}
                  alt={title || label || "Media preview"}
                  onError={() => setImageLoadError(true)}
                />
              ) : kind === "document" ? (
                <FileText
                  size={18}
                  strokeWidth={1.5}
                  className="text-primary"
                />
              ) : (
                <ImageIcon size={18} strokeWidth={1.5} />
              )}
            </AttachmentMedia>

            <AttachmentContent>
              <AttachmentTitle title={title}>{title}</AttachmentTitle>
              <AttachmentDescription title={subtitle}>
                {subtitle}
              </AttachmentDescription>
            </AttachmentContent>

            <AttachmentActions>
              {previewUrl && (
                <AttachmentAction asChild>
                  <a
                    href={previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${title}`}
                    title="Open file"
                  >
                    <ExternalLink size={14} strokeWidth={1.5} />
                  </a>
                </AttachmentAction>
              )}

              {!isDisabled && (
                <AttachmentAction
                  onClick={handleClear}
                  aria-label={`Remove ${title}`}
                  title="Remove"
                  className="hover:bg-destructive/15 hover:text-destructive"
                >
                  <X size={14} strokeWidth={1.75} />
                </AttachmentAction>
              )}
            </AttachmentActions>
          </Attachment>
        ) : (
          <p className="text-muted-foreground/75 font-mono text-[11px]">
            {kind === "document"
              ? "PDF · Max 10 MB · Uploads on save"
              : "PNG, JPG, WebP, SVG, AVIF · Max 10 MB · Uploads on save"}
          </p>
        )}
      </div>
    </FormFieldWrapper>
  );
}
