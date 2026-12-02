# CREW

Find your concert crew. CREW matches people who are new in town with others who love the same artists and are going to the same gig, then helps them plan the night.

Live: https://alfutaisifaris1-glitch.github.io/crew/

## What is in this version

- **Concerts across Europe.** About 4,600 concerts in 29 countries through December 2027, loaded from `concerts.json`: city agendas, venue announcements and the big 2027 tours.
- **Your own music.** Each visitor connects their own Spotify account (Authorization Code with PKCE, in the browser) or picks a few artists by hand.
- **Your tour map.** After your music is read, the app checks every concert and shows which of your artists are on tour and where.
- **Crew, chat, plan, pass.** See who is going, say hi, agree a meeting point, get a pass for the night, add it to your phone's calendar (with an alert the day before), review the night after.
- **Messages.** A welcome from CREW on sign-up, and an invite with a voice note that you accept or decline.
- **App feel.** Built for phones first: tab bar, pushed screens, bottom sheets, installable from the browser.

## Early access, stated plainly

- There is no server. Your profile, messages and test results stay in your browser's storage on your device.
- The people shown are example profiles, labelled as such in the app. Real matching opens with sign-ups.
- Spotify access is limited to invited testers while the Spotify app is in development mode. Everyone else picks artists by hand.
- Photos are generated artwork, not photos of real artists or venues. Example profiles use backlit silhouettes, never a face. The two voice notes are generated voices.

## Files

| File | What it is |
| --- | --- |
| `index.html`, `styles.css`, `app.js` | The app. No framework and no build step needed to run it. |
| `src/app.src.js`, `tools/build.py` | Source of `app.js` and the script that injects the map mask and voice-note waveforms, and writes the icons, manifest and service worker. |
| `tools/voice.py`, `tools/avatars.py` | Prepare a voice note (trim pauses, level, waveform) and the profile pictures. |
| `concerts.json` | Concert data: `{sources, cities, events}`. |
| `europe_mask.json` | Land mask for the dot map of Europe (from Natural Earth, public domain). |
| `img/`, `audio/` | Artwork, profile pictures, icons and the voice notes. |
| `sw.js`, `manifest.webmanifest` | Offline fallback and install metadata. |

To rebuild `app.js` after editing the source: `python3 tools/build.py` (needs Pillow).

## Where the concerts come from

Open data and public announcements, credited in the app under "Where the concerts come from" and in `concerts.json` → `sources`:

MusicBrainz (CC0) · Wikipedia concert-tour articles (CC BY-SA 4.0), each concert linked to its article · public announcements by Madrid venues and promoters · Ayuntamiento de Madrid (CC BY 4.0) · Ajuntament de Barcelona (CC BY 4.0) · Generalitat de Catalunya · Kulturklik, Gobierno Vasco (CC BY 4.0) · Ayuntamiento de Zaragoza · Generalitat Valenciana (CC BY) · OpenAgenda via Opendatasoft (Licence Ouverte v1.0) · Ville de Paris (ODbL 1.0) · Stockholm Business Region (CC BY 4.0) · Stadt Linz (CC BY 4.0) · Fáilte Ireland (CC BY 4.0) · City of Helsinki (CC BY 4.0) · Comune di Bologna (CC BY 4.0) · Câmara Municipal de Lisboa (CC BY) · TIC BRNO (CC BY 4.0) · sitraka.lu (CC BY 4.0) · Regione Puglia (CC BY 4.0)

Dates can change. Check the venue before you buy a ticket.

Where a tour table and an older database entry disagree about a date, the tour table wins: shows that moved are listed once, at their new date.

## Team view

`#team` shows the test funnel for the testers on this device (visits, sign-ups, Spotify taps, chats, invites, plans, calendar saves, reviews) and lets you copy the results.
