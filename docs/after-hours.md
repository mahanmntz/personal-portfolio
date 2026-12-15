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
comes first; unranked picks appear newest first. The website loads no media
embeds: links open on demand.

## Replace or hide the samples

The three AI-generated sample frames and sample picks are clearly labelled on
the website and are not uploaded to the public Sanity dataset. Publishing the
first real photo replaces the three sample frames. Publishing the first real
pick in a given shelf replaces its sample picks. To hide samples without adding
anything, use **After Hours Settings** in Studio, turn on **Hide sample photos**
and/or **Hide sample picks**, then **Publish**. Use those switches too if samples
should stay hidden after all real items are unpublished.
