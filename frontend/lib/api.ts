import axios from "axios"
import Cookies from "js-cookie"

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api/v1",
  headers: { "Content-Type": "application/json" },
})

api.interceptors.request.use((config) => {
  const token = Cookies.get("access_token")
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      const refresh = Cookies.get("refresh_token")
      if (refresh) {
        try {
          const { data } = await axios.post(
            `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api/v1"}/auth/refresh`,
            { refreshToken: refresh }
          )
          Cookies.set("access_token", data.data.accessToken, { expires: 1 })
          if (data.data.refreshToken) {
            Cookies.set("refresh_token", data.data.refreshToken, { expires: 30 })
          }
          original.headers.Authorization = `Bearer ${data.data.accessToken}`
          return api(original)
        } catch {
          Cookies.remove("access_token")
          Cookies.remove("refresh_token")
          window.location.href = "/login"
        }
      }
    }
    return Promise.reject(error)
  }
)

export default api
