# Intern skoleradio med Express og EJS

Dette er en enkel Node/Express-nettside for Bleiker Internradio. Den bruker EJS til å rendre radiosiden, BUTT til å sende lyd og Icecast som radioserver.

Kort versjon: Bleiker Internradio er en intern live-radio for skolen. Sendingen kommer fra podkastrommet og kan lyttes til via nettsiden når man er koblet til GlobalProtect VPN.

## Filer

- `server.js` starter Express-serveren og sender radiokonfigurasjonen til EJS.
- `views/index.ejs` er radiosiden elevene åpner.
- `public/css/styles.css` styrer utseendet.
- `public/js/player.js` styrer avspilling, status og volum.
- `docs/oppsett-internettradio.md` er kort dokumentasjon til innlevering.
- `docs/icecast-eksempel.xml` er et eksempel på Icecast-konfigurasjon.
- `docs/strommeserver-hls.md` er en kort videreføring for videostrømming med HLS.

## Bruk

1. Installer avhengigheter:

   ```bash
   npm install
   ```

2. Start nettsiden:

   ```bash
   npm start
   ```

3. Åpne `http://localhost:3000` lokalt, eller `http://10.12.3.180` på skolens interne nett.
4. Start Icecast på serveren.
5. Start BUTT på sender-PC-en i podkastrommet og koble den til samme mountpoint, for eksempel `/live`.

## Endre stream-URL

Du kan sette riktig Icecast-adresse med miljøvariabel når du starter serveren:

```bash
STREAM_URL="http://10.12.3.180:8000/live" npm start
```

Andre valgfrie miljøvariabler:

- `STATION_NAME`
- `STATION_SUBTITLE`
- `VPN_NAME`
- `STREAM_LABEL`
- `STREAM_URL`

Eksempel:

```bash
STATION_NAME="Bleiker Internradio" STREAM_URL="http://10.12.3.180:8000/live" npm start
```

Siden bruker ingen eksterne CDN-er. Express serverer EJS-siden og filene i `public/`, så appen kan kjøres på en intern server uten at radiosiden må være offentlig.

For at VM-en skal svare på `http://10.12.3.180` uten portnummer, må Express kjøres på port `80`, eller så må en webserver som Nginx sende trafikken videre til Node-appen. Eksempel direkte på port `80`:

```bash
PORT=80 npm start
```

## Teknisk info

- Server-IP: `10.12.3.180`
- Nettside: `http://10.12.3.180`
- Icecast-port: `8000`
- Mountpoint: `/live`
- Stream-url: `http://10.12.3.180:8000/live`
- Icecast status-side: `http://10.12.3.180:8000`
- Tilgang: Kun internt nett eller GlobalProtect VPN

## Kilder

- [Icecast](https://icecast.org/)
- [BUTT](https://danielnoethen.de/butt/)
- [NDLA: Oppsett av strømmeserver](https://ndla.no/nb/e/teknologiforstaelse-im-ikm-vg1/oppsett-av-strommeserver/b830377dc3)
