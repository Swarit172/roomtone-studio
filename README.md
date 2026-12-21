# Roomtone

Run `npm start` on Node 22.15 or later and open http://127.0.0.1:4173. Three.js and the photos are included locally.

Edit rates.js to set per-session INR rates, then restart the server. Times use IST. Run `node requests.js` in this folder to review requests and contact guests manually. Each request records the quoted total. The site does not send mail, process payments, reserve calendar slots or prevent overlapping requests.

The preview binds to localhost. Keep requests.sqlite private. For hosting, use a Node server with persistent storage, set DB_PATH outside the public files, and serve through HTTPS with the original Host header. Confirm the name, prices and equipment before publishing.

Set the public location, email and phone in studioContact in rates.js and change demo to false to enable links. Until a location is set, the popup links to the directions enquiry form. Enquiries appear in the same local list as bookings. Replace the three labelled sample quotes with approved guest feedback before launch. Muted previews in clips/ are excerpts of the Ankita episode. All four full episodes open on YouTube.

## Vercel production

The [live site](https://roomtone-studio-two.vercel.app) serves the static files assembled by `npm run build`. The production handler in `api/[kind].js` writes one JSON file per submission to the private `roomtone-requests` Vercel Blob store. In the Vercel project, open Storage and select that store. Bookings are under `requests/` and messages under `inquiries/`, grouped by UTC submission date. Local SQLite data stays separate. Check these folders manually for requests. The app does not send notifications.

To redeploy from this linked project, run `vercel deploy --prod`. Keep the storage connection private and the production credentials out of the repository.
