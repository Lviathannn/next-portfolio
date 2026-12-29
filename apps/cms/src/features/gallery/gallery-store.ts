import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { MediaItem } from "@/lib/media-api";
import { MOCK_GALLERY_MEDIA } from "./mock-media";

export const GALLERY_MEDIA_QUERY_KEY = ["gallery-media"] as const;

let inMemoryMedia: MediaItem[] = [...MOCK_GALLERY_MEDIA];

export function useGalleryMediaQuery() {
  return useQuery<MediaItem[]>({
    queryKey: GALLERY_MEDIA_QUERY_KEY,
    queryFn: async () => inMemoryMedia,
    initialData: () => inMemoryMedia,
    staleTime: Infinity,
  });
}

export function useDeleteGalleryMediaMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<string> => {
      inMemoryMedia = inMemoryMedia.filter((item) => item.id !== id);
      return id;
    },
    onSuccess: () => {
      queryClient.setQueryData<MediaItem[]>(GALLERY_MEDIA_QUERY_KEY, [
        ...inMemoryMedia,
      ]);
    },
  });
}
