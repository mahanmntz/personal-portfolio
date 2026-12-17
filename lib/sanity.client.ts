import "server-only";
import { createClient, type ClientConfig, type QueryParams } from "next-sanity";
import { projectId, dataset, apiVersion } from "@/lib/env.api";

const config: ClientConfig = {
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  ignoreBrowserTokenWarning: true,
  perspective: "published",
};

const client = createClient(config);

export async function sanityFetch<QueryResponse>({
  query,
  qParams = {},
  timeoutMs = 8000,
}: {
  query: string;
  qParams?: QueryParams;
  tags: string[];
  timeoutMs?: number;
}): Promise<QueryResponse> {
  return client.fetch<QueryResponse>(query, qParams, {
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
  });
}
