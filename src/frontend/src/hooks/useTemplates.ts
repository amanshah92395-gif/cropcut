import { createActor } from "@/backend";
import type { Template } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";

export function useTemplates() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Template[]>({
    queryKey: ["templates"],
    queryFn: async () => {
      if (!actor) return [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (actor as any).getTemplates?.() ?? [];
    },
    enabled: !!actor && !isFetching,
  });
}

export function useTemplate(templateId: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Template | null>({
    queryKey: ["templates", templateId],
    queryFn: async () => {
      if (!actor) return null;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (actor as any).getTemplate?.(templateId);
      return result ?? null;
    },
    enabled: !!actor && !isFetching && !!templateId,
  });
}
