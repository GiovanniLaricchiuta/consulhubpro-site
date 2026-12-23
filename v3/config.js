/* ConsulHub Pro — Creative Transformation 2027 / V3
   Configurazione centrale: apertura cinematografica, asset, link, capitoli.
   Base tecnica e funzionale: FASE 03 (49 pagine, mega-menu, servizi, SEO). */
window.CHP_SITE = {
  version: '3.0.0-v3',

  /* APERTURA CINEMATOGRAFICA — slot per la sequenza originale della Regia.
     Mettere qui i percorsi del video Full HD (1920×1080 o superiore) e della
     variante verticale mobile. Finché i campi sono null, l'apertura mostra il
     poster con un movimento lento di macchina fotografica (Ken Burns).
     Nessun vecchio video CHP o filmato social viene utilizzato. */
  opening: {
    /* Filmato V2 «Cinematic Opening 2027», 20 s, senza audio, integrato nella
       scena 01. Il controllore è v3/film.js. */
    video: {
      desktop: null,
      mobile: null
    },
    poster: null,
    posterMobile: null,
    finale: null,
    finaleMobile: null,
    loop: false,
    muted: true,
    minWidth: 1920,
    label: 'Apertura cinematografica'
  },

  assets: {
    complexity: 'sample-photos/F03-1400.webp',
    pillar1: 'media/formazione-finanziata-opportunita-studi-1200.webp',
    pillar2: 'media/ente-bilaterale-1200.webp',
    pillar3: 'media/assistenza-contrattuale-1200.webp',
    macro0: 'media/crescita-finanza-sviluppo-1200.webp',
    macro1: 'media/operazioni-strategiche-continuita-1200.webp',
    macro2: 'media/hr-organizzazione-audit03-1200.webp',
    macro3: 'media/marketing-digitale-audit03-1200.webp',
    macro4: 'media/efficienza-operativa-it-audit03-1200.webp',
    macro5: 'media/sicurezza-compliance-sostenibilita-1200.webp',
    pathStudio: 'inner-media/model-1400.webp',
    pathImpresa: 'media/strategia-sviluppo-pmi-audit03-1200.webp',
    article1: 'media/formazione-finanziata-opportunita-studi-1200.webp',
    article2: 'media/oltre-il-payroll-studi-consulenza-lavoro-1200.webp',
    article3: 'media/aumentare-valore-cliente-senza-assumere-1200.webp',
    article4: 'media/aumentare-marginalita-studio-consulenza-lavoro-1200.webp'
  },

  links: {
    call: 'https://calendly.com/giovanni-laricchiuta/',
    whatsapp: 'https://wa.me/393383262280',
    contactForm: 'https://form.taxi/s/33u46gb0',
    googleProfile: 'https://www.google.com/maps/place/ConsulHub+Pro/@45.4400326,9.041462,17z'
  },

  chapters: [
    { id: 'scena-01', n: '01', label: 'Apertura' },
    { id: 'scena-02', n: '02', label: 'Complessità' },
    { id: 'scena-03', n: '03', label: 'Il modello' },
    { id: 'scena-04', n: '04', label: 'Pilastri' },
    { id: 'scena-05', n: '05', label: 'Macroaree' },
    { id: 'scena-06', n: '06', label: 'Percorsi' },
    { id: 'scena-07', n: '07', label: 'Strumenti' },
    { id: 'scena-08', n: '08', label: 'Conoscersi' }
  ],

  macroGroups: {
    grow: [0, 3],
    work: [2, 4, 5],
    change: [1]
  }
};
