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

  /* ---------- Elementos do cálculo ---------- */
  const form = document.getElementById('formReserva');
  const msg = document.getElementById('formMsg');
  const selectCarro = document.getElementById('categoria');
  const campoRetirada = document.getElementById('retirada');
  const campoDevolucao = document.getElementById('devolucao');

  const resumo = document.getElementById('resumo');
  const resumoCarro = document.getElementById('resumoCarro');
  const resumoDiaria = document.getElementById('resumoDiaria');
  const resumoDias = document.getElementById('resumoDias');
  const resumoTotal = document.getElementById('resumoTotal');

  const barraTotal = document.getElementById('barraTotal');
  const barraTotalValor = document.getElementById('barraTotalValor');
  const barraTotalDetalhe = document.getElementById('barraTotalDetalhe');

  const formatarBRL = (valor) => valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });

  /* ---------- Fonte única de preço: data-diaria ---------- */
  const PRECOS = {};
  document.querySelectorAll('.card[data-carro][data-diaria]').forEach(card => {
    const carro = card.dataset.carro;
    const diaria = Number(card.dataset.diaria) || 0;
    PRECOS[carro] = diaria;

    /* Sincroniza o preço exibido no card com o valor usado no cálculo */
    const alvo = card.querySelector('.card__preco strong');
    if (alvo && diaria) alvo.textContent = formatarBRL(diaria);
  });

  /* Data mínima = hoje (fuso local do visitante) */
  const hojeISO = () => {
    const agora = new Date();
    const local = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  };

  /* Converte "AAAA-MM-DD" em data local, sem erro de fuso */
  const paraData = (iso) => {
    if (!iso) return null;
    const [a, m, d] = iso.split('-').map(Number);
    if (!a || !m || !d) return null;
    return new Date(a, m - 1, d);
  };

  /* Diárias: mesmo dia = 1; datas invertidas = 0 (inválido) */
  const calcularDias = (retirada, devolucao) => {
    const ini = paraData(retirada);
    const fim = paraData(devolucao);
    if (!ini || !fim) return 0;

    const diff = Math.round((fim - ini) / 86400000);
    if (diff < 0) return 0;
    return Math.max(1, diff);
  };

  const textoDias = (dias) => dias === 1 ? '1 diária' : `${dias} diárias`;

  /* ---------- Resumo + barra fixa ---------- */
  const calcularTotal = () => {
    const carro = selectCarro ? selectCarro.value : '';
    const diaria = PRECOS[carro];
    const dias = calcularDias(
      campoRetirada ? campoRetirada.value : '',
      campoDevolucao ? campoDevolucao.value : ''
    );

    const valido = Boolean(diaria) && dias > 0;

    if (!valido) {
      if (resumo) resumo.hidden = true;
      if (barraTotal) barraTotal.hidden = true;
      document.body.classList.remove('tem-barra');
      return null;
    }

    const total = diaria * dias;

    if (resumo) {
      resumoCarro.textContent = carro;
      resumoDiaria.textContent = `${formatarBRL(diaria)} /dia`;
      resumoDias.textContent = textoDias(dias);
      resumoTotal.textContent = formatarBRL(total);
      resumo.hidden = false;
    }

    if (barraTotal) {
      barraTotalValor.textContent = formatarBRL(total);
      barraTotalDetalhe.textContent = `${carro} · ${textoDias(dias)}`;
      barraTotal.hidden = false;
      document.body.classList.add('tem-barra');
    }

    return { carro, diaria, dias, total };
  };

  /* ---------- Botões "Selecionar e calcular" ---------- */
  const botoesCarro = document.querySelectorAll('.card__select');

  const marcarSelecionado = (carro) => {
    botoesCarro.forEach(botao => {
      const ativo = botao.dataset.carro === carro;
      botao.classList.toggle('is-selected', ativo);
      botao.textContent = ativo ? 'Selecionado ✓' : 'Selecionar e calcular';
      botao.setAttribute('aria-pressed', String(ativo));
    });
  };

  botoesCarro.forEach(botao => {
    botao.addEventListener('click', () => {
      const carro = botao.dataset.carro;
      if (selectCarro) selectCarro.value = carro;
      marcarSelecionado(carro);
      calcularTotal();

      const alvo = document.getElementById('contato');
      if (alvo) alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });

      if (campoRetirada && !campoRetirada.value) {
        setTimeout(() => campoRetirada.focus({ preventScroll: true }), 500);
      }
    });
  });

  if (selectCarro) {
    selectCarro.addEventListener('change', () => {
      marcarSelecionado(selectCarro.value);
      calcularTotal();
    });
  }

  /* ---------- Datas: mínimo e recálculo ---------- */
  if (campoRetirada && campoDevolucao) {
    const hoje = hojeISO();
    campoRetirada.min = hoje;
    campoDevolucao.min = hoje;

    campoRetirada.addEventListener('change', () => {
      if (!campoRetirada.value) return;
      campoDevolucao.min = campoRetirada.value;
      if (campoDevolucao.value && campoDevolucao.value < campoRetirada.value) {
        campoDevolucao.value = '';
      }
      calcularTotal();
    });

    campoDevolucao.addEventListener('change', calcularTotal);
  }

  /* ---------- Formulário -> WhatsApp ---------- */
  const formatarData = (valor) => {
    if (!valor) return '-';
    const [a, m, d] = valor.split('-');
    return `${d}/${m}/${a}`;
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
        msg.textContent = 'Preencha nome, carro e datas para continuar.';
        msg.classList.add('is-error');
        return;
      }

      if (retirada < hojeISO()) {
        msg.textContent = 'A data de retirada não pode ser no passado.';
        msg.classList.add('is-error');
        return;
      }

      if (devolucao < retirada) {
        msg.textContent = 'A data de devolução não pode ser anterior à retirada.';
        msg.classList.add('is-error');
        return;
      }

      const calculo = calcularTotal();
      const linhas = [
        'Olá, E&M Mobility! Quero fazer uma reserva.',
        '',
        `Nome: ${nome}`,
        `Carro: ${categoria}`,
        `Retirada: ${formatarData(retirada)}`,
        `Devolucao: ${formatarData(devolucao)}`
      ];

      if (calculo) {
        linhas.push(`Diarias: ${calculo.dias}`);
        linhas.push(`Total estimado: ${formatarBRL(calculo.total)}`);
      }

      if (obs) linhas.push(`Observacoes: ${obs}`);

      const texto = linhas.filter(Boolean).join('\n');
      const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
      window.open(url, '_blank', 'noopener');

      msg.textContent = 'Abrimos o WhatsApp com sua solicitação.';
      form.reset();
      campoDevolucao.min = hojeISO();
      if (resumo) resumo.hidden = true;
      if (barraTotal) barraTotal.hidden = true;
      document.body.classList.remove('tem-barra');
      marcarSelecionado('');
    });
  }
});