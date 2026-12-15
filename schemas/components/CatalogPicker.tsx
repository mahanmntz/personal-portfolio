"use client";

import { Box, Button, Card, Flex, Spinner, Stack, Text } from "@sanity/ui";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { PatchEvent, set, unset, useFormValue, type ObjectInputProps } from "sanity";
import { catalogProviders, isCatalogKind, pickCatalogMatch, type CatalogMatch } from "@/lib/after-hours/catalog";
import styles from "./catalogPicker.module.css";

export default function CatalogPicker({ value, onChange, readOnly, id }: ObjectInputProps) {
  const title = useFormValue(["title"]);
  const kind = useFormValue(["kind"]);
  const [results, setResults] = useState<CatalogMatch[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => controller.current?.abort();
  }, []);

  const query = typeof title === "string" ? title.trim() : "";
  const selection = pickCatalogMatch(value as CatalogMatch | undefined, kind);
  const [searched, setSearched] = useState<{ q: string; kind: unknown } | null>(null);
  const current = searched?.q === query && searched.kind === kind;

  if (!isCatalogKind(kind)) return null;

  async function search(event: FormEvent<HTMLButtonElement>) {
    event.preventDefault();
    if (!isCatalogKind(kind) || query.length < 2 || query.length > 100 || readOnly) return;
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    setSearched({ q: query, kind });
    setLoading(true);
    setFailed(false);
    setResults(null);
    try {
      const queryString = new URLSearchParams({ q: query, kind }).toString();
      const response = await fetch("/api/after-hours/catalog?" + queryString, {
        method: "POST",
        signal: request.signal,
      });
      if (!response.ok) throw new Error("Lookup failed");
      const data = await response.json();
      const matches = Array.isArray(data.results) ? data.results : [];
      if (!request.signal.aborted) {
        setResults(matches.flatMap((match: CatalogMatch) => pickCatalogMatch(match, kind) ?? []));
      }
    } catch {
      if (!request.signal.aborted) setFailed(true);
    } finally {
      if (!request.signal.aborted) setLoading(false);
    }
  }

  return (
    <Stack id={id} space={3}>
      <Button
        type="button"
        text={"Find " + (kind === "film" ? "a poster" : "a cover")}
        mode="ghost"
        disabled={readOnly || (loading && current) || query.length < 2 || query.length > 100}
        onClick={search}
      />
      {!selection && query.length < 2 && <Text size={1} muted>Enter a title above to search.</Text>}
      {selection && (
        <Card padding={3} tone="positive" radius={2} border>
          <Flex align="center" gap={3}>
            <Artwork match={selection} />
            <Box flex={1}>
              <Stack space={2}>
                <Text size={1} weight="semibold">{selection.title}</Text>
                <Text size={1} muted>{[selection.metadata, catalogProviders[selection.provider]].filter(Boolean).join(" · ")}</Text>
              </Stack>
            </Box>
            <Button type="button" text="Clear" mode="bleed" disabled={readOnly}
              onClick={() => onChange(PatchEvent.from(unset()))} />
          </Flex>
        </Card>
      )}
      {value && !selection && (
        <Card padding={3} tone="caution" radius={2} border>
          <Flex align="center" gap={3}>
            <Box flex={1}><Text size={1}>The saved match does not belong to this type.</Text></Box>
            <Button type="button" text="Clear" mode="bleed" disabled={readOnly}
              onClick={() => onChange(PatchEvent.from(unset()))} />
          </Flex>
        </Card>
      )}
      <Stack space={2} role="status" aria-live="polite">
        {current && loading && <Flex gap={2} align="center"><Spinner /><Text size={1}>Searching…</Text></Flex>}
        {current && failed && <Text size={1}>Couldn’t reach the catalog. Retry or upload a cover below.</Text>}
        {current && results?.length === 0 && <Text size={1}>No results. Try another spelling or upload a cover below.</Text>}
        {current && !!results?.length && <Text size={1}>{results.length} matches. Check the title and year before selecting.</Text>}
      </Stack>
      {current && results?.map((match) => (
        <Card key={match.provider + ":" + match.id} padding={3} border radius={2}>
          <Flex align="center" gap={3}>
            <Artwork match={match} />
            <Box flex={1}>
              <Stack space={2}>
                <Text size={1} weight="semibold">{match.title}</Text>
                <Text size={1} muted>{[match.metadata, catalogProviders[match.provider]].filter(Boolean).join(" · ")}</Text>
              </Stack>
            </Box>
            <Button type="button" text="Use" aria-label={"Use " + match.title} mode="ghost"
              disabled={readOnly || (selection?.id === match.id && selection?.provider === match.provider)}
              onClick={() => {
                onChange(PatchEvent.from(set({ _type: "catalogMatch", ...Object.fromEntries(
                  Object.entries(match).filter(([, field]) => field !== undefined)
                ) })));
                setResults(null);
              }} />
          </Flex>
        </Card>
      ))}
    </Stack>
  );
}

function Artwork({ match }: { match: CatalogMatch }) {
  const [failed, setFailed] = useState(false);
  if (!match.artworkUrl || failed) return <Box aria-hidden="true" className={styles.placeholder} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={match.artworkUrl} alt="" width={40} height={60} className={styles.poster} loading="lazy"
    decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} />;
}
