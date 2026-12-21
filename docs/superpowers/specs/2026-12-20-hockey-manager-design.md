# Hockey Manager (Desktop Offline Edition) — Design Specification

**Datum:** 2026-12-20  
**Stav:** Schváleno (Approved — Fáze 1 v realizaci)  
**Platforma:** Desktop Web App (Vite + React + TypeScript, Offline-first přes IndexedDB, připraveno pro Tauri `.exe` a budoucí mobilní/online rozšíření)

---

## 1. Záměr a vize produktu (Intent & Why)

Cílem je vytvořit moderní desktopový hokejový manažer s taktickou a kariérní hloubkou série *Football Manager*, kde profil každého hráče funguje jako **živá, vyvíjející se sběratelská karta** (ve stylu fyzických karet Upper Deck).

Hra řeší dvě mezery na trhu:
1. Klasické hokejové manažery jsou často jen suché tabulky bez vizuálního a sběratelského pouta k hráčům.
2. Kartičkové sportovní hry jsou naopak arkádové *Pay-to-Win* bez skutečné manažerské simulace a vývoje hráčů v čase.

Spojením **trenérské kariéry od mládeže přes farmu až do hlavní ligy a reprezentace** s **evolucí hráčských karet** vzniká silný osobní příběh: trenér vychová 17letého juniora se základní *Prospect* kartou, zažije s ním postup na farmu a o pár sezón později ho vede v 7. zápase finále nebo v národním dresu se zlatou *Playoff Hero / National Crest* kartou uloženou v trenérském albu.

Produkt je od prvního řádku kódu navržen tak, aby byl **100% právně čistý a připravený na budoucí komerční prodej a monetizaci** (žádné ochranné známky NHL/AHL, žádné 1:1 kopírování identity reálných sportovců, férový Freemium/Pro model bez Pay-to-Win).

---

## 2. Cíle, Non-Goals a Anti-Goals

### Cíle (Goals)
- **Plně hratelná offline Trenérská kariéra:** Plynulá cesta `Juniorka (16 týmů) → Farma (32 týmů) → Hlavní liga (32 týmů) + Reprezentace (16 zemí)`.
- **Mechanika „Zmrazeného profi světa“ během juniorky:** Dokud hráč trénuje v mládeži, hlavní liga i farmy stojí na startovní čáře (žádné stárnutí ani konce kariér hvězd). Profi svět se spouští v Sezóně 1 až v okamžiku přechodu trenéra na farmu, přičemž elitní junioři z jeho poslední mládežnické sezóny plynule přecházejí s ním do profi organizací.
- **Živé oboustranné sběratelské karty:** 3D otočná karta (přední sběratelská strana s 6 souhrnnými atributy, OVR, rolí, materiálovou vzácností a minimalistickým biometrickým radarem **nebo** stylizovaným hřbetem dresu se jménem a číslem ↔ zadní FM analytická strana s 24 detailními atributy, smlouvou, morálkou a kariérními statistikami) + trvalé speciální edice za milníky ukládané do **Trenérského alba**.
- **Kompletní oddělení simulačního jádra (`src/engine/`) od UI (`src/ui/`):** 0 % závislostí herní logiky na Reactu či DOMu.
- **Světlý futuristický minimalistický vizuál („Arctic Ceramic & Frosted Glass“):** Světlé prostorové plátno `#F4F6F9`, čisté keramické panely `#FFFFFF`, matné sklo (`backdrop-filter: blur(18px)`), ostrá typografie (`Space Grotesk` + `Plus Jakarta Sans` + `JetBrains Mono`) a jemný dynamický akcent aktuálního klubu.
- **Otevřený JSON Import/Export soupisek:** Možnost komunitního modování světa bez zásahu do kódu hry.
- **Dvojjazyčná `CZ + EN` (`i18n`) architektura od Fáze 1:** Primární jazyk vývoje je čeština (`cs`), ale veškeré UI texty, zkratky atributů na kartách (`BRU/STŘ` ↔ `SKT/SHT`), zprávy v Inboxu i šablony zápasového komentáře běží od prvního dne přes přepínatelnou lokalizační vrstvu (`src/i18n/`) připravenou pro mezinárodní komerční distribuci.

### Non-Goals (Mimo rozsah první verze / odložené moduly)
- **Režim „Vlastní sezóna / Sandbox“ (Přímý start v hlavní lize, Dream Team, Celoligový Fantasy Snake Draft):** V hlavním menu bude tato sekce viditelná, ale **prozatím uzamčená (`Zamčeno — ve vývoji`)**, dokud nebude plně vyladěna hlavní Trenérská kariéra. Datová architektura s ní však od začátku počítá.
- **Online multiplayer, účty a Cloud Save (Supabase/Firebase):** Přijdou na řadu až po dokončení a otestování kompletního offline desktopového cyklu.
- **Mobilní dotykové rozhraní a 3D zápasový engine:** Soustředíme se čistě na desktopové rozložení a přehledný 2D ptačí pohled na kluziště.

