// The sole scoped editorial exception to the protected SEO head.
const copy=[
 ['Riconoscere un bisogno formativo, prima di scegliere un percorso.', 'Formazione finanziata per i clienti dello studio: come proporla'],
 ['Segnali, domande e passaggi operativi già presenti nella relazione con il cliente.', 'Guida per consulenti del lavoro: come scegliere il primo caso, verificare requisiti e coinvolgere uno specialista senza perdere la relazione con il cliente.']
];
export function studioGuideText(html,reverse=false){
 for(const [oldText,newText] of copy){
  const from=reverse?newText:oldText,to=reverse?oldText:newText;
  if(!html.includes(from))throw Error('Studio guide copy does not match expected text');
  html=html.replaceAll(from,to);
 }
 return html;
}
export const studioGuideIntro=`<section aria-labelledby="primo-caso-formazione">
 <h2 id="primo-caso-formazione">Da quale azienda partire: un esempio pratico</h2>
 <p><strong>Esempio illustrativo.</strong> Un’azienda cliente ha promosso due responsabili di reparto. Prima di proporre un corso, chiedile che cosa dovranno saper fare meglio, quante persone sono coinvolte e in quali mesi possono partecipare. Per esempio: far partire i turni con consegne chiare e ridurre gli errori nei cambi di squadra.</p>
 <p>Al primo confronto bastano il settore, il numero indicativo di dipendenti, il periodo e il fondo interprofessionale, se noto. CHP coordina il confronto con lo specialista per verificare adesione, requisiti, tempi ed eventuali costi a carico dell’impresa. Lo Studio conserva il rapporto con il cliente e può decidere come presentargli il passo successivo. Non occorre caricare documenti o dati dei lavoratori nel primo contatto.</p>
 <p><a class="underlink" href="formazione-finanziata.html#formazione-studio">Verifica come attivare un percorso per i clienti del tuo studio</a></p>
</section>`;
