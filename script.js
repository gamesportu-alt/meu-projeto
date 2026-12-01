
// SISTEMA DE ACESSO POR SENHA

const SENHA_ACESSO = "Meu_nome18";

const telaAcesso = document.getElementById("telaAcesso");
const conteudoApp = document.getElementById("conteudoApp");
const formAcesso = document.getElementById("formAcesso");
const senhaDigitada = document.getElementById("senhaDigitada");
const mensagemAcesso = document.getElementById("mensagemAcesso");

function liberarAcesso() {
    telaAcesso.classList.add("escondido");
    conteudoApp.classList.remove("escondido");
}

if (sessionStorage.getItem("acessoLiberado") === "sim") {
    liberarAcesso();
}

formAcesso.addEventListener("submit", function(event) {
    event.preventDefault();

    if (senhaDigitada.value === SENHA_ACESSO) {
        sessionStorage.setItem("acessoLiberado", "sim");
        mensagemAcesso.textContent = "";
        liberarAcesso();
    } else {
        mensagemAcesso.textContent = "Senha incorreta. Tente novamente.";
        senhaDigitada.value = "";
        senhaDigitada.focus();
    }
});


// ELEMENTOS DO HTML

const calendario = document.querySelector("#calendario");
const periodo = document.querySelector("#periodo");
const modal = document.querySelector("#modal");
const formulario = document.querySelector("#formAgendamento");

const dataEscolhida = document.querySelector("#dataEscolhida");
const campoData = document.querySelector("#data");
const campoHorario = document.querySelector("#horario");

const detalhes = document.querySelector("#detalhes");
const informacoesJogo = document.querySelector("#informacoesJogo");

const tituloModal = document.querySelector("#tituloModal");

const btnNovo = document.querySelector("#btnNovo");
const btnFechar = document.querySelector("#btnFechar");
const btnCancelar = document.querySelector("#btnCancelar");
const btnHoje = document.querySelector("#btnHoje");
const btnAnterior = document.querySelector("#btnAnterior");
const btnProximo = document.querySelector("#btnProximo");

const btnEditar = document.querySelector("#btnEditar");
const btnExcluir = document.querySelector("#btnExcluir");
const btnVoltarDetalhes = document.querySelector("#btnVoltarDetalhes");

const botoesVisao = document.querySelectorAll(".btn-visao");


// MÁSCARA AUTOMÁTICA DE TELEFONE

const campoTelefone = document.querySelector("#telefone");

campoTelefone.addEventListener("input", function() {

    let numero = this.value.replace(/\D/g, "");

    numero = numero.substring(0, 11);

    if (numero.length > 10) {

        numero = numero.replace(
            /^(\d{2})(\d{5})(\d{4}).*/,
            "($1) $2-$3"
        );

    } else if (numero.length > 6) {

        numero = numero.replace(
            /^(\d{2})(\d{4})(\d{0,4}).*/,
            "($1) $2-$3"
        );

    } else if (numero.length > 2) {

        numero = numero.replace(
            /^(\d{2})(\d{0,5})/,
            "($1) $2"
        );

    } else if (numero.length > 0) {

        numero = numero.replace(
            /^(\d*)/,
            "($1"
        );
    }

    this.value = numero;
});


// CONFIGURAÇÕES

const horarios = [];

for (let hora = 8; hora <= 22; hora++) {
    horarios.push(String(hora).padStart(2, "0") + ":00");
}


// DATA ATUAL

