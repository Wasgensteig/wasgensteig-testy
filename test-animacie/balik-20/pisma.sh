#!/usr/bin/env bash
# Písmo balíka Grafiky 2.0 (Orol 21 1.001, Wasgensteig Diakritika 2.0, Wasgensteig Logo 2.0) má všetky práva vyhradené
# a do tohto verejného repozitára nepatrí (Michael Hock, 1. 1. 2027). Test si ho pri každom behu stiahne z michaelhock.net
# (dočasný priečinok /skuska-pisma/, po nasadení 2.0 z /assets/…), overí odtlačky (pisma.sha256) a dá do kópie webu.
# .gitignore ho nepustí späť do repozitára; PDF z tlače (obsahujú časti písma) sa neukladajú.
# bash pisma.sh <kópia webu> [<kópia webu> …]
set -uo pipefail
D="$(cd "$(dirname "$0")" && pwd)"
T="$(mktemp -d)"
odtlacok() { python3 -c 'import hashlib,sys; print(hashlib.sha256(open(sys.argv[1],"rb").read()).hexdigest())' "$1"; }
while read -r h f; do
  ok=0
  for u in "https://michaelhock.net/skuska-pisma/$f" "https://michaelhock.net/assets/fonts/$f" "https://michaelhock.net/assets/css/$f"; do
    kod=$(curl -sSL --retry 3 -A "wasgensteig-testy" -o "$T/$f" -w '%{http_code}' "$u" 2>"$T/chyba") || true
    if [ "$kod" = 200 ] && [ "$(odtlacok "$T/$f")" = "$h" ]; then ok=1; break; fi
    echo "  $u: HTTP $kod $(head -c 200 "$T/chyba") odtlačok $( [ -f "$T/$f" ] && odtlacok "$T/$f" | cut -c1-12)"
  done
  [ $ok = 1 ] || { echo "Písmo $f sa nepodarilo stiahnuť alebo nesedí odtlačok."; exit 1; }
done < "$D/pisma.sha256"
rm -f "$T/chyba"
for w in "$@"; do
  mkdir -p "$w/assets/fonts" "$w/assets/css"
  cp "$T"/Orol21-*.woff2 "$w/assets/fonts/"
  cp "$T"/wasgensteig-diakritika-*.woff2 "$T"/wasgensteig-logo.woff2 "$w/assets/css/"
done
echo "Písmo 2.0 ($(ls "$T" | wc -l | tr -d ' ') súborov) stiahnuté a overené, skopírované do: $*"