### Anti-Goals (Čemu se striktně vyhýbáme — co by znamenalo selhání)
- **Porušení IP nebo Right of Publicity:** Žádné názvy typu *Bruins / Rangers / Devils*, žádné kopírování reálných log/dresů a žádné 1:1 přepisování reálných soupisek NHL/AHL pouze se změněným jménem.
- **Generický „AI vzhled“ rozhraní:** Žádné tmavé neonové gradienty, žádné zářící stíny (`glow`), žádné emoji ani Unicode hvězdičky místo vektorových ikon/indikátorů a žádné kreslené/kresleně-karikované ani „voskové“ AI obličeje na kartách.
- **Pay-to-Win design:** Žádné mechaniky balíčků za peníze; vzácné karty vznikají výhradně skautingem, tréninkem a výkony na ledě.
- **Míchání simulační logiky do React komponent:** Žádné výpočty zápasů, růstu atributů nebo AI výměn uvnitř UI souborů.

---

## 3. Omezení a technická pravidla (Constraints)

1. **Technologický stack:**
   - **Build & UI:** Vite + React + TypeScript (strict mode) + Tailwind CSS.
   - **Stav v paměti:** Zustand (`src/store/`).
   - **Offline databáze:** IndexedDB přes `Dexie.js` (`src/db/`) — zvládne tisíce hráčů, desítky sezón statistik a historii zápasů bez limitu 5 MB `localStorage`.
   - **Drag & Drop formací:** `@dnd-kit/core` + `@dnd-kit/sortable`.
   - **Ikony a grafika:** `lucide-react` (jednotná tloušťka tahu `1.5px`–`1.75px`) + vlastní čisté SVG šablony pro dresy, loga, portréty a kluziště.
2. **Právní a obsahový standard (`legal-original-creation`):**
   - **Geografie:** 32 reálných severoamerických měst hlavní ligy + 32 reálných měst jejich farem + 16 měst juniorské ligy.
   - **Identita klubů:** 100% originální názvy klubů, originální názvy arén, vlastní dvou- až tříbarevné palety a procedurální/vektorové znaky. Makro-charakter trhu (velikost arény, tlak fanoušků, fáze týmu *Contender / Playoff / Rebuild*) je inspirován reálnou hokejovou ekonomikou.
   - **Hráčský svět:** Originálně generovaní hráči napříč **16 hokejovými zeměmi** (`CAN, USA, SWE, FIN, CZE, SVK, SUI, GER, LAT, DEN, AUT, NOR, FRA, KAZ, SLO, GBR`) s autentickými národními jmény a herními školami. Pro menší země generátor vytvoří doplňkový *International Pool* (hráči působící v Evropě mimo 32+32 severoamerických klubů), aby každá ze 16 reprezentací měla vždy minimálně 35–45 nominovatelných hráčů včetně 4+ brankářů.

---

## 4. Zvažované přístupy a zvolená cesta (Approaches)

Před návrhem jsme vyhodnotili tři cesty výstavby a struktury režimů:

1. **Přístup 1 — Kompletní datový svět hned + postupná aktivace hratelných vrstev v rámci Trenérské kariéry (ZVOLENO):**
   - Datový model a generátor od začátku vytvoří celou pyramidu (Juniorka 16 týmů, Farma 32 týmů, Hlavní liga 32 týmů, 16 národností), systém oboustranných karet a FM atributů.
   - Hratelnost se staví a odemyká přirozeně ve stejném pořadí, v jakém postupuje hráčova kariéra: nejdřív jádro + karty + Juniorka, poté přechod na Farmu a rozjezd simulace profi světa, následně Hlavní liga (platový strop, výměny, draft) a Reprezentace. Režim *Vlastní sezóna (Sandbox / Dream Team / Fantasy Draft)* zůstává v hlavním menu prozatím zamčený.
   - *Trade-off:* Vyžaduje pečlivý návrh databázového schématu hned v Kroku 1, ale kompletně eliminuje budoucí přepisování enginu a velmi rychle přinese první plně hratelnou sezónu v juniorce.

2. **Přístup 2 — Všechny ligy, reprezentace i 3 Sandbox módy hratelné najednou v prvním milníku (ZAMÍTNUTO):**
   - *Trade-off:* Obrovský počáteční rozsah (klubový platový strop, Waivers, reprezentační nominace i Snake Draft UI současně), který by o týdny oddálil první odehraný zápas a ztížil ladění balancu.

3. **Přístup 3 — Izolovaný vizuální prototyp bez databáze 32 týmů (ZAMÍTNUTO jako samostatná větev, začleněno jako Krok 1):**
   - *Trade-off:* Samotné nakódování karty na falešných datech bez reálného datového modelu by vedlo k dvojí práci. Místo toho je Design systém a komponenta karty přímo **Fází 1** nad finálním TypeScript modelem `Player`.

---

## 5. Detailní specifikace herních systémů

### 5.1 Kariérní postup a pravidlo „Zmrazeného profi světa“

