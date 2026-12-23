"""Traduce in italiano titoli e riassunti inglesi di un'edizione di Radar.

Uso: python3 traduci.py edizione.json [edizione_precedente.json]
Il traduttore (Opus-MT dell'Università di Helsinki) gira sul server di GitHub: gratuito, senza chiavi.
L'originale resta sempre nel file: se una traduzione non convince, l'app mostra quello.
"""
import json
import re
import sys
from pathlib import Path

MODELLO = "Helsinki-NLP/opus-mt-tc-big-en-it"
# Errori ricorrenti del traduttore: (parola nell'originale, sbaglio, correzione)
CORREZIONI = [
    ("Anthropic", r"\bAntropic\b", "Anthropic"),
    ("attacker", r"\b([Aa])ttaccanti\b", r"\1ggressori"),
    ("nation-state", r"\bstati-nazione\b", "Stati"),
    ("Flaw", r"^Critical (.+?) Flaw\b", r"Falla critica in \1:"),
]


def cifre(testo):
    """Le cifre senza punti e virgole: 3,000 in inglese è 3.000 in italiano."""
    return sorted(re.findall(r"\d+", re.sub(r"(?<=\d)[.,](?=\d)", "", testo)))


def affidabile(prima, dopo):
    """Scarta le traduzioni vuote, troncate, ripetute o che cambiano i numeri."""
    if not dopo or cifre(prima) != cifre(dopo):
        return False
    return 0.5 < len(dopo) / len(prima) < 2.2


def correggi(prima, dopo):
    for parola, sbaglio, giusto in CORREZIONI:
        if parola in prima:
            dopo = re.sub(sbaglio, giusto, dopo)
    return re.sub(r"\$ (?=\d)", "$", dopo).strip()


def completa(edizione, precedente, traduci):
    """Aggiunge titolo_it e testo_it. Riusa le traduzioni già fatte nell'edizione precedente."""
    fatte = {}
    for n in precedente.get("notizie", []):
        for campo in ("titolo", "testo"):
            if n.get(campo + "_it"):
                fatte[n[campo]] = n[campo + "_it"]
    nuove = scartate = 0
    for n in edizione["notizie"]:
        if n["lingua"] == "it":
            continue
        for campo in ("titolo", "testo"):
            originale = n[campo]
            if not originale:
                continue
            if originale not in fatte:
                nuove += 1
                bozza = correggi(originale, traduci(originale))
                fatte[originale] = bozza if affidabile(originale, bozza) else ""
                scartate += not fatte[originale]
            if fatte[originale]:
                n[campo + "_it"] = fatte[originale]
    return nuove, scartate


def carica_traduttore():
    from transformers import AutoModelForSeq2SeqLM, AutoTokenizer
    parole, modello = AutoTokenizer.from_pretrained(MODELLO), AutoModelForSeq2SeqLM.from_pretrained(MODELLO)

    def frase(testo):
        uscita = modello.generate(**parole(testo, return_tensors="pt", truncation=True), num_beams=4, max_new_tokens=200)
        return parole.decode(uscita[0], skip_special_tokens=True)

    # Una frase alla volta: con più frasi insieme il modello tende a saltarne qualcuna.
    return lambda testo: " ".join(frase(f) for f in re.split(r"(?<=[.!?]) +(?=[A-Z\"'])", testo) if f)


if __name__ == "__main__":
    file = Path(sys.argv[1])
    edizione = json.loads(file.read_text("utf-8"))
    try:
        prima = json.loads(Path(sys.argv[2]).read_text("utf-8"))
    except (IndexError, OSError, ValueError):
        prima = {}
    nuove, scartate = completa(edizione, prima, carica_traduttore())
    file.write_text(json.dumps(edizione, ensure_ascii=False), "utf-8")
    print(f"{nuove} testi tradotti, {scartate} lasciati in inglese")
