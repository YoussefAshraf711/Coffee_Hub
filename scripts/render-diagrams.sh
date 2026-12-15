#!/usr/bin/env bash
# Render the editable diagram sources in docs/diagrams to SVG and PNG.
#
# The renderer is Kroki's public service. To render locally instead, install
# PlantUML and Mermaid CLI, or run a Kroki container:
#   docker run -p 8000:8000 yuzutech/kroki
# and set KROKI_URL=http://localhost:8000.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIR="$ROOT/docs/diagrams"
KROKI_URL="${KROKI_URL:-https://kroki.io}"
CONVERT="$(command -v magick || command -v convert)"

render_svg() {
  local source="$1"
  local engine="$2"
  local out="$3"
  local status
  status=$(curl -sS -o "$out" -w '%{http_code}' \
    -X POST -H 'Content-Type: text/plain' \
    --data-binary "@$source" "$KROKI_URL/$engine/svg")
  if [[ "$status" != "200" ]]; then
    echo "Failed to render $source (HTTP $status)" >&2
    head -c 400 "$out" >&2 || true
    echo >&2
    rm -f "$out"
    return 1
  fi
  echo "rendered ${out#"$DIR"/}"
}

render_png() {
  local source="$1"
  local engine="$2"
  local out="$3"
  local status
  status=$(curl -sS -o "$out" -w '%{http_code}' \
    -X POST -H 'Content-Type: text/plain' \
    --data-binary "@$source" "$KROKI_URL/$engine/png")
  if [[ "$status" != "200" ]]; then
    echo "Failed to render $source (HTTP $status)" >&2
    head -c 400 "$out" >&2 || true
    echo >&2
    rm -f "$out"
    return 1
  fi
  # Mermaid PNGs are transparent; flatten so they read well on any page.
  "$CONVERT" "$out" -background white -alpha remove -alpha off "$out"
  echo "rendered ${out#"$DIR"/}"
}

for source in "$DIR"/*.puml; do
  [[ -e "$source" ]] || continue
  base="${source%.puml}"
  render_svg "$source" plantuml "$base.svg"
  "$CONVERT" -background white -density 160 "$base.svg" "$base.png"
done

for source in "$DIR"/*.mmd; do
  [[ -e "$source" ]] || continue
  base="${source%.mmd}"
  render_svg "$source" mermaid "$base.svg"
  render_png "$source" mermaid "$base.png"
done

echo "Done. Sources, SVG and PNG live in docs/diagrams/."