| Stupeň kariéry | Soutěž | Počet týmů | Zápasy ZČ | Formát Play-off | Stav zbytku světa | Podmínka postupu dál |
|---|---|---|---|---|---|---|
| **1. Mládež (Prolog)** | Juniorská liga (U20) | 16 týmů (2 konf. × 8) | 40 zápasů | 8 týmů (série na 3 vítězné, Best-of-5) | **Hlavní liga i Farmy jsou ZMRAZENÉ** (žádné zápasy, žádné stárnutí profíků) | Postup s juniorským týmem do **Play-off** → nabídky z Farem |
| **2. Farma** | Farmářská liga | 32 týmů (4 divize × 8) | 72 zápasů | 16 týmů (série na 4 vítězné, Best-of-7) | ** AKTIVACE PROFI SVĚTA (Sezóna 1):** Běží všech 32 farem + 32 hlavních klubů + přesuny hráčů | Plnění cílů GM (play-off + rozvoj prospektů) → nabídky z Hlavní ligy |
| **3. Vrchol** | Hlavní liga | 32 týmů (2 konf., 4 divize × 8) | 82 zápasů | 16 týmů (4 kola Best-of-7 o Pohár) | Plná simulace celé pyramidy (Hlavní liga + Farmy + nově generované ročníky Juniorky pro Draft) | Boj o Pohár, dynastie, Síň slávy |
| **4. Národní tým** *(souběžná role)* | Mezinárodní turnaje | 16 národních týmů | Turnajový kalendář | 2 skupiny po 8 → Čtvrtfinále, Semifinále, Finále (na 1 vítězný zápas) | Běží ve vyhrazených oknech kalendáře profi sezóny | **2× po sobě min. Čtvrtfinále Play-off na Farmě** NEBO **angažmá v Hlavní lize** |

#### Přechod z Juniorky na Farmu a běh mládeže po rozmrazení — *Návrh architekta*
- Aby nevznikl kalendářní paradox (např. trenér stráví v juniorce 2 sezóny, zatímco profi hvězdy nezestárly), běží juniorská etapa jako **Mládežnická kapitola (Před-profi éra: Rok J1, případně J2...)** a teprve okamžikem podpisu na farmě startuje oficiální **Profi Sezóna 1 (Rok 1)**.
- Po odchodu trenéra na farmu se **16 juniorských klubů dál simuluje na pozadí** s každoročním přílivem 16letých nováčků. V datovém modelu hráče jsou odděleny `playingTeamId` (kde aktuálně hraje) a `proRightsTeamId` (která z 32 profi organizací vlastní jeho práva).
- Do každoročního Vstupního Draftu vstupují 18letí hráči (a nedraftovaní 19–20letí): profi klub na ně získá práva a může 18letého prospekta ještě 1–2 sezóny nechat dozrát v Juniorce, nebo ho od 19 let přesunout na svou Farmu / do Hlavní ligy. Tím je zaručeno, že i 16–17letí talenti, které hráč vedl v éře `J1`, nezmizí a za 1–2 sezóny přijdou do profi světa.
- Při prvním rozmrazení si mateřská organizace trenérovy nové farmy prioritně zajistí práva na 1–2 jeho klíčové dorazové svěřence z juniorky, aby trenér na farmě okamžitě pokračoval se známými kartami.
- **Kariérní stabilita a povýšení (*Návrh architekta*):** Hodnocení trenéra probíhá vždy po sezóně (žádný stav „bez angažmá“ s prázdnou obrazovkou uprostřed ročníku). Při postupu z Farmy do Hlavní ligy může trenéra povýšit jak přímo jeho **vlastní mateřský klub** (plynulé pokračování s vychovanými odchovanci), tak jiný klub Hlavní ligy s volným místem.

#### Vztah Farmy a Hlavní ligy během trénování na Farmě — *Návrh architekta*
- Dokud hráč trénuje **Farmu**, generální manažer (AI GM) mateřského hlavního klubu má pravomoc během sezóny povolat nejlepšího hráče z hráčovy farmy nahoru při zranění, nebo poslat hráče na rozehrání dolů (hráč dostane zprávu do Inboxu: *„GM povolal tvého 1. centra do prvního týmu!“*). To věrně simuluje realitu farmářského trenéra a zvyšuje výzvu.
- Jakmile se hráč stane trenérem/GM v **Hlavní lize**, přebírá plnou kontrolu nad přesuny mezi prvním týmem a svou farmou a nad GM ekonomikou v čistém „FM-lite“ modelu (*Návrh architekta*):
  - **Tvrdý platový strop (`Salary Cap`)** pro 23členný kádr Hlavní ligy + **oddělený provozní rozpočet klubu** (příjmy ze vstupenek a merchandisingu) určený na vylepšování 3 oblastí zázemí: *Aréna (kapacita/příjmy)*, *Tréninkové centrum (rychlost růstu mladých karet)* a *Skauting (přesnost odkrývání prospektů)*.
  - **Smlouvy a Waivers:** `Junior` smlouvy v mládeži, `2-Way` smlouvy (volný přesun mezi hlavním týmem a farmou bez zatížení stropu dole, standard pro nováčky a prospekty) a `1-Way` smlouvy (plný plat a povinnost projít 24h listinou nechráněných hráčů *Waivers* při poslání veterána na farmu). Hráči do 25 let po vypršení smlouvy zůstávají chráněni přednostním právem klubu (*RFA*), starší jdou 1. července na otevřený trh (*UFA*). Zranění hráči na `IR` uvolňují místo na soupisce.
  - **Výměny a Draft:** Výměny hráčů a draftových voleb (až na 3 sezóny dopředu) s AI manažery, vyvrcholené dnem *Trade Deadline*, po sezóně pak *Draft Lottery* a sedmikolový *Vstupní Draft*.

