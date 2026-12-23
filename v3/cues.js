/* CHP | Cinematic Opening 2027 — V2 → V3
   Timeline del filmato V2, riusata in v3/film.js per l'apertura della homepage.
   I cinque testi sono quelli approvati: nessuna modifica, nessuna aggiunta. */
(function () {
  'use strict';

  var V2 = {
    DURATION: 20.0,
    HERO_IN: 18.55,
    SETTLE: 19.62,
    CUES: [
      { id: 'p1', text: 'Tutto sembra normale.',            inA: 0.55, inB: 1.25, outA: 3.30, outB: 3.85 },
      { id: 'p2', text: 'Corriamo sempre di più.',           inA: 4.35, inB: 4.95, outA: 7.25, outB: 7.80 },
      { id: 'p3', text: 'Ma a quale prezzo?',                inA: 8.30, inB: 8.85, outA: 10.35, outB: 10.95 },
      { id: 'p4', text: 'Noi abbiamo scelto un\'altra strada.', inA: 11.45, inB: 12.15, outA: 14.10, outB: 14.70 },
      { id: 'p5', text: 'Il valore di lavorare insieme.',    inA: 15.45, inB: 16.15, outA: 17.95, outB: 18.55 }
    ]
  };

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }
  function easeOutQuint(x) { return 1 - Math.pow(1 - x, 5); }
  function easeInOutCubic(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

  /* Stato di una frase al tempo t (secondi):
     alpha 0..1, y in em (positivo = sotto), blur in px (scalato dal chiamante). */
  V2.cueState = function (cue, t) {
    if (t <= cue.inA || t >= cue.outB) return { visible: false, alpha: 0, y: 0, blur: 0 };
    var fin = clamp01((t - cue.inA) / (cue.inB - cue.inA));
    var fout = clamp01((t - cue.outA) / (cue.outB - cue.outA));
    var ein = easeOutCubic(fin);
    var eout = easeInOutCubic(fout);
    return {
      visible: true,
      alpha: ein * (1 - eout),
      y: (1 - easeOutQuint(fin)) * 0.42 - eout * 0.16,
      blur: (1 - ein) * 9 + eout * 3.5
    };
  };

  /* Oscuramento selettivo dello sfondo, legato alla frase attiva. */
  V2.scrimOpacity = function (t) {
    var m = 0;
    for (var i = 0; i < V2.CUES.length; i++) {
      var s = V2.cueState(V2.CUES[i], t);
      if (s.alpha > m) m = s.alpha;
    }
    return m * 0.92;
  };

  window.CHP_V2 = V2;
})();
