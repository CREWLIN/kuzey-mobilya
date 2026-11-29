(function () {
  const PHONE = "905358864024";
  const WA_LINK = "https://wa.me/" + PHONE;

  function normalize(text) {
    return String(text || "")
      .toLocaleLowerCase("tr-TR")
      .replace(/ı/g, "i")
      .replace(/ş/g, "s")
      .replace(/ğ/g, "g")
      .replace(/ü/g, "u")
      .replace(/ö/g, "o")
      .replace(/ç/g, "c")
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  const PRODUCTS = [
    { id: "mutfak", words: ["mutfak", "mutfak dolabi", "kitchen"], label: "Mutfak Dolabı" },
    { id: "yatak", words: ["yatak odasi", "yatak", "gardirob", "vestiyer", "dolap"], label: "Yatak Odası" },
    { id: "oturma", words: ["oturma grubu", "koltuk", "kanape", "chester"], label: "Oturma Grubu" },
    { id: "yemek", words: ["yemek odasi", "yemek masasi", "masa", "sandalye"], label: "Yemek Odası" },
    { id: "banyo", words: ["banyo", "lavabo"], label: "Banyo Dolabı" }
  ];

  function findProduct(text) {
    const value = normalize(text);
    for (const product of PRODUCTS) {
      if (product.words.some(word => value.includes(word))) return product;
    }
    return null;
  }

  const INTENTS = [
    {
      id: "products",
      keys: ["hangi urunleri", "hangi ürünleri", "urunleri", "ürünleri", "ne yapıyorsunuz", "ne yapiyorsunuz", "yaptigniz", "yaptığınız", "hizmetleriniz", "hizmetler", "calisma alan", "çalışma alan"],
      answer: "Mutfak dolabı, yatak odası takımı, oturma grubu, yemek odası, vestiyer/gardırop ve banyo dolabı imal ediyoruz. Keşif, ölçü, tasarım, üretim ve montajı birlikte yürütüyoruz.",
      suggestions: ["Mutfak dolabı hakkında", "Fiyat nasıl belirlenir?", "Teklif sürecini başlat"]
    },
    {
      id: "greeting",
      keys: ["merhaba", "selam", "salam", "iyi gunler", "gunaydin", "iyi aksamlar", "nasilsın", "nasilsin", "selamlar"],
      answer: "Merhaba! Ben Kuzey Mobilya asistanıyım. Mutfak dolabı, yatak odası, oturma grubu ve diğer mobilyalarla ilgili sorularınızı yanıtlayabilir, teklif sürecinizi başlatabilirim. Ne arıyorsunuz?",
      suggestions: ["Mutfak dolabı fiyatı", "Hangi ürünleri yapıyorsunuz?", "Ölçü ve keşif nasıl?"]
    },
    {
      id: "catalog",
      keys: ["katalog", "resim", "fotograf", "foto", "model", "ornek", "örnek", "calismalariniz", "çalışmalarınız", "urunleri goster", "görseller"],
      answer: "Güncel model, renk ve fotoğraflarımızı WhatsApp üzerinden paylaşıyoruz. İlgilendiğiniz ürünü söylerseniz size uygun seçenekleri göndermemiz için mesaj hazırlayabilirim.",
      actions: [{ label: "Fotoğraf iste", type: "wa", value: "Merhaba, güncel ürün fotoğraflarınızı ve model seçeneklerinizi gönderebilir misiniz?" }]
    },
    {
      id: "price",
      keys: ["fiyat", "ne kadar", "kac para", "kaç para", "maliyet", "ucret", "ücret", "bütçe", "butce", "teklif almak", "teklif istiyorum", "parasi"],
      answer: "Fiyat; ölçü, malzeme, kapak tipi ve montaj kapsamına göre belirlenir. Kabaca kaç metre düşündüğünüzü ve ürünü paylaşırsanız size doğru yönlendirme yapabilirim; net teklif yerinde ölçü sonrası hazırlanır.",
      suggestions: ["3 metre mutfak dolabı", "Ölçü nasıl alınır?", "Teklif sürecini başlat"]
    },
    {
      id: "measurement",
      keys: ["ölçü", "olcu", "keşif", "kesif", "randevu", "gelin", "geldi", "yerinde", "metre", "m2", "metrekare"],
      answer: "Ölçü sürecinde mekânı yerinde inceliyor, kullanım ihtiyacınızı dinliyor ve buna göre plan çıkarıyoruz. Keşif ve ölçü ücretlendirmesi proje kapsamına göre değiştiğinden net bilgiyi ekibimizden alabilirsiniz. Randevu için mesaj bırakmanız yeterli.",
      actions: [{ label: "Randevu iste", type: "wa", value: "Merhaba, yerinde ölçü ve keşif için randevu almak istiyorum. Uygun gün ve saatleri paylaşabilir misiniz?" }]
    },
    {
      id: "duration",
      keys: ["sure", "süre", "kac gun", "kaç gün", "ne zaman", "teslim", "hazir", "hazır", "bitiş", "bitis", "montaj ne kadar"],
      answer: "İmalat ve montaj süresi ürünün kapsamına, seçilen malzemeye ve iş yoğunluğuna göre değişir. Ölçü ve tasarım onayından sonra size net bir takvim paylaşıyoruz.",
      suggestions: ["Keşif nasıl yapılır?", "Teklif sürecini başlat"]
    },
    {
      id: "material",
      keys: ["malzeme", "mdf", "sunta", "kalite", "kapak", "tezgah", "tezgâh", "ahsap", "ahşap", "dayanikli", "dayanıklı", "renk"],
      answer: "Malzeme, kapak rengi, tezgâh ve donanım seçeneklerini tasarım aşamasında birlikte belirliyoruz. Kullanım yoğunluğunuza göre uygun malzemeyi önermek için ölçü ve fotoğraf paylaşabilirsiniz.",
      actions: [{ label: "Malzeme seçeneklerini sor", type: "wa", value: "Merhaba, kullanabileceğiniz malzeme, kapak ve tezgâh seçenekleri hakkında bilgi almak istiyorum." }]
    },
    {
      id: "process",
      keys: ["nasil calisir", "nasıl çalışır", "surec", "süreç", "adim", "adım", "aşama", "asama", "isleyis", "işleyiş"],
      answer: "Sürecimiz dört adım: 1) Bize yazıp ihtiyacınızı paylaşırsınız, 2) Yerinde keşif ve ölçü yapılır, 3) Tasarım ve net teklif sunulur, 4) İmalat sonrası montaj ve teslim gerçekleşir.",
      suggestions: ["Teklif sürecini başlat", "Ölçü nasıl alınır?"]
    },
    {
      id: "area",
      keys: ["neredesiniz", "nerde", "adres", "bolge", "bölge", "hizmet alani", "hizmet alanı", "şube", "sube", "yeriniz"],
      answer: "Keşif, imalat ve montaj hizmetini bulunduğunuz konuma göre planlıyoruz. Konumunuzu WhatsApp'tan paylaşırsanız uygunluğu ve randevu seçeneklerini hemen kontrol edebiliriz.",
      actions: [{ label: "Konumu paylaş", type: "wa", value: "Merhaba, bulunduğum yeri paylaşmak istiyorum. Hizmet ve keşif randevusu için uygun musunuz?" }]
    },
    {
      id: "payment",
      keys: ["odeme", "ödeme", "kapora", "taksit", "kredi karti", "kredi kartı", "pesin", "peşin", "fatura"],
      answer: "Ödeme koşulları ve kapora oranı proje teklifinde net şekilde belirtilir. Sipariş öncesi tüm detayları yazılı olarak paylaşıyoruz.",
      actions: [{ label: "Ödeme detaylarını sor", type: "wa", value: "Merhaba, ödeme koşulları ve kapora detayları hakkında bilgi alabilir miyim?" }]
    },
    {
      id: "warranty",
      keys: ["garanti", "bozulur", "saglam", "sağlam", "hasar", "tamir", "servis", "uzun omur", "uzun ömür"],
      answer: "Kullanılan malzeme ve işçilik detayları teklifte açıkça yazılır. Ürününüzle ilgili sonradan oluşan bir sorunda WhatsApp'tan bize yazmanız yeterli; değerlendirip çözüm sunuyoruz.",
      suggestions: ["Malzeme seçenekleri", "Teklif sürecini başlat"]
    },
    {
      id: "reviews",
      keys: ["yorum", "referans", "puan", "guven", "güven", "musteri", "müşteri", "tavsiye", "facebook", "instagram"],
      answer: "Müşterilerimiz işçilik, malzeme kalitesi ve zamanında teslimat konusunda olumlu geri bildirimler paylaşıyor. Facebook sayfamızdaki gönderilerden ve Google değerlendirmelerinden örnekleri inceleyebilirsiniz.",
      actions: [{ label: "Facebook sayfasını aç", type: "link", value: "https://www.facebook.com/kuzeymobilyadevrek/#" }]
    },
    {
      id: "contact",
      keys: ["telefon", "numara", "ulas", "ulaş", "iletisim", "iletişim", "aramak", "aramak istiyorum", "kisi", "kişi"],
      answer: "Bize WhatsApp'tan 0535 886 40 24 numarasından ulaşabilirsiniz. Mesajınıza mesai saatleri içinde dönüş yapıyoruz.",
      actions: [{ label: "WhatsApp'ta aç", type: "wa", value: "" }]
    },
    {
      id: "thanks",
      keys: ["tesekkur", "teşekkür", "sagol", "sağol", "cok iyi", "çok iyi", "harika"],
      answer: "Rica ederim! Başka bir sorunuz olursa buradayım. Hazırsanız teklif sürecini birlikte başlatabiliriz.",
      suggestions: ["Teklif sürecini başlat", "Fiyat nasıl belirlenir?"]
    },
    {
      id: "human",
      keys: ["insan", "temsilci", "yetkili", "sikayet", "şikayet", "problem", "sorun", "yanlis", "yanlış"],
      answer: "Bu konuyu ekibimize aktarmam en doğrusu olur. Aşağıdaki butonla mesajınızı hazırlayıp doğrudan WhatsApp'tan gönderebilirsiniz.",
      actions: [{ label: "Ekibe yaz", type: "wa", value: "Merhaba, görüşmek istediğim bir konu var. Yardımcı olabilir misiniz?" }]
    },
    {
      id: "kitchen",
      keys: ["mutfak dolabi", "mutfak dolabı", "mutfak", "kitchen"],
      answer: "Mutfak dolaplarını ölçünüze göre tasarlıyoruz: alt dolaplar, üst dolaplar, tezgâh ve depolama çözümleri bir bütün olarak planlanır. Renk ve malzeme tercihinizi de siz belirlersiniz.",
      suggestions: ["Mutfak dolabı fiyatı", "Ölçü nasıl alınır?", "Teklif sürecini başlat"]
    },
    {
      id: "bedroom",
      keys: ["yatak odasi", "yatak odası", "yatak", "gardirob", "gardırop", "vestiyer"],
      answer: "Yatak odası çözümlerimizde gardırop, komodin ve başlık birlikte tasarlanır. İç düzeni, kullanım alışkanlığınıza göre planlıyoruz.",
      suggestions: ["Yatak odası fiyatı", "Teklif sürecini başlat"]
    },
    {
      id: "living",
      keys: ["oturma grubu", "koltuk", "kanape", "chester"],
      answer: "Oturma gruplarında iskelet yapısı, kumaş ve rahatlık birlikte değerlendirilir. Model ve kumaş seçeneklerini WhatsApp'tan gönderebiliriz.",
      actions: [{ label: "Model iste", type: "wa", value: "Merhaba, oturma grubu model ve kumaş seçeneklerini gönderebilir misiniz?" }]
    },
    {
      id: "dining",
      keys: ["yemek odasi", "yemek odası", "yemek masasi", "yemek masası", "sandalye"],
      answer: "Yemek odalarında masa, sandalye ve konsol uyumlu biçimde tasarlanır. Mekân ölçüsüne göre ideal yerleşimi birlikte planlıyoruz.",
      suggestions: ["Teklif sürecini başlat"]
    },
    {
      id: "bath",
      keys: ["banyo dolabi", "banyo dolabı", "banyo", "lavabo"],
      answer: "Banyo dolaplarında neme dayanıklı malzeme ve akıllı saklama çözümleri kullanıyoruz. Lavabo ve ayna birlikte değerlendirilebilir.",
      suggestions: ["Banyo dolabı fiyatı", "Teklif sürecini başlat"]
    }
  ];

  class KuzeyAI {
    constructor() {
      this.history = [];
      this.flow = null;
      this.serverAvailable = false;
    }

    async init() {
      if (location.protocol === "file:") return;
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3000);
        const response = await fetch("/api/ai/status", { signal: controller.signal });
        clearTimeout(timer);
        if (response.ok) {
          const data = await response.json();
          this.serverAvailable = !!data.available;
        }
      } catch (error) {
        this.serverAvailable = false;
      }
    }

    getSuggestions() {
      if (this.flow) return [];
      return ["Mutfak dolabı fiyatı", "Ölçü ve keşif", "Teklif sürecini başlat", "Ne kadar sürede hazır?"];
    }

    waAction(message) {
      const url = message ? WA_LINK + "?text=" + encodeURIComponent(message) : WA_LINK;
      return { label: "WhatsApp'tan yaz", type: "link", value: url };
    }

    matchIntent(text) {
      const value = normalize(text);
      let best = null;
      let bestScore = 0;
      for (const intent of INTENTS) {
        let score = 0;
        for (const key of intent.keys) {
          if (value.includes(normalize(key))) score += key.includes(" ") ? 2 : 1;
        }
        if (score > bestScore) {
          bestScore = score;
          best = intent;
        }
      }
      return bestScore > 0 ? best : null;
    }

    buildAnswer(text) {
      const value = normalize(text);
      const wantsOrder = /siparis|sipariş|vermek istiyorum|baslat|başlat|onayliyorum|onaylıyorum|devam et|devam|teklif al|teklif istiyorum/.test(value);

      if (this.flow) {
        return this.continueFlow(text, value);
      }

      if (wantsOrder) {
        this.flow = { step: "product", data: {} };
        return {
          text: "Harika, teklif sürecini başlatalım. Hangi ürün için teklif istiyorsunuz? (Mutfak dolabı, yatak odası, oturma grubu, yemek odası, vestiyer veya banyo dolabı)",
          suggestions: ["Mutfak dolabı", "Yatak odası", "Oturma grubu", "Banyo dolabı"]
        };
      }

      if (/kac metre|kaç metre|metre mutfak|3 metre|4 metre|5 metre/.test(value)) {
        const product = findProduct(text) || { label: "Ürününüz" };
        return {
          text: product.label + " için paylaştığınız ölçüyü not aldım. Net fiyat için malzeme ve yerinde ölçü gerekiyor; teklifinizi WhatsApp'tan hızlıca alabilirsiniz.",
          actions: [this.waAction("Merhaba, " + product.label + " için yaklaşık ölçüm: " + text + ". Fiyat teklifi alabilir miyim?")],
          suggestions: ["Ölçü nasıl alınır?", "Teklif sürecini başlat"]
        };
      }

      const priceIntent = INTENTS.find(item => item.id === "price");
      const hasPriceQuestion = priceIntent.keys.some(key => value.includes(normalize(key)));
      const intent = hasPriceQuestion ? priceIntent : this.matchIntent(text);
      if (intent) {
        return {
          text: typeof intent.answer === "function" ? intent.answer(text) : intent.answer,
          actions: intent.actions ? intent.actions.map(action => ({ ...action })) : [],
          suggestions: intent.suggestions ? [...intent.suggestions] : []
        };
      }

      return {
        text: "Bu soruyu size en doğru şekilde yanıtlamak için ekibimize danışmam gerekiyor. WhatsApp'tan yazarsanız hemen dönüş yaparım. İsterseniz teklif sürecini de burada başlatabiliriz.",
        actions: [this.waAction("Merhaba, bir sorum var: " + text)],
        suggestions: ["Teklif sürecini başlat", "Ürünleri öğren", "Fiyat nasıl belirlenir?"]
      };
    }

    continueFlow(text, value) {
      const flow = this.flow;

      if (flow.step === "product") {
        if (/vazgec|vazgeç|iptal|hayir|hayır/.test(value)) {
          this.flow = null;
          return { text: "Tamam, teklif sürecini iptal ettim. Başka bir sorunuz varsa sorabilirsiniz.", suggestions: this.getSuggestions() };
        }
        const product = findProduct(text);
        if (!product) {
          return { text: "Ürünü anlamadım. Mutfak dolabı, yatak odası, oturma grubu, yemek odası, vestiyer veya banyo dolabından hangisi?" };
        }
        flow.data.product = product.label;
        flow.step = "measure";
        return { text: product.label + " için not aldım. Yaklaşık ölçü veya metre bilgisi paylaşabilir misiniz? Bilmiyorsanız 'bilmiyorum' yazabilirsiniz.", suggestions: ["Bilmiyorum", "Yaklaşık 3 metre"] };
      }

      if (flow.step === "measure") {
        if (/bilmiyorum|bilmem|fikir yok|sonra/.test(value)) {
          flow.data.measure = "Ölçü sonrası belirlenecek";
        } else {
          flow.data.measure = text;
        }
        flow.step = "location";
        return { text: "Teşekkürler. Bulunduğunuz il veya ilçeyi paylaşabilir misiniz? (Keşif planlaması için)" };
      }

      if (flow.step === "location") {
        flow.data.location = text;
        flow.step = "contact";
        return { text: "Son olarak adınız ve telefon numaranızı yazarsanız mesajınızı hazırlayıp WhatsApp'tan gönderebiliriz." };
      }

      if (flow.step === "contact") {
        const phoneMatch = text.match(/(?:\+?90)?\s?\(?0?\d{3}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/);
        flow.data.contact = text;
        flow.data.phone = phoneMatch ? phoneMatch[0].trim() : "";
        const data = { ...flow.data };
        this.flow = null;
        const message = this.orderMessage(data);
        return {
          text: "Bilgileriniz hazır. Aşağıdaki butona basarak mesajınızı WhatsApp'tan ekibimize gönderebilirsiniz:",
          actions: [this.waAction(message)],
          suggestions: this.getSuggestions()
        };
      }

      this.flow = null;
      return { text: "Teklif sürecini yeniden başlatabiliriz.", suggestions: this.getSuggestions() };
    }

    orderMessage(data) {
      return [
        "Merhaba Kuzey Mobilya, teklif almak istiyorum.",
        "",
        "Ürün: " + (data.product || "Belirtilmedi"),
        "Ölçü: " + (data.measure || "Belirtilmedi"),
        "İl / İlçe: " + (data.location || "Belirtilmedi"),
        "Ad Soyad / Telefon: " + (data.contact || "Belirtilmedi")
      ].join("\n");
    }

    async respond(message) {
      const cleaned = String(message || "").trim();
      if (!cleaned) return { text: "Lütfen bir soru yazın." };

      this.history.push({ role: "user", content: cleaned });
      if (this.history.length > 12) this.history.shift();

      if (this.serverAvailable) {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 120000);
          const response = await fetch("/api/ai", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: cleaned, history: this.history.slice(0, -1) }),
            signal: controller.signal
          });
          clearTimeout(timer);
          if (response.ok) {
            const data = await response.json();
            if (data.reply) {
              this.history.push({ role: "assistant", content: data.reply });
              return { text: data.reply, actions: [this.waAction("Merhaba, " + cleaned)], suggestions: this.getSuggestions() };
            }
          }
          this.serverAvailable = false;
        } catch (error) {
          this.serverAvailable = false;
        }
      }

      const result = this.buildAnswer(cleaned);
      this.history.push({ role: "assistant", content: result.text });
      return result;
    }
  }

  window.KuzeyAI = KuzeyAI;
  window.KUZEY_WHATSAPP = WA_LINK;
})();