#### Kalendář Reprezentace
- **Světový šampionát (každoročně po skončení klubového Play-off):** Aby hra netrestala úspěšného klubového trenéra tím, že kvůli postupu v play-off přijde o mistrovství světa, navazuje Světový šampionát v herním kalendáři bezprostředně na vyvrcholení klubové sezóny (s kontextovým přepínačem *Klub ↔ Reprezentace* v horní liště). Pro nominaci 20 hráčů + 3 brankářů však platí realistické omezení únavy a zdravotního stavu hráčů po těžkém finálovém play-off, takže kostru tvoří hráči vyřazení dříve, opory z farem a hráči z evropského *International Poolu*.
- **Únorový Turnaj špiček (Best-on-Best, každou 4. profi sezónu — Sezóna 2, 6, 10...):** Hlavní liga se na 14 dní zastaví a nominovat lze absolutně všechny nejlepší hvězdy planety.
- Jakou reprezentaci může hráč vést: Po splnění podmínky dostane nabídku od **1–3 národních svazů** odpovídajících jeho aktuální trenérské reputaci a národnosti trenéra (začínající trenér z farmy dostane nabídku např. od své rodné země střední velikosti či černého koně typu SVK/SUI/GER/LAT/CZE, elitní trenér hlavní ligy dostává nabídky i od CAN/USA/SWE/FIN).

#### Aktivní trénink karet a předsezónní Tryout kemp (Juniorka & Farma)
- **Individuální trénink na kartě hráče:** Na zadní (FM) straně karty lze každému svěřenci nastavit aktivní **tréninkové zaměření** (např. *Bruslení*, *Střelba*, *Přihrávka*, *Obrana*, *Fyzika*, *Hokejové IQ* nebo postupné **přeučení na novou herní roli** `Sniper` / `Two-Way` / `Playmaker`).
- **Týmový režim týdne:** V kalendáři trenér volí mezi *Intenzivním tréninkem* (rychlejší růst atributů mladých karet, vyšší únava), *Vyváženým režimem* a *Regenerací* (dobití kondice před klíčovými zápasy a play-off).
- **Předsezónní U16 Tryout kemp v Juniorce:** Před startem každé juniorské sezóny dostane trenér pozvánku na kemp 10–12 šestnáctiletých kandidátů (s částečně odkrytými atributy a odhadem potenciálu) a sám si z nich vybere **4–5 nováčků (`PROSPECT` karet)**, které zařadí do svého juniorského kádru.

---

### 5.2 Datový model hráče a Sběratelské karty

#### A. 24 detailních FM atributů (stupnice `1–99`) → 6 atributů karty + OVR

**Hráči v poli (Skaters — 24 atributů v 6 skupinách po 4):**
1. **BRU (Bruslení):** Rychlost (*Speed*), Zrychlení (*Acceleration*), Obratnost (*Agility*), Rovnováha (*Balance*).
2. **STŘ (Střela):** Střela zápěstím (*Wrist Shot*), Příklep (*Slap Shot*), Přesnost střelby (*Accuracy*), Zakončení/Dorážky (*Finishing*).
3. **PŘI (Přihrávka & Technika):** Přihrávka (*Passing*), Kontrola puku (*Puck Control*), Kličkování (*Deking*), Vhazování (*Faceoffs* — započítáváno do detailů a u centrů do OVR).
4. **OBR (Obrana):** Odebírání puku (*Stick Checking*), Blokování střel (*Shot Blocking*), Bránění prostoru (*Defensive Positioning*), Hra v oslabení (*PK Awareness*).
5. **FYZ (Fyzika):** Síla (*Strength*), Hity/Důraz (*Body Checking*), Výdrž (*Stamina*), Odolnost vůči zranění (*Durability*).
6. **IQ (Hokejové IQ):** Ofenzivní čtení hry (*Offensive Awareness*), Rozhodování (*Poise / Composure*), Disciplína (*Discipline*), Vůdcovství/Pracovitost (*Work Rate & Leadership*).

**Brankáři (Goalies — 18 specifických + 6 fyzických/mentálních atributů → 6 atributů karty):**
1. **REF (Reflexy):** Lapačka, Vyrážečka, Spodní krytí (betony), Reakce na teče.
2. **POZ (Poziční hra):** Úhly, Hloubka v brankovišti, Čtení přihrávek napříč pásmem.
3. **KRO (Kontrola dorážek):** Tlumení střel (*Rebound Control*), Přikrytí puku.
4. **POH (Pohyb):** Postranní přesun (*Lateral Movement*), Zotavení po zákroku (*Recovery*), Obratnost, Rovnováha.
5. **ROZ (Rozehrávka):** Hra holí za brankou, Přesnost rozehrávky.
6. **KLID (Mentální odolnost):** Soustředění pod tlakem (*Poise*), Konzistence, Výdrž, Odolnost.

