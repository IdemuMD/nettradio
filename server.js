const express = require("express");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;

const radioConfig = {
  stationName: process.env.STATION_NAME || "Bleiker Internradio",
  stationSubtitle:
    process.env.STATION_SUBTITLE ||
    "Intern live-radio fra podkastrommet for elever og ansatte på skolens nett.",
  shortDescription:
    "Bleiker Internradio er en intern live-radio for skolen. Sendingen kommer fra podkastrommet og kan lyttes til via nettsiden når man er koblet til GlobalProtect VPN.",
  vpnName: process.env.VPN_NAME || "Internt nett / GlobalProtect VPN",
  access: "Kun internt / GlobalProtect VPN",
  siteUrl: process.env.SITE_URL || "http://10.12.3.180",
  serverIp: process.env.SERVER_IP || "10.12.3.180",
  icecastPort: process.env.ICECAST_PORT || "8000",
  mountpoint: process.env.MOUNTPOINT || "/live",
  streamLabel: process.env.STREAM_LABEL || "Icecast /live",
  streamUrl: process.env.STREAM_URL || "http://10.12.3.180:8000/live",
  icecastStatusUrl: process.env.ICECAST_STATUS_URL || "http://10.12.3.180:8000",
  senderProgram: "BUTT",
  radioServer: "Icecast",
  explanation:
    "Denne nettsiden brukes til å spille av skolens interne radiosending. Lyden sendes direkte fra en PC i podkastrommet med programmet BUTT. BUTT kobler seg til Icecast-serveren på 10.12.3.180:8000 og sender lyden til mountpoint /live. Nettsiden spiller av denne streamen med en vanlig HTML audio player.",
  accessExplanation:
    "Systemet er ikke offentlig tilgjengelig. For å lytte må brukeren være koblet til skolens interne nett eller GlobalProtect VPN.",
  sketchSteps: [
    "Podkastrom-PC",
    "BUTT",
    "Icecast-server 10.12.3.180:8000",
    "Nettside http://10.12.3.180",
    "Elever på VPN"
  ]
};

function toSafeJson(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.render("index", {
    pageTitle: "Bleiker Internradio",
    radio: radioConfig,
    radioConfigJson: toSafeJson(radioConfig)
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(port, () => {
  console.log(`Nettradio kjører på http://localhost:${port}`);
});
