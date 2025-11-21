document.addEventListener("DOMContentLoaded", function () {
  let textosUI = {};
  let humoresSelecionados = [];
  let tagsSelecionadas = [];

  // --- ELEMENTOS DO DOM ---
  let containerHumores = document.querySelector("#mood-container");
  let containerTags = document.querySelector("#tags-container");
  let campoNota = document.querySelector("#note");
  let botaoSalvar = document.querySelector("#save-button");
  let containerHistorico = document.querySelector("#history-container");
  let botaoLimparHistorico; // Será criado dinamicamente
  let botaoAlternarTema = document.querySelector("#theme-toggle");

  // --- FUNÇÕES DE RENDERIZAÇÃO ---

  // Popula os textos da UI
  function popularTextosUI(textos) {
    textosUI = textos; // Armazena para uso posterior (ex: alerts)

    // Seleciona cada elemento pelo ID e atribui o texto diretamente
    document.querySelector("#app-title").textContent = textos.title;
    document.querySelector("#app-subtitle").textContent = textos.subtitle;
    document.querySelector("#logout-button").textContent = textos.logoutButton;
    document.querySelector("#mood-section-title").textContent =
      textos.moodSectionTitle;
    document.querySelector("#mood-section-hint").textContent =
      textos.moodSectionHint;
    document.querySelector("#note-label").textContent = textos.noteSectionLabel;
    document.querySelector("#tags-label").textContent = textos.tagsSectionLabel;
    document.querySelector("#save-button").textContent = textos.saveButton;
    document.querySelector("#history-section-title").textContent =
      textos.historySectionTitle;
    campoNota.placeholder = textos.notePlaceholder || "";
  }
  // Adiciona o botão de limpar histórico dinamicamente
  function criarBotaoLimparHistorico() {
    document
      .querySelector("#history-section-title")
      .insertAdjacentHTML(
        "afterend",
        `<button id="clear-history-button" class="clear-history-btn" title="${
          textosUI.clearHistoryButtonTooltip || "Apagar todos os registros"
        }">${textosUI.clearHistoryButtonText || "Limpar Histórico"}</button>`
      );
  }

  // Cria os botões de humor
  function criarHumores(humores) {
    containerHumores.innerHTML = "";
    for (const humor of humores) {
      let label = document.createElement("label");
      label.className = "mood-btn";

      label.innerHTML = `
        <input type="checkbox" name="mood" value="${humor.descricao}">
        <span class="emoji">${humor.emoji}</span>
        <span class="mood-text">${humor.descricao}</span>
      `;
      label.querySelector("input").addEventListener("change", function () {
        selecionarHumor(label, humor);
      });
      containerHumores.appendChild(label);
    }
  }

  // Cria as tags
  function criarTags(tags) {
    containerTags.innerHTML = "";
    for (const tag of tags) {
      let button = document.createElement("button");
      button.className = "tag-chip";
      button.textContent = tag;
      button.addEventListener("click", function () {
        selecionarTag(button, tag);
      });
      containerTags.appendChild(button);
    }
  }

  // Renderiza o histórico de registros
  function renderizarHistorico(registros) {
    // Se não houver registros, exibe a mensagem de histórico vazio do data.json
    if (registros.length === 0) {
      containerHistorico.innerHTML = `<p>${textosUI.historyEmptyMessage}</p>`;
      containerHistorico.classList.add("history-card"); // Adiciona classe para estilização de "vazio"
      return;
    }

    containerHistorico.innerHTML = "";
    containerHistorico.classList.remove("history-card"); // Remove classe de "vazio"
    containerHistorico.classList.remove("card"); // Garante que o container não tenha estilo de card

    // Cria uma cópia e inverte para mostrar os mais recentes primeiro
    let registrosInvertidos = registros.slice().reverse();

    for (const registro of registrosInvertidos) {
      let card = document.createElement("div");
      card.className = "card history-entry-card";

      let dataRegistro = new Date(registro.date);
      let dataFormatada = dataRegistro.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      // Constrói o HTML das tags com um loop simples
      let tagsHTML = ""; // HTML para as tags
      for (const tag of registro.tags) {
        tagsHTML += `<span class="history-tag">${tag}</span>`;
      }

      let moodsHTML = "";
      for (let i = 0; i < registro.moods.length; i++) {
        // Mantido for com índice para adicionar " / "
        moodsHTML += `${registro.moods[i].emoji} ${registro.moods[i].descricao}`;
        if (i < registro.moods.length - 1) {
          moodsHTML += " / ";
        }
      }

      card.innerHTML = `
        <div class="history-entry-header">
          <span class="history-entry-mood">${moodsHTML}</span>
          <span class="history-entry-date">${dataFormatada}</span>
        </div>
        <p class="history-entry-note">${
          registro.note || "<i>Nenhuma nota adicionada.</i>"
        }</p>
      `;

      // Adiciona a linha de tags somente se houver alguma
      if (registro.tags.length > 0) {
        let tagsRow = document.createElement("div");
        tagsRow.className = "history-tags-row";
        tagsRow.innerHTML = tagsHTML;
        card.appendChild(tagsRow);
      }

      containerHistorico.appendChild(card);
    }
  }

  // Aplica o tema e salva no localStorage
  function aplicarTema(tema) {
    if (tema === "dark") {
      document.body.classList.add("dark-mode");
      botaoAlternarTema.textContent = "☀️";
    } else {
      document.body.classList.remove("dark-mode");
      botaoAlternarTema.textContent = "🌙";
    }
    localStorage.setItem("theme", tema);
  }

  // Alterna entre os temas
  function alternarTema() {
    if (localStorage.getItem("theme") === "dark") {
      aplicarTema("light");
    } else {
      aplicarTema("dark");
    }
  }

  // --- FUNÇÕES DE LÓGICA ---

  function selecionarHumor(label, humor) {
    label.classList.toggle("active");

    // Procura pelo humor na lista
    let index = humoresSelecionados.findIndex(
      (h) => h.descricao === humor.descricao
    );

    // Se encontrou, remove. Se não, adiciona.
    if (index > -1) {
      humoresSelecionados.splice(index, 1); // Remove da lista
    } else {
      humoresSelecionados.push(humor); // Adiciona à lista
    }
  }

  function selecionarTag(button, tag) {
    button.classList.toggle("active");
    let tagIndex = tagsSelecionadas.indexOf(tag);

    if (tagIndex > -1) {
      // Se a tag já está selecionada
      // Remove a tag da lista
      tagsSelecionadas.splice(tagIndex, 1);
    } else {
      // Se não existe, adiciona
      tagsSelecionadas.push(tag);
    }
  }

  function salvarRegistro() {
    // Função para salvar um novo registro
    if (humoresSelecionados.length === 0) {
      // Verifica se pelo menos um humor foi selecionado
      alert(textosUI.alertMessages.noMoodSelected);
      return;
    }

    let registro = {
      moods: humoresSelecionados,
      note: campoNota.value.trim(),
      tags: tagsSelecionadas,
      date: new Date().toISOString(),
    };

    // Carrega registros existentes, adiciona o novo e salva no localStorage
    let registrosSalvos =
      JSON.parse(localStorage.getItem("journalEntries")) || [];
    registrosSalvos.push(registro);
    localStorage.setItem("journalEntries", JSON.stringify(registrosSalvos));

    limparFormulario(); // Limpa o formulário após salvar
    // Atualiza o histórico na tela
    renderizarHistorico(registrosSalvos); // Renderiza o histórico atualizado
  }

  function limparFormulario() {
    // Função para resetar o formulário
    humoresSelecionados = [];
    tagsSelecionadas = [];
    campoNota.value = "";
    document
      .querySelectorAll(".mood-btn.active, .tag-chip.active")
      .forEach((el) => el.classList.remove("active"));
    document
      .querySelectorAll('.mood-btn input[type="checkbox"]')
      .forEach((checkbox) => (checkbox.checked = false));
  }

  function limparHistorico() {
    // Pede confirmação antes de apagar
    const confirmacao = confirm(textosUI.alertMessages.confirmClearHistory);
    if (confirmacao) {
      localStorage.removeItem("journalEntries");
      renderizarHistorico([]); // Atualiza a tela para mostrar que o histórico está vazio
      alert(textosUI.alertMessages.historyCleared);
    }
  }

  // --- INICIALIZAÇÃO ---

  // Função principal que inicia o aplicativo
  async function iniciarApp() {
    try {
      let response = await fetch("data.json");
      if (!response.ok) {
        throw new Error("Não foi possível carregar os dados.");
      }
      let data = await response.json();

      // Popula a UI e cria os elementos dinâmicos
      popularTextosUI(data.ui);
      criarHumores(data.humores);
      criarBotaoLimparHistorico();
      criarTags(data.tags);

      // Carrega o histórico salvo
      let registrosSalvos =
        JSON.parse(localStorage.getItem("journalEntries")) || [];
      renderizarHistorico(registrosSalvos);

      // Configura o tema (claro/escuro)
      let temaSalvo = localStorage.getItem("theme") || "light";
      aplicarTema(temaSalvo);

      // Seleciona o botão de limpar após criá-lo
      botaoLimparHistorico = document.querySelector("#clear-history-button");

      // Adiciona os eventos de clique
      botaoAlternarTema.addEventListener("click", alternarTema);
      botaoSalvar.addEventListener("click", salvarRegistro);
      botaoLimparHistorico.addEventListener("click", limparHistorico);
    } catch (error) {
      console.error("Erro na inicialização:", error);
      document.body.innerHTML =
        "<p>Ocorreu um erro ao carregar o aplicativo.</p>";
    }
  }

  // Inicia tudo
  iniciarApp();
});
