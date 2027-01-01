const TOKEN_KEY = "tapasya_access_token"

let unauthorizedListener = null

export function setUnauthorizedListener(listener) {
  unauthorizedListener = listener
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_KEY)
  }
}

export class ApiError extends Error {
  constructor(status, message, fieldErrors = null) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export async function apiRequest(path, options = {}) {
  const { method = "GET", body, isFormData = false, auth = true } = options
  const headers = {}

  if (auth) {
    const token = getStoredToken()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
  }

  let payload
  if (body !== undefined) {
    if (isFormData) {
      payload = body
    } else {
      headers["Content-Type"] = "application/json"
      payload = JSON.stringify(body)
    }
  }

  let response
  try {
    response = await fetch(path, {
      method,
      headers,
      body: payload,
    })
  } catch {
    throw new ApiError(
      0,
      "Unable to reach Tapasya right now. Please try again in a moment."
    )
  }

  if (response.status === 204) {
    return null
  }

  const contentType = response.headers.get("content-type") || ""
  const data = contentType.includes("application/json") ? await response.json() : null

  if (!response.ok) {
    if (response.status === 401 && auth && unauthorizedListener) {
      unauthorizedListener()
    }
    throw new ApiError(
      response.status,
      data?.message || `Request failed with status ${response.status}`,
      data?.fieldErrors || null
    )
  }

  return data
}
