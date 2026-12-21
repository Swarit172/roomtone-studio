<div align="center">

# Roomtone Studio

**A scroll-driven 3D tour and booking site for a two-person podcast studio.**

[**Explore the live studio ↗**](https://roomtone-studio-two.vercel.app/) &nbsp; · &nbsp; [**Download the 12-second walkthrough (MP4)**](https://github.com/Swarit172/roomtone-studio/raw/refs/heads/main/docs/media/walkthrough.mp4) &nbsp; · &nbsp; [Run locally](#run-locally)

[![Animated tour from the black desk, past the studio camera, to the teal lounge chairs](docs/media/studio-tour.gif)](https://roomtone-studio-two.vercel.app/)

</div>

## Inside the studio

Choose **Explore the studio first** in the opening popup. Scroll to move the camera from **The Desk** to **The Lounge**, or use the thumbnails to jump between sets. The photo gallery shows how each setup looks in the studio.

- **See a recording.** Short AB Talks on AI clips play muted as they enter the viewport. A second carousel features four full YouTube episodes. Both players have sound controls and pause when they leave the screen.
- **Request a session.** Choose a setup, camera package, date and start time in India Standard Time. The site shows the session total and returns a reference number after saving the request.
- **Explore with reduced motion.** Visitors who prefer reduced motion see studio photographs in place of the animated Three.js tour.

Both sets seat two and include two microphones and studio lighting.

| Camera package | Price per session |
| --- | ---: |
| 2 cameras | ₹999 |
| 3 cameras | ₹1,499 |

> [!NOTE]
> The live demo uses sample contact details and testimonials. Booking requests require manual confirmation. The site does not take payments, block calendar slots or send email.

## Run locally

Use Node.js 22.15 or later with npm. The repository includes the Three.js runtime, studio photographs and short video clips.

```sh
git clone https://github.com/Swarit172/roomtone-studio.git
cd roomtone-studio
npm ci
npm start
```

Open [localhost:4173](http://127.0.0.1:4173/). The local server creates a SQLite database on first launch. Run `node requests.js` to review local bookings and enquiries. Set `DB_PATH` to use a different database file.

## Application structure

| File | Responsibility |
| --- | --- |
| [tour.js](tour.js) | Builds both sets in Three.js and maps scroll position to camera movement. |
| [app.js](app.js) | Controls setup selection, playback, pricing and form submissions. |
| [rates.js](rates.js) | Defines the packages, session prices and public contact details. |
| [validation.js](validation.js) | Validates both forms and calculates the booking price on the server. |
| [server.js](server.js) | Serves the local site, streams video and stores requests in SQLite. |
| [api/&#91;kind&#93;.js](api/%5Bkind%5D.js) | Handles production bookings and enquiries using private Vercel Blob storage. |

## Deploy on Vercel

1. Import the repository into Vercel and connect a **private** Blob store to the production environment.
2. Configure the location, phone number and email in [rates.js](rates.js). Set `studioContact.demo` to `false` when the details are ready. Replace the sample testimonials in [index.html](index.html) with approved quotes.
3. Deploy using the settings in [vercel.json](vercel.json). The build runs `npm run build` and serves the files in `dist/`. From a linked checkout, use `vercel deploy --prod`.

Production submissions are stored as individual JSON files under `requests/` and `inquiries/`, grouped by UTC submission date. Review them in the project's private Blob store. Keep credentials, local databases and guest information out of version control.
