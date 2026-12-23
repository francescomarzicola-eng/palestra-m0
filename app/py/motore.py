"""Motore della palestra: esegue il codice di chi studia, lo traccia e lo verifica."""
import ast, builtins, io, json, sys, traceback

NOME = "<tuo codice>"
NOME_LIB = "<mie_funzioni>"
_input_ora = None
MAX_USCITA = 20000


def _niente_rete(*a, **k):
    raise OSError("qui la rete vera non esiste: questo Python gira dentro l'app. Per i socket usa Python su Linux.")


try:
    # In Pyodide una connessione può sembrare riuscita senza esserlo: meglio un errore onesto.
    if sys.platform == "emscripten":
        import socket
        socket.socket.connect = socket.socket.connect_ex = socket.socket.bind = _niente_rete
        socket.create_connection = _niente_rete
except Exception:
    pass


class TroppaUscita(Exception):
    pass


class _Uscita(io.StringIO):
    def write(self, s):
        if self.tell() + len(s) > MAX_USCITA:
            raise TroppaUscita("Il programma ha scritto troppo testo: controlla se un ciclo si ripete troppe volte.")
        return super().write(s)


class Risultato:
    """out = testo stampato con print; schermo = anche domande e risposte di input; ns = variabili; err = errore o None."""
    def __init__(self):
        self.out = ""; self.schermo = ""; self.ns = {}; self.err = None; self.righe = []; self.passi = []


def _errore(e):
    riga = None
    if isinstance(e, SyntaxError) and e.filename == NOME:
        riga = e.lineno
    else:
        for f in traceback.extract_tb(e.__traceback__):
            if f.filename == NOME:
                riga = f.lineno
    msg = e.msg if isinstance(e, SyntaxError) else str(e)
    return {"tipo": type(e).__name__, "msg": msg, "riga": riga}


def _foto(locali):
    v = {}
    for k, x in list(locali.items()):
        if k.startswith("__") or isinstance(x, type(sys)): continue
        try: v[k] = "funzione" if callable(x) else repr(x)[:80]
        except Exception: v[k] = "?"
    return v


def esegui_codice(src, ingressi=(), traccia=False):
    r = Risultato()
    out, schermo = _Uscita(), _Uscita()
    coda = [str(x) for x in ingressi]

    class Doppia(io.TextIOBase):
        def writable(self): return True
        def write(self, s):
            out.write(s); schermo.write(s); return len(s)

    def finto_input(domanda=""):
        schermo.write(str(domanda))
        if not coda:
            schermo.write("\n")
            raise EOFError("il programma chiede un dato con input() ma non ci sono altre risposte pronte")
        v = coda.pop(0)
        schermo.write(v + "\n")
        return v

    def tracciatore(frame, evento, arg):
        if frame.f_code.co_filename != NOME:
            return None
        if evento == "line" and len(r.righe) < 2000:
            r.righe.append(frame.f_lineno)
            if len(r.passi) < 200:
                r.passi.append({"riga": frame.f_lineno, "dove": frame.f_code.co_name, "vars": _foto(frame.f_locals), "out": len(out.getvalue())})
        return tracciatore

    global _input_ora
    _input_ora = finto_input
    b = dict(vars(builtins)); b["input"] = finto_input
    r.ns = {"__name__": "__main__", "__builtins__": b}
    vecchio = sys.stdout
    try:
        codice = compile(src, NOME, "exec")
        sys.stdout = Doppia()
        if traccia:
            sys.settrace(tracciatore)
        exec(codice, r.ns)
    except SystemExit:
        pass
    except BaseException as e:
        r.err = _errore(e)
    finally:
        sys.settrace(None)
        sys.stdout = vecchio
    r.out, r.schermo = out.getvalue(), schermo.getvalue()
    return r


def verifica(src, prove, ingressi=()):
    """Ogni prova riparte da una esecuzione pulita. Nella prova: r, out, ns, src, esegui(ingressi, codice)."""
    esiti = []
    for p in prove:
        r = esegui_codice(src, p.get("ingressi", ingressi))
        if r.err and not p.get("ammette_errore"):
            esiti.append({"nome": p["nome"], "ok": False, "msg": "Il programma si ferma prima della fine.", "err": r.err})
            continue
        amb = {"r": r, "out": r.out, "ns": r.ns, "src": src, "ast": ast,
               "esegui": lambda ingressi=(), codice=src: esegui_codice(codice, ingressi)}
        vecchio = sys.stdout
        sys.stdout = io.StringIO()
        try:
            exec(compile(p["codice"], "<prova>", "exec"), amb)
            esiti.append({"nome": p["nome"], "ok": True, "msg": ""})
        except AssertionError as e:
            esiti.append({"nome": p["nome"], "ok": False, "msg": str(e) or "Il risultato non è quello richiesto."})
        except KeyError as e:
            esiti.append({"nome": p["nome"], "ok": False, "msg": f"Non trovo il nome {e} nel tuo programma."})
        except BaseException as e:
            esiti.append({"nome": p["nome"], "ok": False, "msg": f"Durante la prova è comparso {type(e).__name__}: {e}", "err": _errore(e)})
        finally:
            sys.stdout = vecchio
    return esiti


