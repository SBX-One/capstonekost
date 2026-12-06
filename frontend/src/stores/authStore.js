/**
 * @module stores/authStore
 * Authentication session store.
 */
import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import apiClient from '@/services/api'

/**
 * Read the persisted user from localStorage; corrupt or non-object data is removed.
 *
 * @returns {object|null}
 */
function readStoredUser() {
    try {
        const stored = JSON.parse(localStorage.getItem('user') || 'null')
        return typeof stored === 'object' && stored !== null ? stored : null
    } catch {
        localStorage.removeItem('user')
        return null
    }
}

/**
 * Pinia store (id `auth`) holding the session: `user`, `token`, `isAuthenticated`, `userRole`.
 * Persists `auth_token` and `user` in localStorage. `userRole` defaults to `'tenant'`.
 * Endpoints: POST `/register`, `/login`, `/refresh`, `/logout`.
 *
 * @returns {object} Store with `user`, `token`, `isAuthenticated`, `userRole`, `register`, `login`, `refreshToken`, `logout`.
 */
export const useAuthStore = defineStore('auth', () => {
    const user = ref(readStoredUser())
    const token = ref(localStorage.getItem('auth_token') || '')

    /** Getter: `true` when a token exists. Route guards rely on this. */
    const isAuthenticated = computed(() => !!token.value)
    /** Getter: the user's role, defaulting to `'tenant'` when no user is loaded. */
    const userRole = computed(() => user.value?.role || 'tenant')

    /**
     * Register an account. Does not log in.
     *
     * @param {object} payload - Registration fields.
     * @returns {Promise<object>} Response `data` payload.
     */
    async function register(payload) {
        const response = await apiClient.post('/register', payload)
        const rawResponse = response.data
        const authData = rawResponse?.data || rawResponse || {}

        return authData
    }

    /**
     * Log in and persist token and user.
     *
     * @param {{email: string, password: string}} credentials
     * @returns {Promise<object>} Auth payload (`token`, `user`).
     */
    async function login(credentials) {
        const response = await apiClient.post('/login', credentials)
        const rawResponse = response.data
        const authData = rawResponse?.data || rawResponse || {}

        if (authData.token) setToken(authData.token)
        if (authData.user) setUser(authData.user)

        return authData
    }

    /**
     * Request a new token from POST `/refresh` and store it.
     *
     * @returns {Promise<string>} New token.
     * @throws {Error} If the server returns no token.
     */
    async function refreshToken() {
        const response = await apiClient.post('/refresh')
        const rawResponse = response.data
        const authData = rawResponse?.data || rawResponse || {}

        if (authData.token) {
            setToken(authData.token)
            return authData.token
        }

        throw new Error('Refresh failed: No valid token received from server.')
    }

    /**
     * Call POST `/logout` (failures ignored), clear local auth, and hard-redirect to `/login`.
     *
     * @returns {Promise<void>}
     */
    async function logout() {
        try {
            if (token.value) {
                await apiClient.post('/logout')
            }
        } catch (err) {
            console.warn('Logout failed on server or session already expired:', err?.response?.data?.message || err.message || err)
        } finally {
            clearAuth()
            window.location.replace('/login')
        }
    }

    /**
     * Store the token in state and localStorage (`auth_token`).
     *
     * @param {string} newToken
     * @returns {void}
     */
    function setToken(newToken) {
        token.value = newToken
        localStorage.setItem('auth_token', newToken)
    }

    /**
     * Store the user in state and localStorage (`user`).
     *
     * @param {object} newUser
     * @returns {void}
     */
    function setUser(newUser) {
        user.value = newUser
        localStorage.setItem('user', JSON.stringify(newUser))
    }

    /**
     * Remove user and token from state and localStorage.
     *
     * @returns {void}
     */
    function clearAuth() {
        user.value = null
        token.value = ''
        localStorage.removeItem('user')
        localStorage.removeItem('auth_token')
    }

    return {
        user,
        token,
        isAuthenticated,
        userRole,
        register,
        login,
        refreshToken,
        logout,
    }
})