# IP Lookup and Comparison

A web app for reviewing IP geolocation, network details, and abuse reports in one place. I built it to make it easier to compare IP addresses during fraud investigations.

## What it does

- Look up a single IP to see its approximate location and available network and reputation data.
- Compare 2 to 10 IPs side by side. The app uses the first IP as the anchor and calculates straight-line distances when coordinates are available.
- Plot estimated locations on a Leaflet map and see which pair is closest or farthest apart.
- Surface AbuseIPDB reports, reported Tor exits, and possible VPN or hosting indicators.

IP geolocation is approximate. VPN and hosting flags are heuristic, and a zero abuse score means the provider returned no confidence of abuse. Use these signals alongside other evidence.

## Run locally

1. Install Node.js and npm.
2. Optionally create a `.env` file in the project root with your own provider credentials:

   | Variable | Used for |
   | --- | --- |
   | `ABUSEIPDB_KEY` | Enables reputation lookups through AbuseIPDB |
   | `IPINFO_TOKEN` | Enables the IPinfo Lite fallback if the other geolocation providers fail |

3. Run `npx netlify-cli dev` from the project root.
4. Open the URL printed by Netlify CLI. Use public resolver addresses such as `1.1.1.1` and `8.8.8.8` to try comparison mode.

## How it works

The frontend is plain HTML, CSS, and JavaScript, with Leaflet and OpenStreetMap for maps. Two Netlify Functions handle geolocation and reputation lookups and keep provider credentials server-side. The geolocation function tries FreeIPAPI, then IPWhois, then IPinfo Lite. The app sends submitted IP addresses to the applicable providers.

To deploy, connect this repository to Netlify and configure the provider credentials in the site's environment variables. The publish directory, functions directory, and API routes are defined in `netlify.toml`.
