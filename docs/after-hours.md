# After Hours

The personal index lives at `/after-hours`. It includes Gallery, On Repeat
(playlists), Watchlist (films and series) and Bookshelf (books).

## Publish or remove a photo

1. Open `/studio` and sign in with the portfolio's Sanity editor account.
2. Create a **Gallery Photo**, upload a publicly shareable photo, add a title
   and image description, and optionally add a caption and date taken.
3. Click **Publish** and reload After Hours. No code push or redeploy is needed.
   Edit and republish the same document to change it; unpublish to remove it.
   Don't upload private images or sensitive metadata to the public dataset.

Photos sort newest-first by date taken, falling back to document creation time.
Click a photo to see the uncropped image; the viewer supports arrows, Escape,
and horizontal touch swipes.

## Manage playlists, films, series and books

Create an **After Hours Pick**, select its type, and add a title and optional
cover, credit, note and HTTPS link. Publish to add it. A smaller display order
comes first; unranked picks appear newest first. The website loads no media embeds initially. The listening desk loads a Spotify playlist player only when a visitor clicks Listen; the external Spotify link also works independently.

For films, series and books: type the title, press **Find a poster / Find a
cover**, then select the exact match by year, author or platform. The result
stores the catalog's source and image links with the draft. Nothing is visible
publicly until **Publish**. Use **Clear** to remove the catalog match, or
upload a **Cover image** to override the image. A manual credit or external
link also overrides the corresponding catalog value. Search failure never blocks
manual edits.

The no-key sources are Apple Search for films, TVmaze for series and Open
Library for books. To prefer TMDB for films and series, set
`TMDB_READ_ACCESS_TOKEN` in the site runtime only (never `NEXT_PUBLIC_*`);
if it is missing or cannot return artwork, the no-key sources are used.
The catalog is only contacted on editor request, not when visitors open After
Hours. The site links back to providers and does not download their covers into
the Sanity asset store.

## Replace or hide the samples

The three AI-generated sample frames and sample picks are clearly labelled on
the website and are not uploaded to the public Sanity dataset. Publishing the
first real photo replaces the three sample frames. Publishing the first real
pick in a given shelf replaces its sample picks. To hide samples without adding
anything, use **After Hours Settings** in Studio, turn on **Hide sample photos**
and/or **Hide sample picks**, then **Publish**. Use those switches too if samples
should stay hidden after all real items are unpublished.

## Spotify profile and public playlists

In **After Hours Settings**, paste your **Share → Copy link to profile** URL into
**Public Spotify profile** and publish to show a profile button. Spotify URLs
are canonicalized; tracking query strings aren't kept in public links.

Create an **After Hours Pick → Playlist** with the public playlist link. Click
**Get Spotify preview** to save Spotify's real title and thumbnail, then
publish the pick. The Studio requires a title so the entry remains editable
even if Spotify's preview is unavailable. A manual cover takes precedence.
In **After Hours Settings → Pinned Spotify playlists**, select the public records to pin and publish. For custom picks, enable **Pin playlist** on the pick and set its display order. Matching public records are overridden by your published pick; other records remain available unless **Hide sample picks** is enabled.

The site makes no Spotify API request on page view. A visitor may explicitly open or close the embedded playlist player.
This is a curated list: a profile URL alone does not import every playlist.
Private playlists and account authorization are not required or collected.

Film search tries Wikipedia and the Apple movie catalog when TMDB has no
usable match. Wikipedia thumbnails link back to the article. Check the source’s
image rights before publishing, especially for non-free posters.

## Use the watch log with a large collection

Films and series are grouped into separate compact poster walls. The starter watchlist shows ten ranked examples in each group; these are not a record of Mahan's actual viewing or ratings. The public Watchlist loads
32 thumbnails per page and filters by **All**, **Watching**, **Watched** or
**To watch**. Filters and pagination have shareable URLs.

For each film or series in Studio, optionally set **Watch status** and
**Date watched or last watched**, then publish. The logged date determines the
newest-first order; if unset, the date the pick was first added is used.
**Display order** overrides this order, with smaller values pinned first.
Older entries without a status still appear in **All**.

## Browse the archive

The desktop launcher becomes a compact dock on mobile. The Gallery supports Tidy, Scatter and Filmstrip; Bookshelf shows one complete cover wall (16 example books until real books are published), all without changing the actual published order. The listening desk has responsive five-button controls, pinned records first, art loading placeholders and a graceful unavailable-art fallback. It selects public records and offers previous, next, shuffle and an opt-in Spotify player. The film grid retains status filters and pagination. No forced unlock or additional login is required.
