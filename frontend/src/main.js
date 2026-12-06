import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import AOS from 'aos'
import vReveal from '@/directives/vReveal'
import '@/assets/styles/main.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.directive('reveal', vReveal)

app.mount('#app')

AOS.init({
    duration: 550,
    easing: 'ease-out-cubic',
    once: true,
    offset: 50,
    disable: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
})

// bfcache restore (back button after logout) skips guards; re-check the token and force /login.
window.addEventListener('pageshow', (event) => {
    if (event.persisted && !localStorage.getItem('auth_token')) {
        window.location.replace('/login');
    }
});