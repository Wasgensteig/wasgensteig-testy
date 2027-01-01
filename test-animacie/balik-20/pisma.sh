#!/usr/bin/env bash
# Písmo balíka Grafiky 2.0 (Orol 21 1.001, Wasgensteig Diakritika 2.0, Wasgensteig Logo 2.0) má všetky práva vyhradené a do tohto verejného
# repozitára nepatrí (Michael Hock, 1. 1. 2027). Test si ho pri každom behu stiahne z michaelhock.net (dočasný priečinok
# /skuska-pisma/, po nasadení 2.0 z /assets/…), overí odtlačky (pisma.sha256) a dá do kópie webu. .gitignore ho nepustí
# späť do repozitára; PDF z tlače (obsahujú časti písma) sa neukladajú.
# bash pisma.sh <kópia webu> [<kópia webu> …]
set -euo pipefail
D="$(cd "$(dirname "$0")" && pwd)"
T="$(mktemp -d)"
for f in $(awk '{print $2}' "$D/pisma.sha256"); do
  ok=0
  for u in "https://michaelhock.net/skuska-pisma/$f" "https://michaelhock.net/assets/fonts/$f" "https://michaelhock.net/assets/css/$f"; do
    if curl -fsSL --retry 3 -o "$T/$f" "$u" && (cd "$T" && grep " $f\$" "$D/pisma.sha256" | sha256sum -c --status); then ok=1; break; fi
  done
  [ $ok = 1 ] || { echo "Písmo $f sa nepodarilo stiahnuť alebo nesedí odtlačok."; exit 1; }
done
for w in "$@"; do
  mkdir -p "$w/assets/fonts" "$w/assets/css"
  cp "$T"/Orol21-*.woff2 "$w/assets/fonts/"
  cp "$T"/wasgensteig-diakritika-*.woff2 "$T"/wasgensteig-logo.woff2 "$w/assets/css/"
done
echo "Písmo 2.0 ($(ls "$T" | wc -l) súborov) stiahnuté a overené, skopírované do: $*"
