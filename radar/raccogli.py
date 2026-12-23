"""Radar: legge le fonti elencate in fonti.json e prepara un'edizione in un solo file JSON.

Uso: python3 raccogli.py edizione.json [edizione_precedente.json]
Serve solo Python, senza librerie da installare.
"""
import gzip
import html
import io
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

PER_FONTE = 4        # al massimo quante notizie di una stessa fonte
PER_ARGOMENTO = 12   # al massimo quante notizie per argomento: l'edizione deve finire
PESO_MASSIMO = 8_000_000


def pulisci(testo, massimo):
    """Toglie i tag HTML e accorcia senza spezzare le parole."""
    testo = re.sub(r"(?is)<(script|style).*?</\1>", " ", html.unescape(testo or ""))
    testo = html.unescape(re.sub(r"<[^>]*>", " ", testo))
    testo = re.sub(r"\s+", " ", testo).strip()
    if len(testo) <= massimo:
        return testo
    return testo[:massimo].rsplit(" ", 1)[0].rstrip(",.;:- ") + "..."


def leggi_data(testo):
    """I siti scrivono le date in due formati: quello delle email (RSS) e quello ISO (Atom)."""
    testo = (testo or "").strip()
    try:
        d = parsedate_to_datetime(testo)
    except (ValueError, TypeError, IndexError):
        try:
            d = datetime.fromisoformat(testo.replace("Z", "+00:00"))
        except ValueError:
            return None
    return d if d.tzinfo else d.replace(tzinfo=timezone.utc)


def leggi_feed(dati):
    """Restituisce (titolo, link, riassunto, data) per ogni notizia di un feed RSS o Atom."""
    trovate = []
    for voce in ET.fromstring(dati).iter():
        if voce.tag.split("}")[-1] not in ("item", "entry"):
            continue
        campi, link = {}, ""
        for figlio in voce:
            nome = figlio.tag.split("}")[-1]
            if nome == "link":
                if not link or figlio.get("rel") == "alternate":
                    link = (figlio.get("href") or figlio.text or "").strip()
            elif nome not in campi:
                campi[nome] = "".join(figlio.itertext())
        data = leggi_data(campi.get("pubDate") or campi.get("published") or campi.get("date") or campi.get("updated"))
        riassunto = campi.get("description") or campi.get("summary") or campi.get("content") or ""
        trovate.append((pulisci(campi.get("title"), 180), link, pulisci(riassunto, 220), data))
    return trovate


def scarica(url):
    richiesta = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (compatible; lettore RSS personale)",
        "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml, */*"})
    with urllib.request.urlopen(richiesta, timeout=20) as risposta:
        dati = risposta.read(PESO_MASSIMO + 1)
    if len(dati) > PESO_MASSIMO:
        raise ValueError("feed troppo grande")
    if dati[:2] == b"\x1f\x8b":  # alcuni siti rispondono compressi anche se non richiesto
        dati = gzip.GzipFile(fileobj=io.BytesIO(dati)).read(PESO_MASSIMO)
    return dati.lstrip()


def leggi_fonte(argomento, fonte, adesso):
    limite = adesso - timedelta(days=argomento["giorni"])
    notizie, voci = [], leggi_feed(scarica(fonte["url"]))
    if not voci:
        raise ValueError("la fonte ha risposto senza notizie")
    if all(data is None for *_, data in voci):
        raise ValueError("date illeggibili")
    for titolo, link, riassunto, data in voci:
        if not titolo or not re.match(r"https?://", link) or data is None or data < limite:
            continue
        # Una data nel futuro è un errore del sito: non deve restare in cima per sempre.
        notizie.append({"arg": argomento["id"], "fonte": fonte["nome"], "lingua": fonte["lingua"], "titolo": titolo,
                        "link": link, "testo": "" if riassunto == titolo else riassunto,
                        "t": int(min(data, adesso).timestamp())})
    notizie.sort(key=lambda n: -n["t"])
    return notizie[:PER_FONTE]


def edizione(argomenti, precedente, adesso):
    lavori = [(a, f) for a in argomenti for f in a["fonti"]]

    def prova(lavoro):
        a, f = lavoro
        try:
            return leggi_fonte(a, f, adesso), ""
        except Exception as errore:  # una fonte guasta non deve fermare le altre
            vecchie = [n for n in precedente.get("notizie", []) if n["fonte"] == f["nome"]
                       and n["t"] >= (adesso - timedelta(days=a["giorni"])).timestamp()]
            return vecchie, f"{type(errore).__name__}: {errore}"[:120]

    with ThreadPoolExecutor(8) as squadra:
        esiti = list(squadra.map(prova, lavori))

    notizie, viste = [], set()
    for a in argomenti:
        gruppo = [n for (arg, _), (lista, _) in zip(lavori, esiti) if arg is a for n in lista]
        scelte = []
        for n in sorted(gruppo, key=lambda n: -n["t"]):
            chiave = re.sub(r"\W+", "", n["titolo"].lower())
            if n["link"] in viste or chiave in viste:
                continue
            viste.update((n["link"], chiave))
            scelte.append(n)
        notizie += scelte[:PER_ARGOMENTO]
    fonti = [{"nome": f["nome"], "arg": a["id"], "ok": not errore, "errore": errore, "quante": len(lista)}
             for (a, f), (lista, errore) in zip(lavori, esiti)]
    return {"radar": 1, "creata": int(adesso.timestamp()),
            "argomenti": [{"id": a["id"], "nome": a["nome"]} for a in argomenti], "fonti": fonti, "notizie": notizie}


if __name__ == "__main__":
    configurazione = json.loads(Path(__file__).with_name("fonti.json").read_text("utf-8"))
    try:
        prima = json.loads(Path(sys.argv[2]).read_text("utf-8"))
    except (IndexError, OSError, ValueError):
        prima = {}
    e = edizione(configurazione["argomenti"], prima, datetime.now(timezone.utc))
    for f in e["fonti"]:
        print(f"{'ok ' if f['ok'] else 'NO '} {f['nome']:20} {f['quante']} {f['errore']}")
    if not any(f["ok"] for f in e["fonti"]):
        sys.exit("Nessuna fonte ha risposto: tengo l'edizione precedente.")
    Path(sys.argv[1]).write_text(json.dumps(e, ensure_ascii=False), "utf-8")
    print(len(e["notizie"]), "notizie")
