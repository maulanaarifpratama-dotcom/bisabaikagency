import { DISTRICTS, HQ } from "./src/data.js";
import { renderDistrict } from "./src/ui.js";

/** Prerender isi "versi cepat" ke HTML saat build supaya crawler dapat teks tanpa JS. */
function prerender() {
  return {
    name: "prerender-quick",
    transformIndexHtml(html) {
      const body = DISTRICTS.map((d) => `<section id="q-${d.id}">${renderDistrict(d, "h2").replace('id="panel-title"', "")}</section>`).join("") +
        `<section><p class="d-tag">${HQ.tag}</p><h2 class="d-title">${HQ.name}</h2><p class="d-blurb">${HQ.blurb}</p></section>`;
      return html.replace('<div id="quick-body"></div>', `<div id="quick-body">${body}</div>`);
    },
  };
}

export default {
  plugins: [prerender()],
  build: { target: "esnext", chunkSizeWarningLimit: 900 },
};
