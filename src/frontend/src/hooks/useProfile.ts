import { createActor } from "@/backend";
import type { UserProfile } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const QUERY_KEY = "profile";

export function useProfile(userId?: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<UserProfile | null>({
    queryKey: [QUERY_KEY, userId],
    queryFn: async () => {
      if (!actor || !userId) return null;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (actor as any).getProfile?.(userId);
      return result ?? null;
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

export function useCreateProfile() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation<UserProfile, Error, { displayName: string }>({
    mutationFn: async ({ displayName }) => {
      if (!actor) throw new Error("Actor not ready");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (actor as any).createProfile(displayName);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEY] }),
  });
}

export function useUpdateProfile() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation<
    UserProfile,
    Error,
    { displayName: string; avatarUrl?: string; isPremium: boolean }
  >({
    mutationFn: async ({ displayName, avatarUrl, isPremium }) => {
      if (!actor) throw new Error("Actor not ready");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (actor as any).updateProfile(
        displayName,
        avatarUrl ?? null,
        isPremium,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEY] }),
  });
}
