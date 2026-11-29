(function () {
  const WA = window.KUZEY_WHATSAPP;
  const ai = new window.KuzeyAI();

  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  const widget = document.getElementById("widget");
  const launcher = document.getElementById("widgetLauncher");
  const panel = document.getElementById("widgetPanel");
  const closeButton = document.getElementById("widgetClose");
  const tabs = Array.from(document.querySelectorAll(".widget-tabs .tab"));
  const chatLog = document.getElementById("chatLog");
  const chatForm = document.getElementById("chatForm");
  const chatInput = document.getElementById("chatInput");
  const suggestionsBox = document.getElementById("chatSuggestions");
  const waOpen = document.getElementById("waOpen");
  const toast = document.getElementById("toast");
  const orderForm = document.getElementById("orderForm");
  const productSelect = document.getElementById("orderProduct");
  const formHint = document.getElementById("formHint");

  let toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
  }

  function waLink(message) {
    return message ? WA + "?text=" + encodeURIComponent(message) : WA;
  }

  function setPanel(open) {
    panel.classList.toggle("open", open);
    panel.setAttribute("aria-hidden", String(!open));
    launcher.setAttribute("aria-expanded", String(open));
    if (open) setTimeout(() => chatInput.focus(), 150);
  }

  function selectTab(name) {
    tabs.forEach(tab => {
      const active = tab.dataset.tab === name;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    document.getElementById("tab-ai").classList.toggle("active", name === "ai");
    document.getElementById("tab-wa").classList.toggle("active", name === "wa");
  }

  function addMessage(text, who, options) {
    const item = document.createElement("div");
    item.className = "msg msg-" + who;
    const body = document.createElement("span");
    body.textContent = text;
    item.appendChild(body);

    if (options && options.actions && options.actions.length) {
      const actions = document.createElement("div");
      actions.className = "msg-actions";
      options.actions.forEach(action => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = action.label;
        button.addEventListener("click", () => {
          if (action.type === "link") {
            window.open(action.value, "_blank", "noopener");
          } else if (action.type === "message") {
            sendChat(action.value);
          }
        });
        actions.appendChild(button);
      });
      item.appendChild(actions);
    }

    const meta = document.createElement("span");
    meta.className = "msg-meta";
    meta.textContent = who === "bot" ? "Kuzey Asistan" : "Siz";
    item.appendChild(meta);

    chatLog.appendChild(item);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function renderSuggestions(list) {
    suggestionsBox.innerHTML = "";
    (list || []).forEach(text => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = text;
      button.addEventListener("click", () => sendChat(text));
      suggestionsBox.appendChild(button);
    });
  }

  async function sendChat(text) {
    const cleaned = String(text || "").trim();
    if (!cleaned) return;
    addMessage(cleaned, "user");
    renderSuggestions([]);
    chatInput.value = "";

    const typing = document.createElement("div");
    typing.className = "typing";
    typing.textContent = "Yazıyor...";
    chatLog.appendChild(typing);
    chatLog.scrollTop = chatLog.scrollHeight;

    const result = await ai.respond(cleaned);
    typing.remove();
    addMessage(result.text, "bot", result);
    renderSuggestions(result.suggestions && result.suggestions.length ? result.suggestions : ai.getSuggestions());
  }

  menuToggle.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });

  mainNav.addEventListener("click", event => {
    if (event.target.tagName === "A") {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });

  launcher.addEventListener("click", () => setPanel(!panel.classList.contains("open")));
  closeButton.addEventListener("click", () => setPanel(false));

  tabs.forEach(tab => tab.addEventListener("click", () => selectTab(tab.dataset.tab)));

  chatForm.addEventListener("submit", event => {
    event.preventDefault();
    sendChat(chatInput.value);
  });

  document.getElementById("askAssistant").addEventListener("click", () => {
    setPanel(true);
    selectTab("ai");
    chatInput.focus();
  });

  document.querySelectorAll(".wa-quick button").forEach(button => {
    button.addEventListener("click", () => {
      waOpen.href = waLink(button.dataset.message);
      window.open(waOpen.href, "_blank", "noopener");
    });
  });

  document.querySelectorAll("[data-product]").forEach(button => {
    button.addEventListener("click", () => {
      productSelect.value = button.dataset.product;
      formHint.textContent = button.dataset.product + " seçildi. Bilgilerinizi doldurup WhatsApp'tan gönderin.";
      document.getElementById("order").scrollIntoView({ behavior: "smooth" });
    });
  });

  orderForm.addEventListener("submit", event => {
    event.preventDefault();
    const required = [document.getElementById("orderName"), document.getElementById("orderPhone"), productSelect];
    let valid = true;
    required.forEach(field => {
      field.classList.toggle("invalid", !field.value.trim());
      if (!field.value.trim()) valid = false;
    });

    if (!valid) {
      showToast("Lütfen ad soyad, telefon ve ürün alanlarını doldurun.");
      return;
    }

    const data = new FormData(orderForm);
    const message = [
      "Merhaba Kuzey Mobilya, sipariş / fiyat teklifi istiyorum.",
      "",
      "Ad Soyad: " + data.get("name"),
      "Telefon: " + data.get("phone"),
      "Ürün: " + data.get("product"),
      "Ölçü: " + (data.get("measure") || "Belirtilmedi"),
      "İl / İlçe: " + (data.get("location") || "Belirtilmedi"),
      "Notlar: " + (data.get("notes") || "Belirtilmedi")
    ].join("\n");

    window.open(waLink(message), "_blank", "noopener");
    showToast("Mesajınız hazırlandı. WhatsApp'ta gönderin.");
  });

  addMessage("Merhaba! Ben Kuzey Asistan. Fiyat, ölçü, malzeme ve sipariş süreci hakkında sorularınızı yanıtlayabilirim. İsterseniz teklif talebinizi de burada oluşturabiliriz.", "bot");
  renderSuggestions(ai.getSuggestions());
  ai.init();
})();