**Výpočet OVR:** Vážený průměr detailních atributů podle primární pozice a herní role (např. *Defensive Defenseman* má vysokou váhu na Poziční obranu, Blokování a Sílu, takže může mít zasloužené OVR 85 i se slabší střelou).

#### B. Herní role a Chemie formací
- **Útočníci (`LW`, `C`, `RW`):**
  - `SNP` (Sniper — zakončovatel),
  - `PLM` (Playmaker — tvůrce hry),
  - `PWF` (Power Forward — důraz před brankou a u mantinelu),
  - `TWF` (Two-Way Forward — obousměrný univerzál),
  - `GRN` (Grinder — černá práce, napadání, oslabení).
- **Obránci (`LD`, `RD`):**
  - `OFD` (Offensive D — podpora útoku a přesilovek),
  - `TWD` (Two-Way D — vyvážený obránce),
  - `DFD` (Defensive D — čistič brankoviště a oslabení).
- **Brankáři (`G`):** `HYB` (Hybrid), `BTF` (Butterfly), `ATH` (Athletic/Reflex).

**Pravidla chemie lajny (škála `-5` až `+5`):**
- **Útok:** Ideální trojúhelník `PLM + SNP + PWF` nebo `PLM + SNP + TWF` = **`+4` až `+5`** (bonus k šancím a přesnosti v simulaci). Dva stejné jednorozměrné typy (`2× SNP`) = `0`, tři stejní (`3× SNP` bez nahrávače nebo `3× GRN` v 1. lajně/přesilovce) = **`-3`**. Checkovací 4. lajna (`GRN + TWF + GRN`) dostává bonus k defenzivnímu tlaku a úspoře energie top lajn.
- **Obrana:** `OFD + DFD` nebo `TWD + TWD` = **`+4`**, zatímco `OFD + OFD` = **`-3`** do defenzivní stability (propadání do brejků).
- **Pozice a držení hole:** Hráč mimo svou přirozenou pozici má postih; na přesilovce (PP) dává opačné držení hole na křídle/modré (*one-timer setup*) drobný taktický bonus.

#### C. Vizuální anatomie karty, vzácnosti a Evoluce („Arctic Ceramic Slab“)
- **Přední strana:**
  - Poměr stran fyzické karty `5 : 7` se zaoblením `18px`, tenkým `1px` okrajem, měkkým prostorovým stínem a jemným světelným odleskem sledujícím kurzor.
  - Horní pás: Velké `Space Grotesk` OVR (`42px`), kompaktní pilulka `POZ · ROLE`, minimalistická SVG vlajka s kódem země, štítek edice a čistý sériový kód (`J01 · 088` bez dvojitých lomítek).
  - Středová vizuální komora (**obě varianty trvale zachované s živým přepínačem v rozhraní**):
    1. **Biometrický radar & typografie:** Přesný 6-osý SVG polygon 6 hlavních atributů nad ultra-jemnou mřížkou a jemným číslem dresu na pozadí.
    2. **Minimalistický dres (hřbet):** Architektonicky čistý vektorový střih dresu s klubovým lemováním, jmenovkou a velkým číslem (žádné kreslené obličeje).
  - Spodní blok: Jméno a příjmení (`Space Grotesk` bez agresivního verzálkového křiku), název klubu / číslo / věk a minimalistický 6-sloupcový telemetrický proužek v `JetBrains Mono` (hodnoty `85+` zvýrazněny tenkým `2px` akcentovým proužkem).
- **Zadní strana (3D otočení o `180°` za `560ms`):**
  - Čistý světlý keramický povrch (`#FFFFFF → #F8FAFC`), tenké `3px` progres bary pro detailní atributy, 5-kapsulový ukazatel potenciálu + číselný strop (`86–91`), parametry smlouvy, morálka, kondice a sezónní statistiky.
- **Stupně materiálové vzácnosti (automatická evoluce s růstem OVR):**
  1. `PROSPECT` (U20 / nováčci): Matná sněhová keramika (`#FFFFFF → #F8FCFF`, nebesky modrý akcent `#0284C7`).
  2. `STANDARD` (OVR < 80): Perlový hliník (`#FFFFFF → #F1F5F9`, břidlicový akcent `#475569`).
  3. `IMPACT` (OVR 80–85): Ledovcový akryl (`#F0F9FF → #EEF2FF`, kobaltový akcent `#2563EB`).
  4. `ELITE` (OVR 86+): Broušený šampaňský titan (`#FFFFFF → #FEFCE8`, teplý titanový akcent `#CA8A04` s jemným perleťovým odleskem).
  5. `PLAYOFF_HERO` (milník play-off): Prizmatický růžový křemen (`#FFF1F2 → #FFE4E6`, karmínový akcent `#E11D48`).
  6. `NATIONAL_CREST` (reprezentace): Národní keramika (`#EFF6FF → #FEF2F2`, modro-červený akcent).