function dataLocal(data = new Date()) {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

let dataAtual = dataLocal();
let visualizacao = "week";
let agendamentoEditando = null;
let agendamentoSelecionado = null;


// CARREGAR AGENDAMENTOS

let agendamentos = JSON.parse(
    localStorage.getItem("agendamentos") || "[]"
);

function salvarDados() {
    localStorage.setItem(
        "agendamentos",
        JSON.stringify(agendamentos)
    );
}


// FUNÇÕES DE DATA

function converterData(texto) {
    const [ano, mes, dia] = texto.split("-").map(Number);

    return new Date(ano, mes - 1, dia);
}

function adicionarDias(data, quantidade) {
    const novaData = converterData(data);

    novaData.setDate(novaData.getDate() + quantidade);

    return dataLocal(novaData);
}

function inicioSemana(data) {
    const dia = converterData(data).getDay();

    const diferenca = dia === 0 ? -6 : 1 - dia;

    return adicionarDias(data, diferenca);
}

function formatarData(data) {
    return converterData(data).toLocaleDateString("pt-BR");
}


// ENCONTRAR AGENDAMENTO

function encontrarAgendamento(data, horario) {
    return agendamentos.find(item =>
        item.data === data &&
        item.horario === horario
    );
}


// CRIAR CALENDÁRIO

function renderizarCalendario() {
    if (visualizacao === "week") {
        renderizarSemana();
    } else {
        renderizarDia();
    }

    atualizarResumo();
}


// VISUALIZAÇÃO SEMANAL

function renderizarSemana() {
    calendario.innerHTML = "";

    const inicio = inicioSemana(dataAtual);

    const dias = [];

    for (let i = 0; i < 7; i++) {
        dias.push(adicionarDias(inicio, i));
    }

    periodo.textContent =
        `${formatarData(dias[0])} até ${formatarData(dias[6])}`;

    const grade = document.createElement("div");
    grade.className = "grade-semanal";

    const espaco = document.createElement("div");
    grade.appendChild(espaco);

    const nomesDias = [
        "DOM", "SEG", "TER", "QUA",
        "QUI", "SEX", "SÁB"
    ];

    dias.forEach(data => {
        const cabecalho = document.createElement("div");
        cabecalho.className = "cabecalho-dia";

        if (data === dataLocal()) {
            cabecalho.classList.add("hoje");
        }

        const diaSemana = converterData(data).getDay();

        cabecalho.textContent =
            `${nomesDias[diaSemana]} ${data.slice(8, 10)}`;

        grade.appendChild(cabecalho);
    });

    horarios.forEach(horario => {
        const label = document.createElement("div");
        label.className = "celula-horario hora-label";
        label.textContent = horario;

        grade.appendChild(label);

        dias.forEach(data => {
            const celula = document.createElement("div");
            celula.className = "celula-horario";

            const reserva = encontrarAgendamento(data, horario);

            if (reserva) {
                const botao = document.createElement("button");
                botao.className = "agendamento";

                const nome = document.createElement("strong");
                nome.textContent = reserva.responsavel;

                const quantidade = document.createElement("span");
                quantidade.textContent =
                    `${reserva.jogadores.length} jogadores`;

                botao.append(nome, quantidade);

                botao.addEventListener("click", () => {
                    abrirDetalhes(reserva);
                });

                celula.appendChild(botao);

            } else {
                const botao = document.createElement("button");
                botao.className = "vazio";
                botao.textContent = "+ Livre";

                botao.addEventListener("click", () => {
                    abrirFormulario(data, horario);
                });

                celula.appendChild(botao);
            }

            grade.appendChild(celula);
        });
    });

    calendario.appendChild(grade);
}


// VISUALIZAÇÃO DIÁRIA

function renderizarDia() {
    calendario.innerHTML = "";

    periodo.textContent = formatarData(dataAtual);

    const lista = document.createElement("div");
    lista.className = "lista-diaria";

    horarios.forEach(horario => {
        const item = document.createElement("div");
        item.className = "item-diario";

        const hora = document.createElement("div");
        hora.className = "hora-diaria";
        hora.textContent = horario;

        const conteudo = document.createElement("div");
        conteudo.className = "conteudo-diario";

        const reserva = encontrarAgendamento(dataAtual, horario);

        if (reserva) {
            conteudo.classList.add("ocupado");

            const botao = document.createElement("button");

            const nome = document.createElement("h3");
            nome.textContent = reserva.responsavel;

            const quantidade = document.createElement("p");
            quantidade.textContent =
                `${reserva.jogadores.length} jogadores agendados`;

            botao.append(nome, quantidade);

            botao.addEventListener("click", () => {
                abrirDetalhes(reserva);
            });

            conteudo.appendChild(botao);

        } else {
            const botao = document.createElement("button");

            botao.textContent = "+ Adicionar agendamento";

            botao.addEventListener("click", () => {
                abrirFormulario(dataAtual, horario);
            });

            conteudo.appendChild(botao);
        }

        item.append(hora, conteudo);
        lista.appendChild(item);
    });

    calendario.appendChild(lista);
}


// RESUMO DA AGENDA

function atualizarResumo() {
    const inicio = visualizacao === "week"
        ? inicioSemana(dataAtual)
        : dataAtual;

    const fim = visualizacao === "week"
        ? adicionarDias(inicio, 6)
        : dataAtual;

    const reservas = agendamentos.filter(item =>
        item.data >= inicio && item.data <= fim
    );

    const quantidadeJogadores = reservas.reduce(
        (total, item) => total + item.jogadores.length,
        0
    );

    document.querySelector("#totalAgendamentos").textContent =
        reservas.length;

    document.querySelector("#totalJogadores").textContent =
        quantidadeJogadores;
}


// ABRIR FORMULÁRIO

function abrirFormulario(data, horario, reserva = null) {
    formulario.reset();

    agendamentoEditando = reserva ? reserva.id : null;

    tituloModal.textContent = reserva
        ? "Editar agendamento"
        : "Novo agendamento";

    campoData.value = data;
    campoData.min = dataLocal();

    // PREENCHER HORÁRIOS DISPONÍVEIS

    campoHorario.innerHTML = "";

    horarios.forEach(h => {
        const reservaExistente = agendamentos.find(item =>
            item.data === data &&
            item.horario === h &&
            item.id !== agendamentoEditando
        );

        const opcao = document.createElement("option");

        opcao.value = h;
        opcao.textContent = reservaExistente
            ? `${h} - Ocupado`
            : h;

        opcao.disabled = Boolean(reservaExistente);

        campoHorario.appendChild(opcao);
    });

    campoHorario.value = horario;

    if (reserva) {
        document.querySelector("#responsavel").value =
            reserva.responsavel;

        campoTelefone.value = reserva.telefone;

        document.querySelector("#jogadores").value =
            reserva.jogadores.join("\n");
    }

    formulario.classList.remove("escondido");
    detalhes.classList.add("escondido");

    modal.classList.remove("escondido");
}


// SALVAR AGENDAMENTO

formulario.addEventListener("submit", function(event) {
    event.preventDefault();

    const data = campoData.value;
    const horario = campoHorario.value;

    if (data < dataLocal()) {
        alert("Escolha uma data válida.");
        return;
    }

    const jogadores = document.querySelector("#jogadores")
        .value
        .split("\n")
        .map(nome => nome.trim())
        .filter(nome => nome !== "");

    if (jogadores.length === 0) {
        alert("Informe pelo menos um jogador.");
        return;
    }

    const conflito = agendamentos.some(item =>
        item.data === data &&
        item.horario === horario &&
        item.id !== agendamentoEditando
    );

    if (conflito) {
        alert("Esse horário já está ocupado!");
        return;
    }

    const reserva = {
        id: agendamentoEditando || Date.now(),
        responsavel: document.querySelector("#responsavel").value.trim(),
        telefone: campoTelefone.value.trim(),
        data: data,
        horario: horario,
        jogadores: jogadores
    };

    if (agendamentoEditando) {
        const indice = agendamentos.findIndex(item =>
            item.id === agendamentoEditando
        );

        agendamentos[indice] = reserva;

    } else {
        agendamentos.push(reserva);
    }

    salvarDados();

    fecharModal();
    renderizarCalendario();

    alert("Agendamento salvo com sucesso!");
});


// VER DETALHES

function abrirDetalhes(reserva) {
    agendamentoSelecionado = reserva;

    formulario.classList.add("escondido");
    detalhes.classList.remove("escondido");

    tituloModal.textContent = "Detalhes do jogo";

    informacoesJogo.innerHTML = "";

    const campos = [
        ["Responsável", reserva.responsavel],
        ["Telefone", reserva.telefone || "Não informado"],
        ["Data", formatarData(reserva.data)],
        ["Horário", reserva.horario],
        ["Quantidade de jogadores", reserva.jogadores.length]
    ];

    campos.forEach(([titulo, valor]) => {
        const p = document.createElement("p");
        const strong = document.createElement("strong");

        strong.textContent = titulo + ": ";

        p.append(strong, document.createTextNode(valor));
        p.style.marginBottom = "10px";

        informacoesJogo.appendChild(p);
    });

    const tituloJogadores = document.createElement("h3");
    tituloJogadores.textContent = "Lista de jogadores";
    tituloJogadores.style.margin = "18px 0 10px";

    informacoesJogo.appendChild(tituloJogadores);

    reserva.jogadores.forEach(nome => {
        const p = document.createElement("p");
        p.textContent = "• " + nome;
        p.style.marginBottom = "7px";

        informacoesJogo.appendChild(p);
    });

    modal.classList.remove("escondido");
}


// EDITAR AGENDAMENTO

btnEditar.addEventListener("click", function() {
    const reserva = agendamentoSelecionado;

    abrirFormulario(
        reserva.data,
        reserva.horario,
        reserva
    );
});


// EXCLUIR AGENDAMENTO

btnExcluir.addEventListener("click", function() {
    const confirmar = confirm(
        "Deseja realmente excluir este agendamento?"
    );

    if (!confirmar) return;

    agendamentos = agendamentos.filter(item =>
        item.id !== agendamentoSelecionado.id
    );

    salvarDados();

    fecharModal();
    renderizarCalendario();
});


// FECHAR MODAL

function fecharModal() {
    modal.classList.add("escondido");
    formulario.classList.remove("escondido");
    detalhes.classList.add("escondido");

    agendamentoEditando = null;
    agendamentoSelecionado = null;
}

btnFechar.addEventListener("click", fecharModal);
btnCancelar.addEventListener("click", fecharModal);
btnVoltarDetalhes.addEventListener("click", fecharModal);


// NOVO AGENDAMENTO

btnNovo.addEventListener("click", function() {
    abrirFormulario(dataAtual, "08:00");
});


// MUDAR DATA

dataEscolhida.value = dataAtual;

dataEscolhida.addEventListener("change", function() {
    if (!this.value) return;

    dataAtual = this.value;

    renderizarCalendario();
});


// BOTÃO HOJE

btnHoje.addEventListener("click", function() {
    dataAtual = dataLocal();

    dataEscolhida.value = dataAtual;

    renderizarCalendario();
});


// SEMANA ANTERIOR

btnAnterior.addEventListener("click", function() {
    const quantidade = visualizacao === "week" ? -7 : -1;

    dataAtual = adicionarDias(dataAtual, quantidade);

    dataEscolhida.value = dataAtual;

    renderizarCalendario();
});


// PRÓXIMA SEMANA

btnProximo.addEventListener("click", function() {
    const quantidade = visualizacao === "week" ? 7 : 1;

    dataAtual = adicionarDias(dataAtual, quantidade);

    dataEscolhida.value = dataAtual;

    renderizarCalendario();
});


// ALTERNAR VISUALIZAÇÃO

botoesVisao.forEach(botao => {
    botao.addEventListener("click", function() {
        visualizacao = this.dataset.view;

        botoesVisao.forEach(item =>
            item.classList.remove("ativo")
        );

        this.classList.add("ativo");

        renderizarCalendario();
    });
});


// ATUALIZAR HORÁRIOS AO MUDAR A DATA

campoData.addEventListener("change", function() {
    const horarioAtual = campoHorario.value;

    const reservaAtual = agendamentoEditando
        ? agendamentos.find(item => item.id === agendamentoEditando)
        : null;

    abrirFormulario(
        campoData.value,
        horarioAtual || "08:00",
        reservaAtual
    );
});


// INICIAR SITE

renderizarCalendario();


// REGISTRAR SERVICE WORKER (PWA)

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js")
            .then(registro => {
                console.log(
                    "Bola da Vez: aplicativo preparado!",
                    registro
                );
            })
            .catch(erro => {
                console.error(
                    "Erro ao registrar o Service Worker:",
                    erro
                );
            });
    });
}
