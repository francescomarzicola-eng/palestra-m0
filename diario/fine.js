{
const f = document.querySelector('#ripf'), m = document.querySelector('#bkm');
document.querySelector('#rip').onclick = () => f.click();
f.onchange = async () => { const x = f.files[0]; f.value = ''; if (!x) return; try { let j; try { j = JSON.parse(await x.text()); } catch { throw new Error('Questo file non è una copia del Diario.'); } const n = await Locale.unisci(j); m.textContent = n ? 'Copia rimessa. Ricarico.' : 'Nel file non c\'è niente di più recente.'; if (n) setTimeout(() => location.reload(), 900); } catch (e) { m.textContent = e.message || 'Non riesco a leggere il file.'; } };
navigator.serviceWorker?.register('sw.js').catch(() => {});
}
