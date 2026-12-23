"""Traduce in italiano titoli e riassunti inglesi di un'edizione di Radar.

Uso: python3 traduci.py edizione.json [edizione_precedente.json]
Il traduttore (Opus-MT dell'Università di Helsinki) gira sul server di GitHub: gratuito, senza chiavi.
L'originale resta sempre nel file: se una traduzione non convince, l'app mostra quello.
"""
import json
import re
import sys
from pathlib import Path

VERSIONE = 2  # Da aumentare quando cambiano le regole: fa ritradurre tutto.
MODELLO = "Helsinki-NLP/opus-mt-tc-big-en-it"
# Errori ricorrenti del traduttore: (parola nell'originale, sbaglio, correzione)
CORREZIONI = [
    ("anthropic", r"\bAntropic\b", "Anthropic"),
    ("attacker", r"\b([Aa])ttaccanti\b", r"\1ggressori"),
    ("nation-state", r"\bstati-nazione\b", "Stati"),
]
# Espressioni inglesi che il traduttore non capisce, sostituite prima di tradurre
PRIMA = [(r"\bchip crunch\b", "chip shortage"), (r"\bpatches\b(?= (?:critical|high|a |two|three|multiple|\w+ flaw))", "fixes")]


def prepara(testo, contesto=""):
    """Toglie le Maiuscole Da Titolo, che il traduttore scambia per nomi propri.

    Restano le sigle, i nomi con maiuscole interne e le parole che nel riassunto sono maiuscole a metà frase.
    """
    parole = testo.split(" ")
    lunghe = [w for w in parole[1:] if len(w) > 3 and w[0].isalpha()]
    if len(lunghe) > 3 and sum(w[0].isupper() for w in lunghe) / len(lunghe) > .7:
        nomi = set(re.findall(r"(?<=[\w,] )[A-Z][\w-]+", contesto))
        parole = parole[:1] + [w.lower() if re.fullmatch(r"[A-Z][a-z]*(?:-[A-Z]?[a-z]+)*[,:;]?", w) and w.strip(",:;") not in nomi else w for w in parole[1:]]
    testo = " ".join(parole)
    for cerca, metti in PRIMA:
        testo = re.sub(cerca, metti, testo, flags=re.I)
    return testo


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
        if parola in prima.lower():
            dopo = re.sub(sbaglio, giusto, dopo)
    return re.sub(r"\$ (?=\d)", "$", dopo).strip()


def completa(edizione, precedente, traduci):
    """Aggiunge titolo_it e testo_it. Riusa le traduzioni già fatte nell'edizione precedente."""
    fatte = {}
    for n in precedente.get("notizie", []) if precedente.get("traduttore") == VERSIONE else []:
        for campo in ("titolo", "testo"):
            if n.get(campo + "_it"):
                fatte[n[campo]] = n[campo + "_it"]
    edizione["traduttore"] = VERSIONE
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
                bozza = correggi(originale, traduci(prepara(originale, n["testo"] if campo == "titolo" else "")))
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