def _esterni(f):
    """Nomi che la funzione usa ma che nascono fuori: salvata da sola, non li troverebbe."""
    noti = set(dir(builtins)) | {f.name}
    usati = set()
    for n in ast.walk(f):
        if isinstance(n, ast.arg): noti.add(n.arg)
        elif isinstance(n, (ast.FunctionDef, ast.ClassDef)): noti.add(n.name)
        elif isinstance(n, ast.ExceptHandler) and n.name: noti.add(n.name)
        elif isinstance(n, ast.alias): noti.add((n.asname or n.name).split(".")[0])
        elif isinstance(n, ast.Name): (usati if isinstance(n.ctx, ast.Load) else noti).add(n.id)
    return sorted(usati - noti)


def _righe_pulite(s):
    return "\n".join(r.rstrip() for r in s.strip().split("\n"))


def indaga(guasto, sano, modo, dato, atteso):
    """Un test è utile se fallisce sul programma guasto e passa su quello sano."""
    def prova(src):
        if modo == "ingressi":
            r = esegui_codice(src, dato.split("\n") if dato else [])
            return (_righe_pulite(r.out) == _righe_pulite(atteso) and not r.err), (r.out.strip() if not r.err else r.err["tipo"] + ": " + r.err["msg"])
        r = esegui_codice(src)
        if r.err: return False, r.err["tipo"]
        vecchio = sys.stdout; sys.stdout = io.StringIO()
        try:
            v = eval(compile(dato.strip(), "<test>", "eval"), r.ns)
        except Exception as e:
            return False, f"{type(e).__name__}: {e}"
        finally:
            sys.stdout = vecchio
        return (type(v) is type(valore) or {type(v), type(valore)} == {int, float}) and v == valore, repr(v)
    if modo == "chiamata":
        try:
            valore = ast.literal_eval(atteso.strip())
            ast.parse(dato.strip(), mode="eval")
        except (ValueError, SyntaxError):
            return {"valido": False}
    g, visto = prova(guasto)
    s, _ = prova(sano)
    return {"valido": True, "guasto_passa": g, "sano_passa": s, "visto": visto}


def funzioni_definite(src):
    """Le funzioni scritte al primo livello del codice, pronte da salvare in libreria."""
    try:
        albero = ast.parse(src)
    except SyntaxError:
        return []
    return [{"nome": n.name, "codice": ast.get_source_segment(src, n), "firma": f"{n.name}({ast.unparse(n.args)})",
             "doc": ast.get_docstring(n) or "", "esterni": _esterni(n)} for n in albero.body if isinstance(n, ast.FunctionDef)]


def nomi_usati(src):
    """Funzioni e metodi chiamati nel codice, per il glossario delle scoperte."""
    try:
        albero = ast.parse(src)
    except SyntaxError:
        return []
    nomi = set()
    for n in ast.walk(albero):
        if isinstance(n, ast.Call):
            if isinstance(n.func, ast.Name): nomi.add(n.func.id)
            elif isinstance(n.func, ast.Attribute): nomi.add("." + n.func.attr)
        for tipo, nome in ((ast.If, "if"), (ast.For, "for"), (ast.While, "while"), (ast.FunctionDef, "def"),
                           (ast.Return, "return"), (ast.Break, "break"), (ast.Continue, "continue"), (ast.JoinedStr, "f-string")):
            if isinstance(n, tipo): nomi.add(nome)
    return sorted(nomi)


def installa_libreria(funzioni):
    """Crea il modulo mie_funzioni con le funzioni salvate. Una funzione rotta non blocca le altre."""
    import types
    m = types.ModuleType("mie_funzioni")
    m.input = lambda domanda="": _input_ora(domanda)
    saltate = []
    for f in funzioni:
        try:
            exec(compile(f["codice"], NOME_LIB, "exec"), m.__dict__)
        except BaseException:
            saltate.append(f["nome"])
    sys.modules["mie_funzioni"] = m
    return saltate


def comando(testo):
    """Porta d'ingresso usata dall'app: JSON in entrata, JSON in uscita."""
    c = json.loads(testo)
    a = c["azione"]
    if "libreria" in c: installa_libreria(c["libreria"])
    if a == "esegui":
        r = esegui_codice(c["src"], c.get("ingressi", ()), c.get("traccia", False))
        v = {"out": r.out, "schermo": r.schermo, "err": r.err, "righe": r.righe, "passi": r.passi,
             "usati": nomi_usati(c["src"]), "funzioni": funzioni_definite(c["src"])}
    elif a == "verifica":
        v = {"esiti": verifica(c["src"], c["prove"], c.get("ingressi", ())), "usati": nomi_usati(c["src"]),
             "funzioni": funzioni_definite(c["src"])}
    elif a == "indaga":
        v = indaga(c["src"], c["sano"], c["modo"], c["dato"], c["atteso"])
    else:
        raise ValueError(a)
    return json.dumps(v, ensure_ascii=False)
