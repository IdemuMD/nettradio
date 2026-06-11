# Oppsett av intern internettradio

## Mål

Bleiker Internradio skal gi en enkel livefølelse for elever og ansatte som er koblet til skolens interne nett eller GlobalProtect VPN. Sendingen skal ikke være offentlig tilgjengelig.

## Valgt løsning

Vi brukte denne kjeden:

```mermaid
flowchart LR
  A["Mikrofon/mikser i podkastrom"] --> B["BUTT på sender-PC"]
  B -- "Lydkilde til /live" --> C["Icecast 10.12.3.180:8000"]
  C -- "HTTP-lydstrøm" --> D["Nettside http://10.12.3.180"]
  E["Elev/ansatt på GlobalProtect"] --> D
  E --> C
  F["Brannmur/VPN"] -. "tillater bare internt/VPN" .- C
```

## Server

Icecast kjøres på samme VM som nettsiden. Serveren har IP `10.12.3.180`, Icecast lytter på port `8000`, og mountpointet for sendingen er `/live`.

Viktige punkter:

- Bruk sterke passord for `source-password`, `admin-password` og `relay-password`.
- Begrens tilgang med brannmur slik at bare internt nett og VPN får koble til port `8000`.
- Ikke stol på `public`-innstillingen alene. Den skjuler strømmen fra offentlige kataloger, men den sperrer ikke nettverkstilgang.
- Test serveren internt med `http://10.12.3.180:8000`.

Et eksempel ligger i `docs/icecast-eksempel.xml`.

## Sender-PC

Sender-PC-en står i podkastrommet og kjører BUTT.

Forslag til innstillinger i BUTT:

- Server type: `Icecast`
- Address: `10.12.3.180`
- Port: `8000`
- Password: samme som `source-password` i Icecast
- Mountpoint: `/live`
- Audio input: mikrofon, mikser eller lydkort fra podkastrommet
- Format: MP3 eller Opus, for eksempel 128 kbps stereo hvis nettverket tåler det

Når BUTT kobler til, blir sender-PC-en en kildeklient. Icecast tar imot lyden og gjør den tilgjengelig for lyttere.

## Nettside

Nettsiden er laget med Node, Express og EJS. Den hostes på samme VM som Icecast-serveren og åpnes på `http://10.12.3.180`. Express-serveren rendrer `views/index.ejs`, serverer CSS/JavaScript fra `public/`, og sender med radiokonfigurasjonen til nettleseren.

Start nettsiden:

```bash
npm install
npm start
```

Lokalt kjører nettsiden på `http://localhost:3000`. På VM-en skal brukerne åpne `http://10.12.3.180`.

For at `http://10.12.3.180` skal fungere uten portnummer, må Express kjøres på port `80`, eller så må en webserver som Nginx videresende trafikken til Node-appen.

Endre stream-URL med miljøvariabel når serveren startes:

```bash
STREAM_URL="http://10.12.3.180:8000/live" npm start
```

Da rendrer EJS riktig informasjon inn i HTML-en, og nettleseren bruker `http://10.12.3.180:8000/live` når brukeren trykker `Spill av`.

## Hvordan klient og server henger sammen

BUTT er senderklienten. Den tar lyd fra podkastrommet og sender lyden til Icecast med et kildepassord.

Icecast er serveren. Den holder på den aktive direktestrømmen og deler den videre til alle lyttere som kobler til riktig URL.

Express er webserveren for radiosiden. Den leverer HTML, CSS og JavaScript til brukeren fra samme VM som Icecast.

Nettleseren er lytteklienten. Den trenger tilgang til Express-siden og til Icecast-URL-en. Hvis brukeren er utenfor skole/VPN, skal brannmuren stoppe tilkoblingen.

## Test

1. Koble testmaskinen til GlobalProtect.
2. Åpne `http://SERVER-IP:8000/status.xsl`.
3. Start sending i BUTT.
4. Åpne Express-siden på `http://10.12.3.180`.
5. Trykk `Spill av`.
6. Koble fra VPN og sjekk at siden eller strømmen ikke er tilgjengelig utenfra.
