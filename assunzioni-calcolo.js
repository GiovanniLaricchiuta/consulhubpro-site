const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });
const parseCents = (input, field) => {
  const clean = input.trim().replace(',', '.');
  if (!/^\d{1,8}(?:\.\d{1,2})?$/.test(clean)) throw new Error(field + ': inserisci un importo senza separatori delle migliaia (es. 36000 o 36000,50).');
  const [whole, fraction=''] = clean.split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
};
export function estimate(count, baseline, relief) {
  const n = count.trim();
  if (!/^\d{1,4}$/.test(n) || Number(n)<1 || Number(n)>1000) throw new Error('Indica da 1 a 1.000 assunzioni omogenee.');
  const cost = parseCents(baseline, 'Costo aziendale');
  if (!cost) throw new Error('Il costo aziendale deve essere maggiore di zero.');
  const discount = relief.trim() ? parseCents(relief, 'Agevolazione ipotizzata') : 0;
  if (discount > cost) throw new Error('L’agevolazione ipotizzata non può superare il costo indicato.');
  return { gross:cost * Number(n), savings:discount * Number(n), net:(cost-discount)*Number(n) };
}
if (typeof document !== 'undefined') {
  const panel = document.getElementById('simulatore-assunzioni');
  if (panel) {
    const count = document.getElementById('stima-ingressi');
    const baseline = document.getElementById('stima-costo');
    const relief = document.getElementById('stima-agevolazione');
    const output = document.getElementById('stima-risultato');
    const results = document.getElementById('stima-valori');
    const message = document.getElementById('stima-messaggio');
    const calculate = () => {
      try {
        const {gross,savings,net}=estimate(count.value,baseline.value,relief.value);
        document.getElementById('stima-totale').textContent=euro.format(gross/100);
        document.getElementById('stima-risparmio').textContent=euro.format(savings/100);
        document.getElementById('stima-netto').textContent=euro.format(net/100);
        results.hidden=false;
        message.textContent='Stima aggiornata. L’eventuale agevolazione è un’ipotesi da verificare.';
      } catch(error) {
        results.hidden=true;
        message.textContent=error.message;
      }
    };
    document.getElementById('stima-confronta').addEventListener('click',calculate);
    document.getElementById('stima-esempio').addEventListener('click',()=>{
      count.value='1'; baseline.value='36000'; relief.value='3000'; calculate();
    });
    for(const input of [count,baseline,relief]){
      input.addEventListener('input',()=>{results.hidden=true;message.textContent='';});
      input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();calculate();}});
    }
    output.hidden=false;
    panel.hidden=false;
  }
}
