import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'

const link = document.createElement('link')
link.rel = 'stylesheet'
link.href = 'https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@400;600;700;800&display=swap'
document.head.appendChild(link)

const app = createApp(App)
app.use(createPinia())
app.mount('#app')
