/* =========================================================
   CONFIGURAÇÃO
   ========================================================= */
const whatsappNumber = "5521998026128";

/* =========================================================
   1. NAVEGAÇÃO ENTRE PÁGINAS (sem recarregar o site)
   Cada página é uma <section class="pagina"> com id "pagina-slug".
   O endereço usa #/slug — ex.: #/sobre
   ========================================================= */
const paginas = document.querySelectorAll(".pagina");
const linksNav = document.querySelectorAll("[data-nav]");
const menu = document.getElementById("menu-principal");
const botaoMenu = document.getElementById("botao-menu");

/* Slugs que existem no site. O primeiro é o padrão. */
const slugsValidos = [
    "home",
    "sobre",
    "procedimentos",
    "preenchimento-labial",
    "harmonizacao-facial",
    "harmonizacao-corporal",
    "emagrecimento",
    "conteudos",
    "faq",
    "contato",
    "politica-privacidade"
];

/* Quais itens do menu ficam destacados em cada página */
const menuPorPagina = {
    "preenchimento-labial": "procedimentos",
    "harmonizacao-facial": "procedimentos",
    "harmonizacao-corporal": "procedimentos",
    "emagrecimento": "procedimentos"
};

function slugAtual() {
    const bruto = window.location.hash.replace("#/", "").replace("#", "").trim();
    return slugsValidos.includes(bruto) ? bruto : "home";
}

function mostrarPagina(slug, rolarParaTopo) {
    paginas.forEach(function (pagina) {
        pagina.classList.remove("ativa");
    });

    const alvo = document.getElementById("pagina-" + slug);
    if (!alvo) return;

    alvo.classList.add("ativa");

    if (alvo.dataset.titulo) {
        document.title = alvo.dataset.titulo;
    }

    /* Destaque do menu */
    const destacar = menuPorPagina[slug] || slug;
    linksNav.forEach(function (link) {
        link.classList.toggle("ativo", link.dataset.nav === destacar);
    });

    /* Fecha o menu do celular ao trocar de página */
    fecharMenu();

    /* Reinicia as animações de entrada da página nova */
    prepararReveal(alvo);

    if (rolarParaTopo !== false) {
        window.scrollTo({ top: 0, behavior: "auto" });
    }
}

window.addEventListener("hashchange", function () {
    mostrarPagina(slugAtual());
});

/* =========================================================
   2. MENU DO CELULAR
   ========================================================= */
function abrirMenu() {
    menu.classList.add("aberto");
    botaoMenu.setAttribute("aria-expanded", "true");
    botaoMenu.setAttribute("aria-label", "Fechar menu");
    botaoMenu.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
}

function fecharMenu() {
    menu.classList.remove("aberto");
    botaoMenu.setAttribute("aria-expanded", "false");
    botaoMenu.setAttribute("aria-label", "Abrir menu");
    botaoMenu.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
}

botaoMenu.addEventListener("click", function () {
    if (menu.classList.contains("aberto")) {
        fecharMenu();
    } else {
        abrirMenu();
    }
});

/* =========================================================
   3. ANIMAÇÃO DE ENTRADA DAS SEÇÕES
   ========================================================= */
let observador = null;

if ("IntersectionObserver" in window) {
    observador = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
            if (entrada.isIntersecting) {
                entrada.target.classList.add("visivel");
                observador.unobserve(entrada.target);
            }
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
}

function prepararReveal(escopo) {
    const alvos = (escopo || document).querySelectorAll(".reveal");
    alvos.forEach(function (alvo) {
        if (observador) {
            alvo.classList.remove("visivel");
            observador.observe(alvo);
        } else {
            alvo.classList.add("visivel");
        }
    });
}

/* =========================================================
   4. FAQ (sanfona)
   ========================================================= */
document.querySelectorAll(".faq-pergunta").forEach(function (botao) {
    botao.addEventListener("click", function () {
        const item = botao.closest(".faq-item");
        const resposta = item.querySelector(".faq-resposta");
        const jaAberto = item.classList.contains("aberto");

        /* Fecha os outros */
        document.querySelectorAll(".faq-item.aberto").forEach(function (outro) {
            outro.classList.remove("aberto");
            outro.querySelector(".faq-resposta").style.maxHeight = null;
            outro.querySelector(".faq-pergunta").setAttribute("aria-expanded", "false");
        });

        if (!jaAberto) {
            item.classList.add("aberto");
            resposta.style.maxHeight = resposta.scrollHeight + "px";
            botao.setAttribute("aria-expanded", "true");
        }
    });
});

/* =========================================================
   5. MODAL INTELIGENTE DE AGENDAMENTO
   Nenhum botão do site abre o WhatsApp direto: todos passam por aqui.
   ========================================================= */
const modal = document.getElementById("modal-agendamento");
const caixaModal = modal.querySelector(".modal");
const campoNome = document.getElementById("campo-nome");
const grupoTratamentos = document.getElementById("grupo-tratamentos");
const alerta = document.getElementById("modal-alerta");
const alertaTexto = document.getElementById("modal-alerta-texto");
const botaoContinuar = document.getElementById("botao-continuar");
const botaoFecharModal = document.getElementById("fechar-modal");

let elementoQueAbriu = null;

function limparAlerta() {
    alerta.classList.remove("visivel");
    campoNome.classList.remove("erro");
    grupoTratamentos.classList.remove("erro");
}

function mostrarAlerta(mensagem) {
    alertaTexto.textContent = mensagem;
    alerta.classList.remove("visivel");
    /* força o reinício da animação */
    void alerta.offsetWidth;
    alerta.classList.add("visivel");
}

