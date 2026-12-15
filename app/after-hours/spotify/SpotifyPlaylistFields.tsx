"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Card, Flex, Stack, Text } from "@sanity/ui";
import { PatchEvent, set, unset, useFormValue, type ObjectInputProps } from "sanity";
import { spotifyArtwork, spotifyUrl } from "./links";

export default function SpotifyPlaylistFields({ onChange, value, readOnly, id }: ObjectInputProps) {
  const linkValue = useFormValue(["link"]);
  const link = typeof linkValue === "string" ? spotifyUrl(linkValue, "playlist") : undefined;
  const current = useRef(link);
  const abort = useRef<AbortController | undefined>(undefined);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    current.current = link;
    abort.current?.abort();
    setBusy(false);
    setMessage("");
    return () => abort.current?.abort();
  }, [link]);

  async function load() {
    if (!link || readOnly || busy) return;
    const controller = new AbortController();
    abort.current = controller;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/after-hours/spotify?url=${encodeURIComponent(link)}`, { signal: controller.signal });
      const data = await response.json();
      if (controller.signal.aborted || current.current !== link) return;
      if (!response.ok || data.sourceUrl !== link || typeof data.title !== "string") {
        setMessage(data.error || "Could not load this playlist.");
        return;
      }
      onChange(PatchEvent.from(set({ _type: "spotifyMatch", title: data.title, sourceUrl: link, ...(data.artworkUrl && { artworkUrl: data.artworkUrl }) })));
      setMessage("Preview set. Publish this pick to show it on the website.");
    } catch {
      if (!controller.signal.aborted) setMessage("Could not load the preview. Try again or add the artwork manually.");
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  const artwork = typeof value?.artworkUrl === "string" ? spotifyArtwork(value.artworkUrl) : undefined;
  return (
    <Card id={id} padding={3} border radius={2}>
      <Stack space={3}>
        <Text size={1} muted>Paste a public Spotify playlist under External link, then fetch its real cover and name. A manually uploaded cover takes priority.</Text>
        {value?.sourceUrl === link && link && typeof value?.title === "string" && (
          <Flex gap={3} align="center">
            {artwork && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={artwork} width={50} height={50} alt="" referrerPolicy="no-referrer" />
            )}
            <Text size={1} weight="semibold">{value.title}</Text>
          </Flex>
        )}
        <Flex wrap="wrap" gap={2}>
          <Button type="button" mode="ghost" text={busy ? "Loading…" : "Get Spotify preview"} disabled={!link || busy || readOnly} onClick={load} />
          {!!value && <Button type="button" mode="bleed" text="Remove preview" disabled={busy || readOnly} onClick={() => onChange(PatchEvent.from(unset()))} />}
        </Flex>
        {message && <div role="status"><Text size={1}>{message}</Text></div>}
      </Stack>
    </Card>
  );
}
