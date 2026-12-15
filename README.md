# Krushi Kavach (कृषी कवच)

A free, lightweight farmer app in **Marathi and Hindi** that works on any phone and can be installed on the home screen like a normal app (PWA).

## Features

1. **Live village weather and alerts**
   - Search any village or town, or use your current location
   - Current temperature, rain probability, wind speed and a 3-day forecast
   - Alerts for strong wind, heavy rain, thunderstorms, heat and cold, with simple farming advice
   - Powered by the free [Open-Meteo](https://open-meteo.com) API (no API key needed)

2. **Crop disease and pest advisor**
   - Crops: Cotton, Banana, Wheat, Soybean
   - Pick the symptoms (yellow leaves, spots, insects, wilting and more)
   - Get likely diseases or pests, low-cost home remedies and Agriculture Department advice
   - Links to nearby Krishi Seva Kendra (Google Maps) and the Kisan Call Centre (1800-180-1551)
   - Works offline. Optional AI advice using your own free Gemini API key (stored only on your device)

3. **Mandi price and crop insurance calculator**
   - Enter land area (acres), expected yield, price and cost
   - See the estimated farmer premium, total cover and expected profit
   - Quick links to Agmarknet and the PMFBY portal

## Languages

Marathi and Hindi (switch from the top of the app).

## Run locally

Open `index.html` in any browser. For location (GPS) and installing as an app, host it on HTTPS, for example with GitHub Pages.

## Deploy on GitHub Pages

1. Upload all files to the root of this repository.
2. Go to **Settings, then Pages**.
3. Under **Source** choose **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. Your app will be live at `https://YOUR-USERNAME.github.io/krushi-kavach/`.

## Project files

| File | Purpose |
|------|---------|
| `index.html` | The whole app (UI, data, logic) |
| `manifest.json` | Makes the app installable |
| `sw.js` | Offline support (service worker) |
| `icon-192.png`, `icon-512.png` | App icons |

## Editing the data

- Crop diseases and remedies: edit the `DIS` list in `index.html`
- Insurance and price defaults: edit the `BM` object in `index.html`

## Disclaimer

- Insurance premium, mandi price, yield and cost values are **estimates**. Please check your district's notified sum insured, premium rates and scheme rules on [pmfby.gov.in](https://pmfby.gov.in) or with the Agriculture Department.
- Disease and pest suggestions are general guidance, not a professional diagnosis. Chemical doses are intentionally not given. Always confirm with your local Krishi Seva Kendra or Krishi Vigyan Kendra (KVK) before using any pesticide.
- Weather data comes from Open-Meteo and may not be accurate for every village.

## License

MIT License. Free to use and modify.
