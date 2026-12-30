// Tema salvo (claro é o padrão)
try { if (localStorage.getItem('theme') === 'dark') document.documentElement.setAttribute('data-theme', 'dark'); } catch (e) {}
// Esconde o hero até a animação de entrada começar (evita "piscar").
// Se algo falhar, mostra tudo depois de 3s.
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('anim');
    setTimeout(function () { if (!window.__animReady) document.documentElement.classList.remove('anim'); }, 3000);
}