- **Speciální pamětní edice a fungování Trenérského alba (*Návrh architekta*):**
  - `JUNIOR_CHAMPION` (titul v juniorce pod tvým vedením — uloží pamětní kartu MVP a vítězný set klíčové pětky/brankáře),
  - `CALL_UP_GRADUATE` (tvůj bývalý odchovanec z juniorky či farmy odehraje první zápas v Hlavní lize — i pokud se tak stane v jiném klubu),
  - `PLAYOFF_HERO` (MVP play-off nebo vítězný gól v rozhodujícím zápase série pod tvým vedením),
  - `AWARD_WINNER` (individuální trofej sezóny tvého hráče či odchovance),
  - `CLUB_LEGEND` (500+ zápasů za tvůj klub),
  - `NATIONAL_CREST` (medaile nebo All-Star tým tvého svěřence na reprezentačním turnaji).
  - **Snapshoty + Odznaky:** Do Trenérského alba se ukládá **zamrznutý historický snapshot karty** z okamžiku milníku (tehdejší OVR, věk, dres a statistiky — u jednoho odchovance tak lze v albu vidět vedle sebe jeho juniorskou kartu `68 OVR` i pozdější finálovou `89 OVR`), zatímco hráčova aktivní živá karta v sestavě nese základní rám podle aktuálního OVR doplněný o prestižní pečeť získaných edic.
- **Skauting a viditelnost karet (*Návrh architekta*):** Hráči v dospělých ligách a ve tvém vlastním týmu mají plně viditelné aktuální OVR i atributy (skauting u nich zpřesňuje pouze strop budoucího potenciálu). Cizí junioři v draftovém ročníku a neznámí hráči z mezinárodního poolu mají detailní atributy a potenciál zobrazené jako interval (např. `STŘ 68–78`, potenciál `★★☆–★★★★`), který se postupně odkrývá sledováním jejich zápasů a úrovní tvého skautingu.

---

### 5.3 Zápasový engine a simulace

- **Jádro simulace (`src/engine/simulation/`):**
  - Diskrétní událostní simulátor po střídáních / minutách (60 minut + prodloužení 3 na 3 v ZČ / 5 na 5 do rozhodnutí v Play-off + nájezdy v ZČ).
  - Zohledňuje: aktuální dvojici formací na ledě, jejich chemii, únavu (stamina klesá s délkou střídání a vysokým napadáním), domácí prostředí, taktické nastavení trenéra a výkon brankáře.
  - Generuje kompletní boxscore: Góly, 1. a 2. asistence, střely na branku (SOG), bloky, hity, vhazování, `+/-`, trestné minuty (PIM), přesilovkové góly, čas na ledě (TOI) a hodnocení zápasu (`1.0–10.0`).
- **Režimy odehrání zápasu hráčova týmu:**
  1. **Živý 2D Zápas (Matchday):** Ptačí 2D pohled na kluziště (plynulá vizualizace klíčových akcí a pohybu pěti hráčů s čísly + brankářů v klubových barvách), živý komentář událostí, statistiky po třetinách, rychlost `1× / 2× / 4× / Pouze šance` a **aktivní koučování na střídačce**:
     - Taktika napadání (*Zatažená obrana / Vyvážená / Agresivní forechecking*),
     - Ruční poslání vybrané lajny na led (nebo automatické střídání podle únavy),
     - Oddechový čas (*Timeout* — zklidnění týmu po inkasovaných gólech a dobití energie 1. lajny),
     - Odvolání brankáře (*Pull Goalie* — hra v šesti).
  2. **Rychlá simulace po třetinách / Okamžitý výsledek:** Kdykoliv lze přeskočit do konce třetiny nebo celého zápasu (např. při přípravě nebo rozhodnutém stavu), přičemž výpočet proběhne úplně stejným enginem na pozadí.
- **Ostatní zápasy ligy:** Simulují se na pozadí stejným matematickým jádrem ve zrychleném dávkovém režimu při kliknutí na *Další den*, takže statistiky AI týmů 100% odpovídají statistikám hráčova týmu.

---

### 5.4 Desktopové UI a Design Systém („Arctic Ceramic & Frosted Glass“)

#### Barevné tokeny (Light-First)
- `--bg-canvas`: `#F4F6F9` (světlý ledový podklad s jemným denním přechodem z `#FFFFFF`)
- `--bg-surface`: `#FFFFFF` (čisté keramické panely s měkkým stínem a `border-radius: 14px`)
- `--bg-subtle`: `#F8FAFC` / `--bg-muted`: `#F1F5F9` (hlavičky tabulek, neaktivní přepínače)
- `--border-hairline`: `#E2E8F0` (`1px` jemná oddělovací linka)
- `--ink-primary`: `#0F172A` (hlavní text a primární CTA tlačítka)
- `--ink-secondary`: `#475569` / `--ink-muted`: `#64748B` (sekundární popisky s kontrastem `>= 4.5:1`)
- `--accent-club-primary`: Dynamický klubový akcent používaný střídmě (`8–16 %` nádech, `2–3px` akcenty, aktivní ikony, radar a proužky atributů).

