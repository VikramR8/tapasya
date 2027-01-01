import { apiRequest } from "./client"

export function fetchPatterns() {
  return apiRequest("/api/patterns")
}

export function fetchTopics() {
  return apiRequest("/api/topics")
}

export function fetchTopicDetail(slug) {
  return apiRequest(`/api/topics/${encodeURIComponent(slug)}`)
}

export function fetchQuestions(filters = {}) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      params.set(key, String(value).trim())
    }
  })
  const query = params.toString()
  return apiRequest(`/api/questions${query ? `?${query}` : ""}`)
}

export function logQuestionAttempt(externalKey, payload) {
  return apiRequest(`/api/progress/${encodeURIComponent(externalKey)}/attempt`, {
    method: "POST",
    body: payload,
  })
}

export function updateQuestionNotes(externalKey, notes) {
  return apiRequest(`/api/progress/${encodeURIComponent(externalKey)}/notes`, {
    method: "PATCH",
    body: { notes },
  })
}

export function resetQuestionProgress(externalKey) {
  return apiRequest(`/api/progress/${encodeURIComponent(externalKey)}`, {
    method: "DELETE",
  })
}

export function fetchRevisions() {
  return apiRequest("/api/progress/revisions")
}

export function fetchDashboard() {
  return apiRequest("/api/dashboard")
}

export function fetchHeatmap(days = 365) {
  return apiRequest(`/api/dashboard/heatmap?days=${days}`)
}

export function updateProfile(payload) {
  return apiRequest("/api/users/me", {
    method: "PATCH",
    body: payload,
  })
}

export function uploadAvatar(file) {
  const formData = new FormData()
  formData.append("file", file)
  return apiRequest("/api/users/me/avatar", {
    method: "POST",
    body: formData,
    isFormData: true,
  })
}

export function removeAvatar() {
  return apiRequest("/api/users/me/avatar", {
    method: "DELETE",
  })
}
