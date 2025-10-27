import { createApp } from "vue";
import { createPinia } from "pinia";
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";
import App from "./App.vue";

/* Styles */
import "./index.css";
import storePlugin from "./plugins/store";

const Pinia = createPinia();

Pinia.use(piniaPluginPersistedstate);

const renderApp = () => {
  const app = createApp(App);
  app.use(Pinia);
  app.use(storePlugin, { Pinia });

  app.mount("#app");
};

renderApp();
