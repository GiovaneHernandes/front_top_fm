const arquivos = import.meta.glob("./assets/fonts/taxi/*.woff2", {
  eager: true,
  import: "default",
  query: "?url",
});

const variantes = [
  ["akzidenz-light", "TFM Akzidenz", "400", "normal"],
  ["akzidenz-medium", "TFM Akzidenz", "500", "normal"],
  ["ag-book-condensed-regular", "TFM AG Book", "400", "normal"],
  ["ag-book-condensed-medium", "TFM AG Book", "500", "normal"],
  ["lust-text-light", "TFM Lust Text", "300", "normal"],
  ["lust-text-light-italic", "TFM Lust Text", "300", "italic"],
];

if (typeof document !== "undefined" && typeof FontFace !== "undefined") {
  for (const [nome, familia, weight, style] of variantes) {
    const url = arquivos[`./assets/fonts/taxi/${nome}.woff2`];

    if (url) {
      const fonte = new FontFace(familia, `url("${url}")`, {
        weight,
        style,
        display: "swap",
      });

      document.fonts.add(fonte);
    }
  }
}