#### Typografie
- **Display & Karty:** `Space Grotesk` (500, 600, 700, tracking `-0.03em`) — nadpisy, OVR, čísla dresů, jména na kartách.
- **UI & Texty:** `Plus Jakarta Sans` (400, 500, 600, 700) — navigace, zprávy v Inboxu, popisky.
- **Data & Čísla:** `JetBrains Mono` (500, 600) s `font-variant-numeric: tabular-nums` — tabulky, atributy, platový strop, časomíra.

#### Pevné 3zónové rozložení obrazovky (Desktop `1280px+`)
1. **Horní kontextová lišta (floating frosted panel):** Znak a název tvého týmu s jemným klubovým akcentem, aktuální bilance, datum a čisté tmavé akční tlačítko **`Hrát zápas` / `Pokračovat`**.
2. **Levý postranní panel (`208px`):** Profil trenéra s 5-kapsulovým ukazatelem reputace, navigace s `1.5px` vektorovými ikonami (`lucide-react`) a týdenní přepínač tréninku.
3. **Hlavní pracovní plocha (Split-View):** Na obrazovce *Kádr* vlevo vzdušná analytická tabulka a vpravo ukotvený inspektor s velkou interaktivní sběratelskou kartou.

---

## 6. Architektura složek

```text
src/
├── engine/                     # ČISTÝ TYPESCRIPT (0% React, 0% DOM)
│   ├── types/                  # Player, Attributes, CardEdition, Team, LeagueTier, Match, CareerState
│   ├── attributes/             # Výpočet OVR, 6 atributů karty, potenciálu a váhování podle rolí
│   ├── generators/             # Generátor světa (16 JR + 32 FARM + 32 PRO + 16 NÁRODŮ), rozpisů a draftů
│   ├── chemistry/              # Výpočet chemie útoků, obranných párů a přesilovek
│   ├── simulation/             # Událostní zápasový engine + AI koučování + dávková simulace kola
│   ├── progression/            # Trénink, stárnutí, změny OVR, odemykání pamětních edic karet
│   ├── career/                 # Pravidla reputace, přechod Juniorka -> Farma (rozmrazení světa) -> Liga -> Repre
│   └── ai/                     # AI GM (sestavy, přesuny farma/první tým, výměny, kontrakty)
├── i18n/                       # LOKALIZACE (CZ + EN slovníky a šablony komentáře od Fáze 1)
│   ├── cs.ts                   # Kompletní česká terminologie, zkratky karet (BRU, STŘ...) a šablony
│   ├── en.ts                   # Kompletní anglická terminologie (SKT, SHT...) pro globální trh
│   └── index.ts                # Typově bezpečný překladový helper (čistý TS, použitelný i z enginu/UI)
├── data/                       # STATICKÁ DATA & MODDING
│   ├── citiesAndClubs.ts       # 16 JR klubů, 32 PRO měst + 32 FARM měst, originální názvy, arény, barvy
│   ├── nations16.ts            # 16 hokejových zemí, jmenné databáze a váhy herních archetypů
│   └── rosterImporter.ts       # Validace, Export a Import celé databáze světa do/z .json
├── db/                         # OFFLINE PERSISTENCE (Dexie.js / IndexedDB)
│   ├── schema.ts               # Tabulky: saves, teams, players, matches, seasonHistory, coachAlbum
│   └── repository.ts           # Atomické ukládání dne, načítání kariéry, správa více save slotů
├── store/                      # STAV APLIKACE (Zustand)
│   └── gameStore.ts            # Aktivní kariéra v paměti, akce UI volající engine a ukládající do Dexie
└── ui/                         # DESKTOPOVÉ ROZHRANÍ (React + Tailwind)
    ├── theme/                  # CSS proměnné Arctic Ceramic & Frosted Glass, fonty, klubový akcent
    ├── layout/                 # MainShell (Floating TopBar + Left Rail + SplitWorkspace)
    ├── cards/                  # PlayerCard (Front, Back, 3D Flip, MaterialSlab, RadarCenterpiece / MinimalistJersey)
    ├── match2d/                # Rink2DCanvas (2D ptačí pohled, pohyb puků/hráčů), LiveBenchControls
    ├── components/             # DataGrid (tabular-nums), ChemistryBadge, LineupSlot
    └── pages/                  # MainMenu (Kariéra + zamčená Vlastní sezóna), NewCoachSetup, Inbox,
                                # SquadPage, LineupPage, MatchdayPage, StandingsPage, AlbumPage, EditorPage
```

---

## 7. Postup realizace krok za krokem (6 uzavřených fází)

Projekt budeme stavět postupně po **šesti plně funkčních milnících**, přičemž každý milník půjde okamžitě spustit, otestovat a vizuálně zkontrolovat:

### Fáze 1: Základ projektu, `i18n (CZ/EN)`, Design Systém „Arctic Ceramic“ a Sběratelská karta
- Inicializace Vite + React + TypeScript + Tailwind CSS, nastavení `i18n` vrstvy (`cs` + `en`), načtení fontů (`Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`) a nastavení světlých CSS tokenů.
- Implementace typů `Player`, 24 detailních atributů, přepočtu na 6 hlavních atributů karty + OVR, tréninkového zaměření a systému materiálových vzácností (`Prospect` až `National Crest`).
- Vytvoření minimalistické 3D sběratelské karty (biometrický radar / minimalistický dres, kurzorový světelný odlesk, 3D otočení, nastavení tréninku na zadní straně).

