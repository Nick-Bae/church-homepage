# church-homepage

## Contact map

The homepage is static. When the contact section approaches the viewport, it
fetches browser configuration from the same-origin Netlify Function at
`/api/church-map-config`, then loads the Maps JavaScript API once. A static
server without that function shows the address and the Google Maps directions
link.

### Google Cloud and Netlify setup

1. In a Google Cloud project with billing enabled, enable **Maps JavaScript API**.
2. Create a dedicated **browser** API key. Set its application restriction to
   **Websites** and allow the production origin (`https://lightandlovechurch.org/*`).
   Add the www origin if it serves the page directly. Use a separate restricted
   test key for local or preview origins. Restrict the key to **Maps JavaScript
   API**. The browser can see this key, so never use an unrestricted key,
   server-side key, or service account credential here.
3. In Google Maps Platform, create a **JavaScript Map ID** and associate it with
   a published **light** cloud map style. Set land to cream (`#f7f4ef`) if
   desired and keep road labels legible in charcoal. In **Points of interest**,
   hide labels and icons for **Business**, **Shopping**, and **Food and drink**.
   Keep road names and useful features such as transit and emergency services
   visible. Preview at zoom 17 and publish the style to the Map ID.
4. In the Netlify project's environment variables, set
   `GOOGLE_MAPS_BROWSER_API_KEY` and `GOOGLE_MAPS_MAP_ID` for the appropriate
   deploy context. Include the **Functions** scope if scopes are available.
   Redeploy after adding or changing either value. Use Netlify Dev with a test
   key and Map ID for local testing.

The map pin uses the ArcGIS point address for 824 Waukegan Rd
(`42.16836745, -87.84687628`), checked against the
[Lake County building footprints](https://catalog.data.gov/dataset/building-footprints-05c52).
When the church relocates, update the pin and names in `assets/church-map.js`
and the address and static directions link in `index.html`. The script derives
the interactive page's directions URL from the displayed address.
