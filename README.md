# Wasgensteig – testy zobrazenia

Testy zobrazenia webu [wasgensteig.com](https://www.wasgensteig.com): sadzba textov, animácia opráv a tlač
v Safari (WebKit na macOS, iOS simulátor) a vo Firefoxe. Samotný web je v súkromnom repozitári
a tieto testy nespúšťa.

## Čo sem patrí

- testovacie stránky a zostavené kópie webu len so **zverejnenými** a **skúšobnými** textami,
- CSS, JavaScript, logo a písmo s voľnou licenciou (EB Garamond, OFL), ktoré na webe aj tak sú,
- skripty testov a ich výsledky (`test-animacie/vysledky`).

Nepatria sem poznámky, pokyny, špecifikácia, nezverejnené texty ani žiadne prístupové údaje.
Nepatria sem ani právne stránky (Impressum, ochrana údajov) a ich snímky, lebo obsahujú adresu
a telefón; `.gitignore` ich nepustí. Staré kópie boli 6. 12. 2026 odstránené aj z histórie.

## Ako to beží

Každý push do `main` (okrem výsledkov) alebo tlačidlo „Run workflow“ v karte Actions spustí workflow
`Testy zobrazenia`: Firefox na Linuxe a Safari na macOS. Výsledky sa uložia späť do `test-animacie/vysledky`.
Commit so slovami `[len firefox]` spustí len Firefox.

Od 1. 1. 2027 je na webe písmo Orol 21 (aj Wasgensteig Diakritika a Logo 2.0) so všetkými právami vyhradenými. Do tohto
repozitára nepatrí: každý beh si ho stiahne z michaelhock.net (`test-animacie/balik-20/pisma.sh`) a PDF z tlače sa
neukladajú. Pozri `test-animacie/balik-20/README.txt`.

## Práva

Repozitár nemá licenciu: texty a grafika Wasgensteig, všetky práva vyhradené.
Písmo EB Garamond je pod licenciou SIL Open Font License (súbor `OFL.txt` pri písmach). Orol 21 tu nie je.
