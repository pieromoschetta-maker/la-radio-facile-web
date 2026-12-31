/* Lingua dell'app (italiano o inglese). Si sceglie al primo avvio e si cambia con il tasto EN | IT.
   Anche ?lang=en o ?lang=it nell'indirizzo. */
(() => {
  const KEY = "src-lang";
  let q = null; try { q = new URLSearchParams(location.search).get("lang"); } catch (e) {}
  let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (q === "en" || q === "it") { saved = q; try { localStorage.setItem(KEY, q); } catch (e) {} }
  const lang = saved || ((navigator.language || "").toLowerCase().startsWith("it") ? "it" : "en");
  window.LANG = lang;
  window.LANG_CHOSEN = !!saved;
  window.T = (it, en) => lang === "en" ? en : it;
  /* testo in doppia lingua: prima la lingua scelta, sotto l'altra */
  window.T2 = (it, en) => lang === "en" ? `${en}<span class="tr" lang="it">${it}</span>` : `${it}<span class="tr" lang="en">${en}</span>`;
  window.setLang = l => {
    try { localStorage.setItem(KEY, l); } catch (e) {}
    if (l === lang) return;
    try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {}
    location.reload();
  };
  document.documentElement.lang = lang;
  if (lang === "en" && window.DATA_EN) { window.DATA_IT = window.DATA; window.DATA = window.DATA_EN; }
})();
