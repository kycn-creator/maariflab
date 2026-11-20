# Design System: MaarifLab — Türkiye Yüzyılı Maarif Modeli 2.5B Sanal Fen Laboratuvarı & Gözlem Simülasyonları

> **Referans Alınan 5 Tasarım Deposu (`.agents/skills/` altında tam dosyalarıyla kurulu):**
> 1. `pbakaus/impeccable` (`.agents/skills/impeccable/craft-floor.md`, `new-work.md`, `polish.md`, `bolder.md`)
> 2. `leonxlnx/taste-skill` (`.agents/skills/taste-skill/skills/taste-skill/SKILL.md` — `data-type="software"` mimarisi)
> 3. `anthropics/skills/frontend-design` (`.agents/skills/frontend-design/SKILL.md` — Anti-Slop kuralları)
> 4. `nextlevelbuilder/ui-ux-pro-max-skill` (`.agents/skills/ui-ux-pro-max/pro-rules.md`, `quick-reference.md`)
> 5. `voltagent/awesome-design-md` (`.agents/skills/awesome-design-md/README.md`)

---

## 1. Anti-Slop Tasarım Kararları (`frontend-design` & `impeccable/craft-floor.md`)
- **Yasaklanan AI Klişeleri Kaldırıldı:**
  - Sıcak krem/bej (`#F4F1EA`) arka plan terk edildi; yerine **Optik Koyu Obsidyen (`#0A0F1A`)** + **Laboratuvar Silika Grisi (`#F6F8FB`)** çift yüzey mimarisi kuruldu.
  - Başlıkların üzerindeki büyük harfli, harf aralıklı (`UPPERCASE letter-spacing`) *eyebrow/kicker* etiketleri tamamen kaldırıldı.
  - Başlıklarda tek kelimeyi italik/serif yapma klişesi kaldırıldı.
  - Kart içinde kart (*nested `.meta` kutuları*) kaldırıldı; formül telemetrileri doğrudan моно-satır (`sim-Telemetry`) olarak işlendi.
  - Arayüz butonlarındaki Unicode emojiler (`📓`, `🎛️`, `📱`) yerine **1.75px–1.9px özel çizim SVG ikonlar** kullanıldı.

## 2. Canlı Ürün Sahnesi (`taste-skill` — `data-type="software"`)
- **Hero İçi Canlı `app-frame` (`#heroCanvas`):** Sayfa açılır açılmaz sağ tarafta 60 FPS çalışan, sekmelerle (*Fizik: Eğik Atış*, *Kimya: 2p Orbitali*, *Biyoloji: Aksiyon Potansiyeli*) değiştirilebilen ve tıklanarak etkileşime girilebilen canlı simülasyon sahnesi yer alır.
- **Canlı Simülasyon Vitrin Kartları (`.mini-sim`):** 11. sınıf gözlem simülasyonu kartlarının üst kısmında statik görsel yerine gerçek zamanlı çalışan mini `<canvas>` önizlemeleri bulunur.
- **2×2 Laboratuvar Tezgâhı Matrisi (`.bench-grid`):** 9. sınıf deneyleri tek tip 3'lü kart dizilimi yerine yatay enstrüman satırları olarak yapılandırıldı.

## 3. Renk ve Tipografi Tokenları
- **Optik Sahne (Koyu Yüzey):** `--bg-dark: #0A0F1A`, `--bg-dark-elev: #111927`
- **Laboratuvar Katalog Yüzeyi (Açık Yüzey):** `--bg-light: #F6F8FB`, `--surface-card: #FFFFFF`
- **Vurgu Renkleri:**
  - Selçuklu / Optik Camgöbeği: `--turq: #0891B2`, `--turq-bright: #22D3EE`
  - Fizik Spektrumu: `--phys: #0284C7`
  - Kimya Amberi: `--chem: #D97706`
  - Biyoloji Zümrütü: `--bio: #059669`
- **Tipografi:**
  - Başlık: `Plus Jakarta Sans` (`700–800`, `-0.03em`)
  - Gövde: `Inter` (`400–600`)
  - Telemetri & Formül: `JetBrains Mono` (`font-variant-numeric: tabular-nums`)
