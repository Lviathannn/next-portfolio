export type MediaFieldValue = string | File | null;

export const FILE_FIELD_PREFIX = "file:";

type BuildMultipartOptions = {
  /**
   * Optional map of dot-separated field paths to Cloudinary subfolders,
   * e.g. `{ "about.image": "about", "about.cv": "documents" }`.
   */
  folders?: Record<string, string>;
};

export type MultipartBuildResult = {
  formData: FormData;
  fileCount: number;
  changedFilePaths: string[];
};

/**
 * Serializes a nested form values object into `FormData`:
 * - Any `File` instance at a field path is extracted and appended as `file:<dot.path>`
 * - Unchanged URL strings remain inside the JSON `payload` (so backend skips re-uploading them)
 * - Optional `folders` metadata is attached so backend stores each file in the right Cloudinary folder
 */
export function buildMultipartFormData<TValues extends Record<string, unknown>>(
  values: TValues,
  options?: BuildMultipartOptions,
): MultipartBuildResult {
  const formData = new FormData();
  const changedFilePaths: string[] = [];

  function walk(node: unknown, path: string): unknown {
    if (node instanceof File) {
      formData.append(`${FILE_FIELD_PREFIX}${path}`, node);
      changedFilePaths.push(path);
      return "";
    }

    if (Array.isArray(node)) {
      return node.map((item, index) =>
        walk(item, path ? `${path}.${index}` : String(index)),
      );
    }

    if (node !== null && typeof node === "object") {
      const next: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(
        node as Record<string, unknown>,
      )) {
        const childPath = path ? `${path}.${key}` : key;
        next[key] = walk(value, childPath);
      }
      return next;
    }

    return node;
  }

  const sanitizedPayload = walk(values, "");
  formData.append("payload", JSON.stringify(sanitizedPayload));

  if (options?.folders && Object.keys(options.folders).length > 0) {
    formData.append("folders", JSON.stringify(options.folders));
  }

  return {
    formData,
    fileCount: changedFilePaths.length,
    changedFilePaths,
  };
}

export function countPendingFiles(values: unknown): number {
  if (values instanceof File) return 1;
  if (Array.isArray(values)) {
    return values.reduce<number>(
      (total, item) => total + countPendingFiles(item),
      0,
    );
  }
  if (values !== null && typeof values === "object") {
    return Object.values(values as Record<string, unknown>).reduce<number>(
      (total, item) => total + countPendingFiles(item),
      0,
    );
  }
  return 0;
}
