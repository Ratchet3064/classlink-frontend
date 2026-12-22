import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiDelete, apiGet, apiUpload } from '@/lib/api'
import type { CourseMaterials, Material } from '@/types/api'

export function useCourseMaterials(courseId: number) {
  return useQuery({
    queryKey: ['materials', 'course', courseId],
    queryFn: () => apiGet<Material[]>(`/courses/${courseId}/materials`),
  })
}

/** Materials of the student's (or each child's) classes. */
export function useMyMaterials() {
  return useQuery({ queryKey: ['materials', 'mine'], queryFn: () => apiGet<CourseMaterials[]>('/materials/mine') })
}

export function useUploadMaterial() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ courseId, title, file }: { courseId: number; title: string; file: File }) => {
      const form = new FormData()
      form.append('title', title)
      form.append('file', file)
      return apiUpload<Material>(`/courses/${courseId}/materials`, form)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['materials'] }),
  })
}

export function useDeleteMaterial() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => apiDelete<void>(`/materials/${id}`),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['materials'] }),
  })
}

/** A plain link: same origin, so the login cookie goes with it and the backend checks who may download. */
export function materialFileUrl(id: number): string {
  return `/api/materials/${id}/file`
}
