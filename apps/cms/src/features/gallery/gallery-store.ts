import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteMedia, listMedia, type MediaItem } from "@/lib/media-api";

export const GALLERY_MEDIA_QUERY_KEY = ["media"] as const;

export function useGalleryMediaQuery() {
  return useQuery<MediaItem[]>({
    queryKey: GALLERY_MEDIA_QUERY_KEY,
    queryFn: async () => {
      const response = await listMedia();
      return response.data;
    },
  });
}

export function useDeleteGalleryMediaMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<string> => {
      await deleteMedia(id);
      return id;
    },
    onSuccess: (deletedId) => {
      queryClient.setQueryData<MediaItem[]>(GALLERY_MEDIA_QUERY_KEY, (prev) =>
        (prev ?? []).filter((item) => item.id !== deletedId),
      );
    },
  });
}
