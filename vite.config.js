import { defineConfig } from "vite";
import { resolve } from "node:path";

const page = (name) => resolve(__dirname, name);

export default defineConfig({
  base: "/",
  appType: "mpa",
  build: {
    outDir: "dist",
    assetsDir: "assets",
    cssCodeSplit: false,
    rollupOptions: {
      input: {
        index: page("index.html"),
        kurumsal: page("kurumsal.html"),
        uzmanliklar: page("uzmanliklar.html"),
        // projeler: page('projeler.html'),  // proje arşivi yayına alındığında açın
        sektorler: page("sektorler.html"),
        iletisim: page("iletisim.html"),
        gizlilik: page("gizlilik-politikasi.html"),
        kvkk: page("kvkk-aydinlatma-metni.html"),
        cerez: page("cerez-politikasi.html"),
        acikRiza: page("acik-riza-metni.html"),
        notfound: page("404.html"),
      },
    },
  },
  server: { port: 5180, open: false },
});
