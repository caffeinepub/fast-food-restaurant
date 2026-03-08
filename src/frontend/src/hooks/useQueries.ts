import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { MenuItem } from "../backend.d";
import { useActor } from "./useActor";

// ===== Queries =====

export function useGetAvailableMenuItems() {
  const { actor, isFetching } = useActor();
  return useQuery<MenuItem[]>({
    queryKey: ["availableMenuItems"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAvailableMenuItems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMenuItems() {
  const { actor, isFetching } = useActor();
  return useQuery<MenuItem[]>({
    queryKey: ["menuItems"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMenuItems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

// ===== Mutations =====

export function useAddMenuItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      description: string;
      price: bigint;
      category: string;
      available: boolean;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addMenuItem(
        data.name,
        data.description,
        data.price,
        data.category,
        data.available,
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["menuItems"] });
      void queryClient.invalidateQueries({ queryKey: ["availableMenuItems"] });
    },
  });
}

export function useUpdateMenuItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: bigint;
      name: string;
      description: string;
      price: bigint;
      category: string;
      available: boolean;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateMenuItem(
        data.id,
        data.name,
        data.description,
        data.price,
        data.category,
        data.available,
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["menuItems"] });
      void queryClient.invalidateQueries({ queryKey: ["availableMenuItems"] });
    },
  });
}

export function useDeleteMenuItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteMenuItem(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["menuItems"] });
      void queryClient.invalidateQueries({ queryKey: ["availableMenuItems"] });
    },
  });
}

export function useSeedData() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      return actor.seedData();
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["menuItems"] });
      void queryClient.invalidateQueries({ queryKey: ["availableMenuItems"] });
    },
  });
}
