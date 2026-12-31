import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  ImageIcon,
  Loader2,
  X,
} from "lucide-react";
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
import { formatBytes } from "@/lib/media-api";
import { FormFieldWrapper } from "./form-field-wrapper";
import { useFormField } from "./use-form-field";

export type MediaListItemValue = string | File;

export type FormFieldMediaListProps = {
  name: string;
  label?: string;
  labelRight?: ReactNode;
  description?: string;
  accept?: string;
  maxItems?: number;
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

type MediaAttachmentRowProps = {
  item: MediaListItemValue;
  index: number;
  total: number;
  isSubmitting: boolean;
  disabled: boolean;
  hasError: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
};

function MediaAttachmentRow({
  item,
  index,
  total,
  isSubmitting,
  disabled,
  hasError,
  onMoveUp,
  onMoveDown,
  onRemove,
}: MediaAttachmentRowProps) {
  const isFile = item instanceof File;
  const stringUrl = typeof item === "string" ? item.trim() : "";
  const [imageLoadError, setImageLoadError] = useState(false);

  const objectUrl = useMemo(() => {
    if (!(item instanceof File)) return null;
    return URL.createObjectURL(item);
  }, [item]);

  useEffect(() => {
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [objectUrl]);

  const previewUrl = isFile
    ? objectUrl
    : isPreviewableUrl(stringUrl)
      ? stringUrl
      : null;

  const state: AttachmentState = hasError
    ? "error"
    : isFile
      ? isSubmitting
        ? "uploading"
        : "pending"
      : "done";

  const title = isFile
    ? item.name
    : stringUrl
      ? getFilenameFromUrl(stringUrl)
      : `Slide ${String(index + 1).padStart(2, "0")}`;

  const slideLabel =
    index === 0
      ? "Cover · Slide 01"
      : `Slide ${String(index + 1).padStart(2, "0")}`;

  const subtitle = isFile
    ? isSubmitting
      ? `${slideLabel} · Uploading...`
      : `${slideLabel} · ${formatBytes(item.size)} · Ready on save`
    : `${slideLabel} · ${stringUrl.startsWith("http") ? "Cloudinary" : "Stored"}`;

  return (
    <Attachment state={state}>
      <AttachmentMedia
        variant={previewUrl && !imageLoadError ? "image" : "default"}
      >
        {isFile && isSubmitting ? (
          <Loader2
            size={16}
            strokeWidth={1.75}
            className="text-primary animate-spin"
          />
        ) : previewUrl && !imageLoadError ? (
          <img
            src={previewUrl}
            alt={title}
            onError={() => setImageLoadError(true)}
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
        {!disabled && total > 1 && (
          <>
            <AttachmentAction
              onClick={onMoveUp}
              disabled={index === 0}
              aria-label={`Move ${title} up`}
              title="Move up"
            >
              <ArrowUp size={13} strokeWidth={1.5} />
            </AttachmentAction>
            <AttachmentAction
              onClick={onMoveDown}
              disabled={index === total - 1}
              aria-label={`Move ${title} down`}
              title="Move down"
            >
              <ArrowDown size={13} strokeWidth={1.5} />
            </AttachmentAction>
          </>
        )}

        {previewUrl && (
          <AttachmentAction asChild>
            <a
              href={previewUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${title}`}
              title="Open image"
            >
              <ExternalLink size={13} strokeWidth={1.5} />
            </a>
          </AttachmentAction>
        )}

        {!disabled && (
          <AttachmentAction
            onClick={onRemove}
            aria-label={`Remove ${title}`}
            title="Remove"
            className="hover:bg-destructive/15 hover:text-destructive"
          >
            <X size={14} strokeWidth={1.75} />
          </AttachmentAction>
        )}
      </AttachmentActions>
    </Attachment>
  );
}

export function FormFieldMediaList({
  name,
  label,
  labelRight,
  description,
  accept = "image/jpeg,image/png,image/webp,image/gif,image/svg+xml,image/avif",
  maxItems = 8,
  disabled,
  containerClassName,
}: FormFieldMediaListProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const generatedId = useId();
  const fieldId = `${name}-${generatedId}`;
  const errorId = `${fieldId}-error`;

  const { formik, value, error, isSubmitting } = useFormField<
    MediaListItemValue[]
  >(name, "FormFieldMediaList");

  const items = Array.isArray(value) ? value : [];
  const isDisabled = disabled ?? isSubmitting;
  const remainingSlots = Math.max(0, maxItems - items.length);

  const updateList = (next: MediaListItemValue[]) => {
    void formik.setFieldValue(name, next);
    void formik.setFieldTouched(name, true, false);
  };

  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const picked = Array.from(fileList).slice(0, remainingSlots);
    if (picked.length > 0) {
      updateList([...items, ...picked]);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const moveItem = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    updateList(next);
  };

  const removeItem = (index: number) => {
    updateList(items.filter((_, idx) => idx !== index));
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
          multiple
          accept={accept}
          disabled={isDisabled || remainingSlots === 0}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onBlur={formik.handleBlur}
          onChange={(event) => handleFilesSelected(event.currentTarget.files)}
        />

        {items.length > 0 ? (
          <div className="space-y-2">
            {items.map((item, index) => (
              <MediaAttachmentRow
                key={
                  item instanceof File
                    ? `file-${item.name}-${item.size}-${item.lastModified}-${index}`
                    : `url-${item}-${index}`
                }
                item={item}
                index={index}
                total={items.length}
                isSubmitting={isSubmitting}
                disabled={isDisabled}
                hasError={Boolean(error)}
                onMoveUp={() => moveItem(index, index - 1)}
                onMoveDown={() => moveItem(index, index + 1)}
                onRemove={() => removeItem(index)}
              />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground/75 font-mono text-[11px]">
            Up to {maxItems} images · First image is cover · Max 10 MB each
          </p>
        )}
      </div>
    </FormFieldWrapper>
  );
}
