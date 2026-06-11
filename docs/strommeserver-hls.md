# Videreføring: enkel strømmeserver med HLS

NDLA beskriver strømmeserver med HLS-støtte i Linux. En praktisk variant er å bruke OBS eller FFmpeg som sender video til en intern server, og la serveren lage HLS-filer som nettleseren kan spille av.

## Enkel arkitektur

```mermaid
flowchart LR
  A["Kamera/skjerm/lyd"] --> B["OBS eller FFmpeg"]
  B -- "RTMP/SRT inn" --> C["Intern strømmeserver"]
  C -- "HLS: .m3u8 + segmenter" --> D["Intern nettside"]
  E["Bruker på GlobalProtect"] --> D
```

## Forslag til arbeidsmåte

1. Sett opp en Linux-server på internt nett.
2. Installer en strømmeserver som kan ta imot RTMP eller SRT og lage HLS.
3. Send video fra OBS til serveren.
4. Publiser HLS-adressen på en intern nettside.
5. Sperr tilgang i brannmur slik at bare internt nett og GlobalProtect kan nå serveren.

## Forskjellen fra internettradio

Internettradioen sender en kontinuerlig lydstrøm direkte fra BUTT til Icecast. HLS-video deles ofte opp i korte filer på noen sekunder, og nettleseren spiller dem av etter tur. Det gir litt mer forsinkelse, men fungerer godt i vanlige nettlesere og tåler flere klienter bedre.

## Testpunkter

- Sjekk at OBS faktisk sender til serveren.
- Sjekk at HLS-filen, for eksempel `stream.m3u8`, oppdateres mens sendingen går.
- Test fra en maskin på GlobalProtect.
- Test fra en maskin utenfor VPN og bekreft at den ikke får tilgang.
