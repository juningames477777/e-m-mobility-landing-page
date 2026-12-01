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

  /* ---------- Utilidades de data (todas em fuso local) ---------- */
  const MESES = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
  ];

  const dois = (n) => String(n).padStart(2, '0');

  const paraISO = (data) => `${data.getFullYear()}-${dois(data.getMonth() + 1)}-${dois(data.getDate())}`;

  const hojeISO = () => paraISO(new Date());

  const paraData = (iso) => {
    if (!iso) return null;
    const [a, m, d] = iso.split('-').map(Number);
    if (!a || !m || !d) return null;
    return new Date(a, m - 1, d);
  };

  const paraBR = (iso) => {
    const data = paraData(iso);
    if (!data) return '';
    return `${dois(data.getDate())}/${dois(data.getMonth() + 1)}/${data.getFullYear()}`;
  };

  const isoDe = (campo) => (campo && campo.dataset.iso) ? campo.dataset.iso : '';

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

    const alvo = card.querySelector('.card__preco strong');
    if (alvo && diaria) alvo.textContent = formatarBRL(diaria);
  });

  /* ---------- "Tirar dúvida" por carro ---------- */
  document.querySelectorAll('.card__duvida').forEach(link => {
    const carro = link.dataset.carro;
    if (!carro) return;
    const texto = `Olá, E&M Mobility! Quero saber mais sobre o ${carro}.`;
    link.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  });

  /* ---------- FAQ: um item aberto por vez ---------- */
  const faqItens = document.querySelectorAll('#faq details');
  faqItens.forEach(item => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      faqItens.forEach(outro => {
        if (outro !== item) outro.open = false;
      });
    });
  });

  /* ---------- Calendário em português ---------- */
  const calendario = document.createElement('div');
  calendario.className = 'calendario';
  calendario.hidden = true;
  calendario.setAttribute('role', 'dialog');
  calendario.setAttribute('aria-label', 'Calendário');
  calendario.innerHTML = `
    <div class="calendario__topo">
      <button type="button" class="calendario__nav" data-nav="-1" aria-label="Mês anterior">&#8249;</button>
      <span class="calendario__mes"></span>
      <button type="button" class="calendario__nav" data-nav="1" aria-label="Próximo mês">&#8250;</button>
    </div>
    <div class="calendario__semana" aria-hidden="true">
      <span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span>
    </div>
    <div class="calendario__grid"></div>
    <div class="calendario__rodape">
      <button type="button" class="calendario__acao" data-acao="hoje">Hoje</button>
      <button type="button" class="calendario__acao" data-acao="limpar">Limpar</button>
    </div>
  `;
  document.body.appendChild(calendario);

  const elMes = calendario.querySelector('.calendario__mes');
  const elGrid = calendario.querySelector('.calendario__grid');
  const elPrev = calendario.querySelector('[data-nav="-1"]');
  const elNext = calendario.querySelector('[data-nav="1"]');

  let campoAtivo = null;
  let mesRef = new Date();
  mesRef.setDate(1);

  const atualizarMinimos = () => {
    const hoje = hojeISO();
    if (campoRetirada) campoRetirada.dataset.min = hoje;
    if (campoDevolucao) campoDevolucao.dataset.min = isoDe(campoRetirada) || hoje;
  };

  const renderCalendario = () => {
    if (!campoAtivo) return;

    const minISO = campoAtivo.dataset.min || '';
    const atualISO = isoDe(campoAtivo);
    const hoje = hojeISO();

    const anoMes = mesRef.getFullYear();
    const mes = mesRef.getMonth();

    elMes.textContent = `${MESES[mes]} de ${anoMes}`;
    elGrid.innerHTML = '';

    const primeiroDiaSemana = new Date(anoMes, mes, 1).getDay();
    const totalDias = new Date(anoMes, mes + 1, 0).getDate();

    for (let i = 0; i < primeiroDiaSemana; i++) {
      elGrid.appendChild(document.createElement('span'));
    }

    for (let dia = 1; dia <= totalDias; dia++) {
      const data = new Date(anoMes, mes, dia);
      const iso = paraISO(data);

      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'calendario__dia';
      botao.textContent = String(dia);
      botao.dataset.iso = iso;
      botao.setAttribute('aria-label', `${dia} de ${MESES[mes]} de ${anoMes}`);

      if (minISO && iso < minISO) botao.disabled = true;
      if (iso === hoje) botao.classList.add('is-hoje');
      if (iso === atualISO) botao.classList.add('is-selecionado');

      botao.addEventListener('click', () => selecionarData(iso));
      elGrid.appendChild(botao);
    }

    const ultimoDiaMesAnterior = paraISO(new Date(anoMes, mes, 0));
    elPrev.disabled = Boolean(minISO) && ultimoDiaMesAnterior < minISO;
  };

  const posicionarCalendario = () => {
    if (!campoAtivo) return;

    const r = campoAtivo.getBoundingClientRect();
    const largura = calendario.offsetWidth;
    const altura = calendario.offsetHeight;
    const margem = 12;

    let left = r.left;
    let top = r.bottom + 8;

    if (left + largura > window.innerWidth - margem) left = window.innerWidth - largura - margem;
    if (left < margem) left = margem;

    if (top + altura > window.innerHeight - margem) {
      const acima = r.top - altura - 8;
      top = acima >= margem ? acima : Math.max(margem, window.innerHeight - altura - margem);
    }

    calendario.style.left = `${Math.round(left)}px`;
    calendario.style.top = `${Math.round(top)}px`;
  };

  const abrirCalendario = (campo) => {
    campoAtivo = campo;
    atualizarMinimos();

    const base = paraData(isoDe(campo)) || paraData(campo.dataset.min) || new Date();
    mesRef = new Date(base.getFullYear(), base.getMonth(), 1);

    renderCalendario();
    calendario.hidden = false;
    posicionarCalendario();
  };

  const fecharCalendario = () => {
    calendario.hidden = true;
    campoAtivo = null;
  };

  const selecionarData = (iso) => {
    if (!campoAtivo) return;

    const campo = campoAtivo;
    campo.dataset.iso = iso;
    campo.value = paraBR(iso);

    fecharCalendario();
    campo.dispatchEvent(new Event('change', { bubbles: true }));
  };

  const limparCampo = () => {
    if (!campoAtivo) return;
    const campo = campoAtivo;
    delete campo.dataset.iso;
    campo.value = '';
    fecharCalendario();
    campo.dispatchEvent(new Event('change', { bubbles: true }));
  };

  elPrev.addEventListener('click', () => {
    mesRef = new Date(mesRef.getFullYear(), mesRef.getMonth() - 1, 1);
    renderCalendario();
    posicionarCalendario();
  });

  elNext.addEventListener('click', () => {
    mesRef = new Date(mesRef.getFullYear(), mesRef.getMonth() + 1, 1);
    renderCalendario();
    posicionarCalendario();
  });

  calendario.querySelector('[data-acao="hoje"]').addEventListener('click', () => {
    const hoje = hojeISO();
    const minISO = campoAtivo ? (campoAtivo.dataset.min || '') : '';
    if (minISO && hoje < minISO) return;
    selecionarData(hoje);
  });

  calendario.querySelector('[data-acao="limpar"]').addEventListener('click', limparCampo);

  [campoRetirada, campoDevolucao].forEach(campo => {
    if (!campo) return;
    campo.classList.add('date-field');
    campo.addEventListener('click', () => {
      if (campoAtivo === campo && !calendario.hidden) {
        fecharCalendario();
      } else {
        abrirCalendario(campo);
      }
    });
    campo.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        abrirCalendario(campo);
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (calendario.hidden) return;
    const dentro = calendario.contains(e.target);
    const noCampo = e.target === campoRetirada || e.target === campoDevolucao;
    if (!dentro && !noCampo) fecharCalendario();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !calendario.hidden) fecharCalendario();
  });

  window.addEventListener('resize', () => {
    if (!calendario.hidden) posicionarCalendario();
  });

  window.addEventListener('scroll', () => {
    if (!calendario.hidden) fecharCalendario();
  }, { passive: true });

  /* ---------- Cálculo de diárias ---------- */
  const calcularDias = (retirada, devolucao) => {
    const ini = paraData(retirada);
    const fim = paraData(devolucao);
    if (!ini || !fim) return 0;

    const diff = Math.round((fim - ini) / 86400000);
    if (diff < 0) return 0;
    return Math.max(1, diff);
  };

  const textoDias = (dias) => dias === 1 ? '1 diária' : `${dias} diárias`;

  const calcularTotal = () => {
    const carro = selectCarro ? selectCarro.value : '';
    const diaria = PRECOS[carro];
    const dias = calcularDias(isoDe(campoRetirada), isoDe(campoDevolucao));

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

      if (campoRetirada && !isoDe(campoRetirada)) {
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

  /* ---------- Mudança de datas ---------- */
  if (campoRetirada) {
    campoRetirada.addEventListener('change', () => {
      atualizarMinimos();

      const r = isoDe(campoRetirada);
      const d = isoDe(campoDevolucao);
      if (r && d && d < r) {
        delete campoDevolucao.dataset.iso;
        campoDevolucao.value = '';
      }

      calcularTotal();
    });
  }

  if (campoDevolucao) {
    campoDevolucao.addEventListener('change', calcularTotal);
  }

  atualizarMinimos();

  /* ---------- Formulário -> WhatsApp ---------- */
  const formatarData = (iso) => paraBR(iso) || '-';

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      msg.classList.remove('is-error');

      const dados = new FormData(form);
      const nome = (dados.get('nome') || '').trim();
      const categoria = dados.get('categoria');
      const obs = (dados.get('obs') || '').trim();
      const retirada = isoDe(campoRetirada);
      const devolucao = isoDe(campoDevolucao);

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
      [campoRetirada, campoDevolucao].forEach(campo => {
        if (!campo) return;
        delete campo.dataset.iso;
        campo.value = '';
      });
      atualizarMinimos();

      if (resumo) resumo.hidden = true;
      if (barraTotal) barraTotal.hidden = true;
      document.body.classList.remove('tem-barra');
      marcarSelecionado('');
    });
  }
});