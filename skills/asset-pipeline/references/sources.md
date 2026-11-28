# Approved Media Sources and Licensing Rules

## 📸 Legitimate Image Sources

1. **User-Supplied Photographs:**
   * Always give user photos the highest priority.
   * If the user provides no media, ask for photos in `grill-me`. Never insert synthetic placeholders or random stock animals.

2. **Free Stock Libraries (Unsplash, Pexels):**
   * Use only sharp photographs of real physical objects or scenes.
   * Record the source link and author name for every file in `assets/manifest.json`.
   * Match Unsplash or Pexels license attribution to the rights holder's requirements.

3. **SVG Illustrations and Vector Icons:**
   * Prefer vector graphics over raster images whenever possible.
   * Add `aria-hidden="true"` to all purely decorative SVG elements.
   * Select UI icons exclusively from the design system catalog (`icons.csv`).

4. **No Placeholders in Production:**
   * Never ship `via.placeholder.com`, `picsum.photos`, or empty gray boxes.
   * If an image is missing, render a semantic HTML component with clear text.
