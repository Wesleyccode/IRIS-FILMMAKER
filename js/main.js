/* =====================================================================
   IRIS FILMMAKER · main.js
   ---------------------------------------------------------------------
   Quatro comportamentos, cada um numa função independente:
     1. iniciarMenu()        abre e fecha o menu do celular
     2. iniciarVideos()      os vídeos da galeria rodam sem som só quando
                             aparecem na tela (economiza bateria e dados)
     3. iniciarLightbox()    clicar numa foto/vídeo abre em tamanho grande
     4. iniciarBotaoWhats()  mostra o botão flutuante só quando ele não
                             repete um botão de contato já visível
   O arquivo é carregado com "defer", então roda depois do HTML pronto.
   ===================================================================== */

(() => {
  'use strict';

  // Quem ativou "reduzir movimento" no sistema não recebe vídeo automático.
  const reduzMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;


  /* ---------- 1. MENU DO CELULAR ----------
     O botão alterna a classe .is-open na folha do menu e o atributo
     aria-expanded (leitores de tela anunciam "aberto/fechado").
     Fecha ao tocar num link, ao apertar Esc ou se a tela ficar larga. */
  function iniciarMenu() {
    const botao = document.querySelector('.menu-btn');
    const folha = document.getElementById('menu');
    if (!botao || !folha) return;

    const abrir = (sim) => {
      botao.setAttribute('aria-expanded', String(sim));
      botao.setAttribute('aria-label', sim ? 'Fechar menu' : 'Abrir menu');
      folha.classList.toggle('is-open', sim);
      document.body.classList.toggle('menu-aberto', sim); // trava a rolagem do fundo
    };

    botao.addEventListener('click', () => abrir(botao.getAttribute('aria-expanded') !== 'true'));
    folha.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => abrir(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') abrir(false); });
    // se o celular for girado e a tela passar de 720px, o menu fecha sozinho
    matchMedia('(min-width: 721px)').addEventListener('change', (e) => { if (e.matches) abrir(false); });
  }


  /* ---------- 2. VÍDEOS DA GALERIA ----------
     IntersectionObserver avisa quando cada vídeo entra (40% visível) ou
     sai da tela: entra = play, sai = pause. */
  function iniciarVideos() {
    const videos = document.querySelectorAll('.tile video');
    if (reduzMovimento || !videos.length) return;

    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) e.target.play().catch(() => {}); // alguns navegadores recusam; tudo bem
        else e.target.pause();
      });
    }, { threshold: 0.4 });

    videos.forEach((v) => observador.observe(v));
  }


  /* ---------- 3. LIGHTBOX ----------
     Usa o <dialog> nativo (já traz Esc, foco preso e fundo escurecido).
     Cada .tile diz o que abrir: data-full (foto grande) ou data-video. */
  function iniciarLightbox() {
    const caixa = document.getElementById('lb');
    if (!caixa) return;
    const corpo = caixa.querySelector('.lb-body');

    const fechar = () => { caixa.close(); };
    caixa.addEventListener('close', () => { corpo.textContent = ''; }); // para o vídeo ao fechar

    document.querySelectorAll('.tile').forEach((tile) => {
      tile.addEventListener('click', () => {
        corpo.textContent = '';
        if (tile.dataset.video) {
          const v = document.createElement('video');
          Object.assign(v, { src: tile.dataset.video, controls: true, autoplay: true, playsInline: true });
          corpo.append(v);
        } else {
          const img = document.createElement('img');
          img.src = tile.dataset.full;
          img.alt = tile.querySelector('img').alt;
          corpo.append(img);
        }
        caixa.showModal();
      });
    });

    caixa.querySelector('.close').addEventListener('click', fechar);
    // clicar fora da foto (no fundo escuro) também fecha
    caixa.addEventListener('click', (e) => { if (e.target === caixa) fechar(); });
  }


  /* ---------- 4. BOTÃO FLUTUANTE DO WHATSAPP ----------
     Regras: fica escondido enquanto (a) a abertura ocupa a tela ou
     (b) um botão "Entre em contato" ou o rodapé está visível.
     Assim ele nunca cobre o texto da abertura nem aparece duplicado. */
  function iniciarBotaoWhats() {
    const flutuante = document.querySelector('.wa');
    const abertura = document.querySelector('.about');
    if (!flutuante || !abertura) return;

    const visiveis = new Set();
    const atualizar = () => {
      const passouAbertura = abertura.getBoundingClientRect().bottom < innerHeight * 0.4;
      flutuante.classList.toggle('is-hidden', visiveis.size > 0 || !passouAbertura);
    };

    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => (e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target)));
      atualizar();
    });
    document.querySelectorAll('[data-contato], footer').forEach((el) => observador.observe(el));
    addEventListener('scroll', atualizar, { passive: true });
    atualizar();
  }


  iniciarMenu();
  iniciarVideos();
  iniciarLightbox();
  iniciarBotaoWhats();
})();
