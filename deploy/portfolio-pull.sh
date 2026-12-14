#!/usr/bin/env bash
set -euo pipefail
umask 022
base=${PORTFOLIO_BASE:-/srv/portfolio}
repo=${PORTFOLIO_REPOSITORY:-https://github.com/mahanmntz/personal-portfolio.git}
host=mahanmontazeri.ir
ref=refs/heads/vps-build
cache="$base/artifact.git"
exec 9>"$base/deploy.lock"
flock -n 9 || exit 0
if [[ ! -d "$cache" ]]; then git init -q --bare "$cache"; fi
git --git-dir="$cache" fetch -q --depth=1 --no-tags "$repo" "$ref"
revision=$(git --git-dir="$cache" show FETCH_HEAD:revision)
[[ "$revision" =~ ^[0-9a-f]{40}$ ]]
old=$(readlink "$base/current")
if [[ "$old" == "$base/releases/$revision" ]]; then exit 0; fi
stage=$(mktemp -d "$base/.incoming.XXXXXX")
trap 'rm -rf -- "$stage"; rm -f -- "$base/current.next"' EXIT
git --git-dir="$cache" show FETCH_HEAD:site.tar.gz > "$stage/site.tar.gz"
git --git-dir="$cache" show FETCH_HEAD:sha256 > "$stage/sha256"
[[ $(cat "$stage/sha256") =~ ^[0-9a-f]{64}$ ]]
(cd "$stage" && printf '%s  site.tar.gz\n' "$(cat sha256)" | sha256sum --check --status)
mkdir -m 0755 "$stage/site"
python3 - "$stage" "$revision" <<'PY'
import json, sys, tarfile
from pathlib import Path, PurePosixPath
stage, revision = Path(sys.argv[1]), sys.argv[2]
with tarfile.open(stage / "site.tar.gz", "r:gz") as bundle:
    entries = bundle.getmembers()
    if len(entries) > 15000 or sum(i.size for i in entries) > 150_000_000:
        raise SystemExit("Unexpected artifact size")
    for item in entries:
        name = PurePosixPath(item.name)
        if name.is_absolute() or ".." in name.parts or not (item.isfile() or item.isdir()):
            raise SystemExit(f"Unsafe archive entry: {item.name}")
    bundle.extractall(stage / "site", members=entries, filter="data")
site = stage / "site"
for name in ("index.html", "projects.html", "studio.html"):
    if not (site / name).is_file() or not (site / name).stat().st_size:
        raise SystemExit(f"Missing {name}")
if json.loads((site / "__portfolio_revision.json").read_text()) != {"sha":revision}:
    raise SystemExit("Revision mismatch")
PY
release="$base/releases/$revision"
if [[ -e "$release" ]]; then
  diff -qr "$stage/site" "$release" >/dev/null
else
  mv -T "$stage/site" "$release"
fi
ln -sfn "$release" "$base/current.next"
mv -Tf "$base/current.next" "$base/current"
if ! curl -fsS --noproxy '*' --max-time 8 --resolve "$host:443:127.0.0.1" "https://$host/__portfolio_revision.json" |
       python3 -c 'import json,sys; sys.exit(json.load(sys.stdin).get("sha")!=sys.argv[1])' "$revision"; then
  ln -sfn "$old" "$base/current.next"
  mv -Tf "$base/current.next" "$base/current"
  echo "Health check failed; restored $old" >&2
  exit 1
fi
ln -sfn "$old" "$base/previous"
echo "Deployed $revision"
# Keep the five newest automated releases and never prune either active symlink.
python3 - "$base" <<'PY'
import re, shutil, sys
from pathlib import Path
base = Path(sys.argv[1])
keep = {(base / n).resolve() for n in ("current", "previous")}
releases = sorted((p for p in (base/"releases").iterdir() if re.fullmatch(r"[0-9a-f]{40}",p.name) and p.is_dir() and not p.is_symlink()), key=lambda p:p.stat().st_mtime, reverse=True)
for p in releases[5:]:
    if p.resolve() not in keep:
        shutil.rmtree(p)
PY