function abrirModal(gatilho) {
    elementoQueAbriu = gatilho || null;
    limparAlerta();

    /* Se o botão veio de uma página de procedimento, já marca aquele tratamento */
    const preSelecionado = gatilho && gatilho.dataset ? gatilho.dataset.tratamento : null;
    if (preSelecionado) {
        const caixa = grupoTratamentos.querySelector('input[value="' + preSelecionado + '"]');
        if (caixa) caixa.checked = true;
    }

    modal.classList.add("aberto");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");

    /* No desktop o foco vai para o campo Nome. No celular, não —
       para o teclado não subir e cobrir o modal na hora que abre. */
    const telaPequena = window.matchMedia("(max-width: 720px)").matches;
    window.setTimeout(function () {
        if (telaPequena) {
            botaoFecharModal.focus();
        } else {
            campoNome.focus();
        }
    }, 260);
}

function fecharModal() {
    modal.classList.remove("aberto");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    limparAlerta();

    if (elementoQueAbriu && typeof elementoQueAbriu.focus === "function") {
        elementoQueAbriu.focus();
    }
    elementoQueAbriu = null;
}

/* Todos os botões com a classe js-abrir-modal abrem o modal */
document.querySelectorAll(".js-abrir-modal").forEach(function (botao) {
    botao.addEventListener("click", function (evento) {
        evento.preventDefault();
        abrirModal(botao);
    });
});

botaoFecharModal.addEventListener("click", fecharModal);

/* Clique fora da caixa fecha o modal */
modal.addEventListener("click", function (evento) {
    if (evento.target === modal) {
        fecharModal();
    }
});

/* ESC fecha o modal */
document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape" && modal.classList.contains("aberto")) {
        fecharModal();
    }
});

/* Prende o foco dentro do modal enquanto ele estiver aberto */
caixaModal.addEventListener("keydown", function (evento) {
    if (evento.key !== "Tab") return;

    const focaveis = caixaModal.querySelectorAll(
        'button, input, a[href], [tabindex]:not([tabindex="-1"])'
    );
    if (!focaveis.length) return;

    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];

    if (evento.shiftKey && document.activeElement === primeiro) {
        evento.preventDefault();
        ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primeiro.focus();
    }
});

/* O link da política dentro do modal fecha o modal antes de navegar */
document.getElementById("link-politica").addEventListener("click", function () {
    fecharModal();
});

/* Limpa o alerta assim que a pessoa corrige alguma coisa */
campoNome.addEventListener("input", limparAlerta);
grupoTratamentos.addEventListener("change", limparAlerta);

/* Enter no campo de nome já tenta continuar */
campoNome.addEventListener("keydown", function (evento) {
    if (evento.key === "Enter") {
        evento.preventDefault();
        botaoContinuar.click();
    }
});

/* =========================================================
   6. MONTAGEM DA MENSAGEM E ENVIO PARA O WHATSAPP
   ========================================================= */

/* Junta a lista no português correto:
   1 item  -> "A"
   2 itens -> "A e B"
   3 itens -> "A, B e C" */
function listarEmTexto(itens) {
    if (itens.length === 1) return itens[0];
    return itens.slice(0, -1).join(", ") + " e " + itens[itens.length - 1];
}

function abrirWhatsApp(nome, tratamentos, querAvaliacao) {
    let mensagem = "Olá, Camilla! Meu nome é " + nome + " e vim pelo site. ";

    if (tratamentos.length > 0) {
        mensagem += "Tenho interesse em conhecer mais sobre " + listarEmTexto(tratamentos) +
                    " e gostaria de agendar uma avaliação.";
    } else if (querAvaliacao) {
        mensagem += "Ainda não sei qual tratamento é o ideal para mim e gostaria de agendar uma avaliação.";
    }

    const url = "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(mensagem);

    /* window.open funciona no Android e no iPhone porque é chamado
       dentro do clique. Se o navegador bloquear, cai para o location. */
    const janela = window.open(url, "_blank");
    if (!janela) {
        window.location.href = url;
    }
}

botaoContinuar.addEventListener("click", function () {
    limparAlerta();

    /* 1. Validar o nome */
    const nome = campoNome.value.trim();
    if (nome.length < 2) {
        campoNome.classList.add("erro");
        mostrarAlerta("Digite seu nome para continuar.");
        campoNome.focus();
        return;
    }

    /* 2. Validar os tratamentos */
    const marcados = Array.from(
        grupoTratamentos.querySelectorAll('input[name="tratamento"]:checked')
    );

    if (marcados.length === 0) {
        grupoTratamentos.classList.add("erro");
        mostrarAlerta("Escolha pelo menos um tratamento de interesse.");
        return;
    }

    /* 3. Separar "Ainda não sei" do resto e montar a lista */
    let querAvaliacao = false;
    const tratamentos = [];

    marcados.forEach(function (item) {
        if (item.dataset.avaliacao === "true") {
            querAvaliacao = true;
            return;
        }
        tratamentos.push(item.dataset.mensagem || item.value);
    });

    /* 4. Gerar a mensagem e abrir o WhatsApp */
    abrirWhatsApp(nome, tratamentos, querAvaliacao);

    /* 5. Fecha o modal e limpa para o próximo uso */
    fecharModal();
    campoNome.value = "";
    marcados.forEach(function (item) { item.checked = false; });
});

/* =========================================================
   7. INICIALIZAÇÃO
   ========================================================= */
document.getElementById("ano-atual").textContent = new Date().getFullYear();
mostrarPagina(slugAtual(), false);
prepararReveal(document);
