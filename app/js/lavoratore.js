// Python in un processo separato: se il codice entra in un ciclo infinito, l'app lo spegne e lo riaccende.
import { loadPyodide } from '../py/pyodide.mjs';
const qui = new URL('../py/', self.location.href).href;
let comando;
const avvio = (async () => {
  const [py, motore] = await Promise.all([loadPyodide({indexURL: qui}), fetch(qui + 'motore.py').then(r => r.text())]);
  py.FS.writeFile('/home/pyodide/motore.py', motore);
  comando = py.runPython('import sys; sys.path.insert(0, "/home/pyodide"); import motore; motore.comando');
  comando(JSON.stringify({azione: 'esegui', src: 'print(1)'}));
})();
avvio.then(() => postMessage({pronto: true}), e => postMessage({guasto: String(e)}));
onmessage = async ({data}) => {
  try { await avvio; postMessage({n: data.n, v: JSON.parse(comando(JSON.stringify(data.c)))}); }
  catch (e) { postMessage({n: data.n, guasto: String(e)}); }
};
