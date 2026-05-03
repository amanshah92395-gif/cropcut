import { createActor } from "@/backend";
import type { Project } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const QUERY_KEY = "projects";

export function useProjects() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Project[]>({
    queryKey: [QUERY_KEY],
    queryFn: async () => {
      if (!actor) return [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (actor as any).getProjects?.() ?? [];
    },
    enabled: !!actor && !isFetching,
  });
}

export function useProject(projectId: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Project | null>({
    queryKey: [QUERY_KEY, projectId],
    queryFn: async () => {
      if (!actor) return null;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (actor as any).getProject?.(projectId);
      return result ?? null;
    },
    enabled: !!actor && !isFetching && !!projectId,
  });
}

export function useCreateProject() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation<Project, Error, { title: string }>({
    mutationFn: async ({ title }) => {
      if (!actor) throw new Error("Actor not ready");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (actor as any).createProject(title);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEY] }),
  });
}

export function useUpdateProject() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation<
    Project | null,
    Error,
    { projectId: string; title: string; timelineJson: string }
  >({
    mutationFn: async ({ projectId, title, timelineJson }) => {
      if (!actor) throw new Error("Actor not ready");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (
        (actor as any).updateProject?.(projectId, title, timelineJson) ?? null
      );
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: [QUERY_KEY] });
      qc.invalidateQueries({ queryKey: [QUERY_KEY, vars.projectId] });
    },
  });
}

export function useDeleteProject() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation<boolean, Error, string>({
    mutationFn: async (projectId) => {
      if (!actor) throw new Error("Actor not ready");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (actor as any).deleteProject?.(projectId) ?? false;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEY] }),
  });
}