### Fáze 2: Generátor hokejového světa, IndexedDB a Hlavní menu + Start kariéry
- Statická data: 16 juniorských klubů, 32 hlavních klubů + 32 farem (originální názvy, arény, barvy) a jmenné/archetypové databáze pro 16 hokejových národů.
- Generátor světa (vytvoření startovní databáze všech lig + stav *„Profi svět zmrazen“* během juniorky) + **JSON Export/Import & základní Editor názvů**.
- `Dexie.js` (IndexedDB) ukládání/načítání pozic.
- **Hlavní menu:** Aktivní **Trenérská kariéra (Od mládeže)** + viditelná, uzamčená položka **Vlastní sezóna / Sandbox 🔒** + obrazovka tvorby trenéra a výběru juniorského týmu + 3zónový desktopový FM layout.

### Fáze 3: Kádr, Aktivní trénink, Formace (Drag & Drop), Chemie a Trenérské Album
- Obrazovka **Kádr & Trénink**: rychlá analytická tabulka hráčů s filtry vlevo + ukotvená interaktivní sběratelská karta s nastavením individuálního tréninku a přeučení role vpravo + týmový režim týdne (*Trénink / Regenerace*).
- Obrazovka **Formace & Taktika** (`@dnd-kit`): přetahování karet do 4 útoků, 3 obran, brankářů, přesilovek (PP) a oslabení (PK) + živý výpočet chemie podle rolí a taktické pokyny týmu.
- Obrazovka **Trenérské Album**: sbírka historických snapshotů pamětních karet a milníků tvých svěřenců a odchovanců.

### Fáze 4: Tryout kemp, Kalendář, 2D Zápasový engine a První hratelná sezóna v Juniorce
- Předsezónní **U16 Tryout kemp** (výběr 4–5 nováčků z kandidátů do juniorky), generátor rozpisu 40 zápasů juniorky, posun času po dnech, Inbox se zprávami, ligová tabulka a kanadské bodování.
- **Zápasový den (Matchday):** Událostní simulační engine + 2D kluziště shora s pohybem pětic, komentářem, statistikami, přepínáním rychlosti (`1×/2×/4×/Rychlá simulace`) a koučováním ze střídačky (střídání lajn, intenzita napadání, timeout, odvolání brankáře).
- Play-off pavouk juniorky, vyhodnocení sezóny, vývoj atributů mladých karet a udělení pamětních karet (`Junior Champion`).

### Fáze 5A: Postup na Farmu a Rozmrazení profi světa (32+32 týmů)
- Nabídky kontraktů z farem po postupu do juniorského play-off.
- **Aktivace Profi Sezóny 1:** Spuštění souběžné simulace 32 farem (72 zápasů), 32 týmů hlavní ligy (82 zápasů) a pozadí juniorky (16 týmů pro budoucí drafty) + přechod tvých dorazových juniorů do profi organizací.
- Interakce s AI GM hlavního týmu (povolávání hráčů nahoru/dolů během tvého angažmá na farmě, hodnocení plnění cílů a rozvoje prospektů).

### Fáze 5B: Hlavní liga — GM ekonomika, Přestupy, Vstupní Draft a Zázemí klubu
- Nabídky hlavního trenéra/GM do Hlavní ligy (včetně možnosti povýšení přímo ve vlastním mateřském klubu).
- Plná správa organizace: `Salary Cap`, `1-Way / 2-Way` smlouvy, `Waivers`, výměny s AI a `Trade Deadline`, `Draft Lottery`, sedmikolový `Vstupní Draft` se skautingem juniorů, `1. červenec — Trh volných hráčů` a vylepšování `Arény / Tréninkového centra / Skautingu`.

### Fáze 6: Reprezentace (16 zemí) a budoucí připravenost na odemčení Sandboxu
- Systém nabídek od národních svazů (odemčený po **2× čtvrtfinále play-off na farmě za sebou** nebo po **vstupu do Hlavní ligy**).
- Obrazovka reprezentační nominace (výběr 23 karet dostupných hráčů dané země napříč hlavní ligou, farmami a mezinárodním poolem).
- Hratelný **Květnový Světový šampionát** a **Únorový Turnaj špiček** (skupiny + vyřazovací pavouk) a speciální národní edice karet **`National Crest`**.

---

## 8. Co zůstává na rozhodnutí implementátora (Left to Builder)
- Přesné matematické konstanty a pravděpodobnostní křivky uvnitř zápasového simulátoru (budou průběžně kalibrovány testy tak, aby průměr zápasů odpovídal realistickému hokeji: ~5,5–6,2 gólu na zápas a ~28–33 střel na tým).
- Konkrétní vymyšlené názvy, vektorové znaky a palety pro 16 juniorských + 32 hlavních + 32 farmářských klubů (vše plně editovatelné přes JSON).
- Rozvržení podružných modálních oken, klávesových zkratek a animačních křivek při zachování pravidel *Arctic Ceramic & Frosted Glass*.
