/**
 * @module services/api
 * Axios client with auth header injection and single-flight token refresh.
 */
import axios from 'axios';
import { useAuthStore } from '@/stores/authStore';

/**
 * Shared Axios instance for all backend calls.
 *
 * Request interceptor attaches `Authorization: Bearer <token>` from the auth store.
 * Response interceptor handles 401 once per request: a single in-flight
 * `authStore.refreshToken()` call is shared, concurrent 401s are queued and replayed,
 * and a failed refresh calls `authStore.logout()`. `/login`, `/register`, `/refresh`
 * are never retried.
 *
 * @type {import('axios').AxiosInstance}
 * @example
 * const { data } = await apiClient.get('/admin/rooms', { params: { page: 1 } })
 */
const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
    timeout: 10000,
    headers: {
        'ngrok-skip-browser-warning': '69420',
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

apiClient.interceptors.request.use((config) => {
    const authStore = useAuthStore()
    if (authStore.token) {
        const tokenHeader = authStore.token.startsWith('Bearer ')
            ? authStore.token
            : `Bearer ${authStore.token}`
        config.headers.Authorization = tokenHeader
    }
    return config
}, (error) => Promise.reject(error))

// Single-flight refresh: when several requests hit 401 together, only the first calls /refresh;
// the rest wait in failedQueue and are replayed with the new token. Avoids a refresh storm and
// race conditions where a stale refresh invalidates a newer token.
let isRefreshing = false
let failedQueue = []

/**
 * Settle every request queued while a refresh was in flight.
 *
 * @param {Error|null} error - Rejects all when set.
 * @param {string|null} [token=null] - New token; resolves all when no error.
 * @returns {void}
 */
const processQueue = (error, token = null) => {
    failedQueue.forEach((promise) => {
        if (error) {
            promise.reject(error)
        } else {
            promise.resolve(token)
        }
    })
    failedQueue = []
}

apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config
        const authStore = useAuthStore()

        if (
            error.response?.status === 401 &&
            // `_retry` stops an infinite loop if the replayed request also returns 401; auth endpoints are
            // excluded because a 401 there means bad credentials or a dead session, not an expired token.
            !originalRequest._retry &&
            !originalRequest.url.includes('/login') &&
            !originalRequest.url.includes('/register') &&
            !originalRequest.url.includes('/refresh')
        ) {
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject })
                })
                    .then((token) => {
                        originalRequest.headers.Authorization = token
                        return apiClient(originalRequest)
                    })
                    .catch((err) => Promise.reject(err))
            }

            originalRequest._retry = true
            isRefreshing = true

            try {
                const newToken = await authStore.refreshToken()
                processQueue(null, newToken)

                originalRequest.headers.Authorization = newToken
                return apiClient(originalRequest)
            } catch (refreshError) {
                processQueue(refreshError, null)
                // Refresh failed (token unrecoverable): reject the queue first so waiting callers settle, then end the session.
                authStore.logout()
                return Promise.reject(refreshError)
            } finally {
                isRefreshing = false
            }
        }

        return Promise.reject(error)
    }
)

export default apiClient