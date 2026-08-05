"""Download Figma MCP assets, name them by the semantic id Figma bakes into
each SVG, and de-duplicate by content hash.

Usage:
    python tools/fetch-assets.py <urls-file>

<urls-file> is one URL per line, optionally "<url> <hint>" to force a name.
Assets land in app/public/figma/. A manifest.json records hash -> name so
repeated runs across different Figma nodes never write the same icon twice.
"""

import hashlib
import json
import os
import re
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "app", "public", "figma")
MANIFEST = os.path.join(OUT, "manifest.json")

os.makedirs(OUT, exist_ok=True)

manifest = {}
if os.path.exists(MANIFEST):
    with open(MANIFEST, encoding="utf-8") as fh:
        manifest = json.load(fh)

by_hash = {entry["hash"]: name for name, entry in manifest.items()}


def slug(text):
    text = re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-").lower()
    return re.sub(r"-+", "-", text) or "asset"


def svg_name(body):
    """Figma writes the layer name into the outermost <g id="..."> and often a
    nested <path id="...">. The group name is the icon's real name."""
    ids = re.findall(r'<g\s+id="([^"]+)"', body)
    ids += re.findall(r'<(?:path|rect|circle)\s+id="([^"]+)"', body)
    for candidate in ids:
        # Skip generic Figma defaults that carry no meaning.
        if candidate.lower() in {"icon", "vector", "group", "union", "frame", "shape"}:
            continue
        return slug(candidate)
    return None


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read()


def main():
    with open(sys.argv[1], encoding="utf-8") as fh:
        lines = [ln.strip() for ln in fh if ln.strip() and not ln.startswith("#")]

    added, reused = 0, 0
    for line in lines:
        parts = line.split()
        url, hint = parts[0], (parts[1] if len(parts) > 1 else None)
        try:
            data = fetch(url)
        except Exception as exc:  # noqa: BLE001 - report and continue
            print(f"  FAIL {url[-24:]}  {exc}")
            continue

        digest = hashlib.sha256(data).hexdigest()[:16]
        if digest in by_hash:
            reused += 1
            print(f"  dup  {by_hash[digest]}")
            continue

        is_svg = data.lstrip()[:4] == b"<svg" or ".svg" in url
        if is_svg:
            body = data.decode("utf-8", "replace")
            name = hint or svg_name(body) or f"icon-{digest[:6]}"
            ext = "svg"
        else:
            name = hint or f"image-{digest[:6]}"
            ext = "png"

        # Never clobber a different asset that already claimed this name.
        base, n = name, 2
        while name in manifest:
            name = f"{base}-{n}"
            n += 1

        path = os.path.join(OUT, f"{name}.{ext}")
        with open(path, "wb") as out:
            out.write(data)

        manifest[name] = {"hash": digest, "file": f"{name}.{ext}", "bytes": len(data)}
        by_hash[digest] = name
        added += 1
        print(f"  new  {name}.{ext}  ({len(data)}b)")

    with open(MANIFEST, "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, indent=1, sort_keys=True)

    print(f"\n{added} new, {reused} duplicates, {len(manifest)} total in {OUT}")


if __name__ == "__main__":
    main()
