import json, sys, re
sys.path.insert(0, sys.argv[1])
import motore as m
err = []
norm = lambda s: "\n".join(r.rstrip() for r in s.rstrip().split("\n"))
def sost(s, v):
    for k, x in v.items(): s = s.replace("{{%s}}" % k, x)
    return s
for t in json.load(sys.stdin):
    for b in t["teoria"]:
        if t["area"] == "python" and b["t"] == "codice" and "esce" in b:
            r = m.esegui_codice(b["x"])
            visto = r.out if not r.err else r.out + r.err["tipo"]
            if r.err and r.err["tipo"] not in b["esce"] or not r.err and norm(r.out) != norm(b["esce"]): err.append(f"{t['id']} teoria: esce dichiarato diverso da {visto!r}")
    if t["area"] == "python":
        r = m.esegui_codice(t["esempio"]["codice"], t["esempio"].get("ingressi", ()))
        if r.err: err.append(f"{t['id']} esempio: {r.err}")
    for e in t["esercizi"]:
        k, i = e["tipo"], e["id"]
        if k in ("codice", "modifica", "bug"):
            for x in m.verifica(e["soluzione"], e["prove"]):
                if not x["ok"]: err.append(f"{i}: la soluzione fallisce '{x['nome']}': {x['msg']} {x.get('err','')}")
            if all(x["ok"] for x in m.verifica(e.get("parte", ""), e["prove"])): err.append(f"{i}: il codice di partenza passa già tutto")
        elif k == "indagine":
            for x in m.verifica(e["sano"], e["prove"]):
                if not x["ok"]: err.append(f"{i}: il programma sano fallisce '{x['nome']}': {x['msg']}")
            if all(x["ok"] for x in m.verifica(e["codice"], e["prove"])): err.append(f"{i}: il programma guasto passa tutto")
            d = m.indaga(e["codice"], e["sano"], e["prova"]["modo"], *e["prova"]["buono"])
            if not d["valido"] or d["guasto_passa"] or not d["sano_passa"]: err.append(f"{i}: il test d'esempio non distingue {d}")
            if e["codice"].split("\n")[e["riga"] - 1] in e["sano"].split("\n"): err.append(f"{i}: la riga indicata non è cambiata")
        elif k in ("uscita", "cambio"):
            viste = set()
            for v in e.get("varianti") or [{}]:
                c = sost(e["codice"], v)
                r = m.esegui_codice(c)
                if k == "cambio":
                    righe = c.split("\n"); righe[e["cambia"]["riga"] - 1] = sost(e["cambia"]["con"], v)
                    n = m.esegui_codice("\n".join(righe))
                    if norm(n.out) == norm(r.out): err.append(f"{i}: la modifica non cambia l'uscita")
                    r = n
                if r.err: err.append(f"{i} {v}: errore {r.err}")
                if not r.out.strip() or r.out.count("\n") > 8: err.append(f"{i} {v}: uscita vuota o lunga")
                if "{{" in c: err.append(f"{i}: segnaposto non sostituito")
        elif k == "riga":
            r = m.esegui_codice(e["codice"], traccia=True)
            if len(r.righe) < e["passo"]: err.append(f"{i}: passo oltre la fine")
            else: print(f"  {i}: passo {e['passo']} -> riga {r.righe[e['passo']-1]}")
        elif k == "errore":
            r = m.esegui_codice(e["codice"])
            if not r.err or r.err["tipo"] != e["eccezione"]: err.append(f"{i}: atteso {e['eccezione']}, trovato {r.err}")
for x in err: print("ERRORE", x)
sys.exit(bool(err))
