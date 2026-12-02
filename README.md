# CREW

Find your concert crew in Madrid. Pick a gig, bring your music taste, and match with fans who are going to the same show.

**Live site:** https://alfutaisifaris1-glitch.github.io/crew/

## How it works

1. **Pick a gig** from real concerts coming to Madrid.
2. **Bring your taste**: connect your own Spotify, or pick a few artists.
3. **Meet your match**: fans going to the same show, ranked by how well your taste matches.
4. **Plan the night**: chat, agree a meeting point, get a reminder, and rate the night afterwards.

## Spotify

Each visitor signs in with their own Spotify account (Authorization Code flow with PKCE). The browser reads the visitor's top artists once (`user-top-read`, `user-read-recently-played`) and nothing is sent to a CREW server. The access token is kept in memory only and discarded.

While the Spotify app is in Development Mode, Spotify only lets invited testers connect. Everyone else picks their artists by hand.

## Privacy

During early access, profiles and answers stay in the visitor's browser (localStorage). Visitors can remove CREW's access at any time under Apps in their Spotify account.
