import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'

const apiPreconnect = apiUrl => ({
    name: 'api-preconnect',
    transformIndexHtml() {
        if (!apiUrl) return []
        try {
            const origin = new URL(apiUrl).origin
            return [{ tag: 'link', attrs: { rel: 'preconnect', href: origin, crossorigin: '' }, injectTo: 'head-prepend' }]
        } catch {
            return []
        }
    },
})

const heroPreload = () => {
    let base = '/'
    return {
        name: 'hero-preload',
        configResolved(config) {
            base = config.base
        },
        transformIndexHtml: {
            order: 'post',
            handler(_html, ctx) {
                const file = ctx.bundle && Object.keys(ctx.bundle).find(key => /^assets\/hero-building-.*\.webp$/.test(key))
                if (!file) return []
                return [{ tag: 'link', attrs: { rel: 'preload', as: 'image', type: 'image/webp', href: base + file, fetchpriority: 'high' }, injectTo: 'head-prepend' }]
            },
        },
    }
}

export default defineConfig(({ command, mode }) => {
    const env = loadEnv(mode, process.cwd(), '')

    return {
        plugins: [
            vue(),
            command === 'serve' && vueDevTools(),
            tailwindcss(),
            command === 'build' && apiPreconnect(env.VITE_API_URL),
            command === 'build' && heroPreload(),
        ],
        resolve: {
            alias: {
                '@': fileURLToPath(new URL('./src', import.meta.url)),
            },
        },
        build: {
            target: 'es2022',
            cssTarget: 'chrome110',
            sourcemap: false,
            minify: 'esbuild',
            cssCodeSplit: true,
            rollupOptions: {
                output: {
                    manualChunks(id) {
                        if (!id.includes('node_modules')) return undefined
                        if (/node_modules[\\/](vue|@vue|vue-router|pinia)[\\/]/.test(id)) return 'vendor-vue'
                        if (id.includes('lucide-vue-next')) return 'vendor-icons'
                        if (/node_modules[\\/](axios|dayjs|lodash|@vueuse)[\\/]/.test(id)) return 'vendor-utils'
                        return undefined
                    },
                },
            },
        },
        server: {
            allowedHosts: true
        },
        preview: {
            host: true,
            port: 4173,
            allowedHosts: true,
            headers: {
                'X-Content-Type-Options': 'nosniff',
                'X-Frame-Options': 'SAMEORIGIN',
                'Referrer-Policy': 'strict-origin-when-cross-origin',
                'Cross-Origin-Opener-Policy': 'same-origin',
            },
        }
    }
})
