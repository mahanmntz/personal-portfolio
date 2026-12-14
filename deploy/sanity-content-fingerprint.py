#!/usr/bin/env python3
"""Stable fingerprint of the deployment's public, published Sanity snapshot."""
import hashlib
import json
import os
import urllib.parse
import urllib.request

project = os.environ["NEXT_PUBLIC_SANITY_PROJECT_ID"]
dataset = os.environ["NEXT_PUBLIC_SANITY_DATASET"]
# Include referenced resources too, e.g. a changed image or category.
query = '*[!(_id in path("drafts.**")) && !(_id in path("versions.**"))] | order(_id asc){_id,_rev}'
params = urllib.parse.urlencode({"query": query, "perspective": "published"})
url = f"https://{project}.api.sanity.io/v2025-02-19/data/query/{dataset}?{params}"
with urllib.request.urlopen(url, timeout=15) as response:
    data = json.load(response)
docs = data.get("result")
if not isinstance(docs, list) or any(
    not isinstance(d, dict) or not isinstance(d.get("_id"), str)
    or not isinstance(d.get("_rev"), str) or not d["_rev"]
    for d in docs
):
    raise SystemExit("Unexpected published Sanity revision response")
print(hashlib.sha256(json.dumps(docs, sort_keys=True, separators=(",", ":")).encode()).hexdigest())
