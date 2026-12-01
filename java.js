/* E&M Mobility — interações do site */
document.addEventListener('DOMContentLoaded', () => {

  /* WhatsApp: 55 (Brasil) + 21 (DDD) + 986650067 */
  const WHATSAPP = '5521986650067';

  /* ---------- Menu mobile ---------- */
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    });

    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('is-open');
        toggle.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Header com sombra ao rolar ---------- */
  const header = document.getElementById('header');
  const onScroll = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Animação de entrada ---------- */
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    items.forEach(item => observer.observe(item));
  } else {
    items.forEach(item => item.classList.add('is-visible'));
  }

  /* ---------- Ano no rodapé ---------- */
  const ano = document.getElementById('ano');
  if (ano) ano.textContent = new Date().getFullYear();

  /* ---------- Formulário -> WhatsApp ---------- */
  const form = document.getElementById('formReserva');
  const msg = document.getElementById('formMsg');

  const formatarData = (valor) => {
    if (!valor) return '-';
    const [ano, mes, dia] = valor.split('-');
    return `${dia}/${mes}/${ano}`;
  };

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      msg.classList.remove('is-error');

      const dados = new FormData(form);
      const nome = (dados.get('nome') || '').trim();
      const retirada = dados.get('retirada');
      const devolucao = dados.get('devolucao');
      const categoria = dados.get('categoria');
      const obs = (dados.get('obs') || '').trim();

      if (!nome || !retirada || !devolucao || !categoria) {
        msg.textContent = 'Preencha nome, datas e categoria para continuar.';
        msg.classList.add('is-error');
        return;
      }

      if (new Date(devolucao) < new Date(retirada)) {
        msg.textContent = 'A data de devolução não pode ser anterior à retirada.';
        msg.classList.add('is-error');
        return;
      }

      const texto = [
        'Olá, E&M Mobility! Quero fazer uma reserva.',
        '',
        `Nome: ${nome}`,
        `Categoria: ${categoria}`,
        `Retirada: ${formatarData(retirada)}`,
        `Devolucao: ${formatarData(devolucao)}`,
        obs ? `Observacoes: ${obs}` : ''
      ].filter(Boolean).join('\n');

      const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
      window.open(url, '_blank', 'noopener');

      msg.textContent = 'Abrimos o WhatsApp com sua solicitação.';
      form.reset();
    });
  }
});