# Designkarta för Bildstöd

## Grundprinciper
- **Less is more**: En bild = en handling eller ett föremål
- **Konsekvent stil**: Alla bilder följer samma visuella språk
- **Tydliga konturer**: Tjocka svarta linjer (3-4px) för läsbarhet
- **Begränsad palett**: Max 3-4 färger per bild
- **Vit bakgrund**: Alltid vit eller transparent bakgrund
- **Centrerad komposition**: Objektet i mitten, mycket luft runt

## Visuellt språk

### Linjer och former
- Tjocklek: 3-4px för huvudkonturer
- Rundade hörn och mjuka former
- Enkla geometriska former (cirklar, rektanglar, trianglar)
- Inga skuggor eller gradienter
- Platta färger, inga texturer

### Färgpalett
- **Primära färger**: 
  - Röd: #E74C3C (varning, viktig)
  - Blå: #3498DB (lugn, aktivitet)
  - Grön: #2ECC71 (positiv, klar)
  - Gul: #F39C12 (uppmärksamhet)
- **Sekundära färger**:
  - Orange: #E67E22
  - Lila: #9B59B6
  - Turkos: #1ABC9C
- **Neutrala**:
  - Svart: #2C3E50 (konturer, text)
  - Grå: #95A5A6 (sekundära element)
  - Vit: #FFFFFF (bakgrund)

### Symbolik
- **Personer**: Enkel stiliserad figur, rundt huvud, streck för kropp
- **Händer**: Förenklade, 4 fingrar + tumme
- **Ansikten**: Minimala - prickar för ögon, linje för mun
- **Föremål**: Igenkännbara silhuetter, inga detaljer
- **Pilar**: Tjocka, tydliga för rörelse/riktning
- **Klockor**: Enkel cirkel med visare
- **Mat**: Igenkännbara former (äpple, smörgås, etc)

### Komposition
- Bildstorlek: 300x300px (kvadratisk)
- Objektstorlek: 60-70% av bildytan
- Marginal: Minst 15% luft runt objektet
- En huvudfokus per bild
- Undvik överlappande element

### Specialfall

#### Tid och väntan
- Klocka med tydliga visare
- Timglas för väntan
- Siffror för minuter (stora, tydliga)

#### Ljud och tystnad
- Öra för lyssna
- Finger på läppar för tyst
- Högtalare med vågor för ljud
- Överstruken högtalare för tyst

#### Rörelse och handling
- Pilar för riktning
- Fötter för gå/spring
- Händer för klappa/vinka
- Kropp i rörelse för aktivitet

#### Känslor
- Glad: Uppåtböjd mun, prickögon
- Ledsen: Nedåtböjd mun
- Arg: Rynkade ögonbryn
- Rädd: Stora ögon, liten mun

#### Platser
- Hus: Enkel rektangel med triangeltak
- Skola: Hus med flagga
- Hem: Hus med hjärta
- Toalett: WC-symbol eller toalettstol

## Bildkategorier

### 1. Dagliga aktiviteter (50 bilder)
- Äta frukost/lunch/middag
- Dricka vatten/mjölk
- Borsta tänder
- Tvätta händer/ansikte
- Klä på/av sig
- Skor/stövlar
- Jacka/ytterkläder
- Toalettbesök
- Sova/vila

### 2. Skolaktiviteter (80 bilder)
- Svenska/läsa/skriva
- Matematik/räkna
- Engelska
- NO/SO
- Musik/sjunga/spela
- Bild/måla/rita
- Slöjd (trä/syslöjd)
- Idrott/gymnastik
- Rast/lek
- Samling
- Bibliotek
- Dator/platta

### 3. Instruktioner (60 bilder)
- Tyst i klassen
- Lyssna
- Titta
- Vänta (med tid)
- Räcka upp handen
- Klappa händerna
- Sitta ner
- Stå upp
- Gå i linje
- Köa
- Dela med sig
- Hjälpa
- Städa
- Plocka undan

### 4. Känslor och tillstånd (40 bilder)
- Glad
- Ledsen
- Arg
- Rädd
- Trött
- Hungrig
- Törstig
- Lugn
- Stressad
- Förvånad
- Stolt
- Generad

### 5. Platser (30 bilder)
- Klassrum
- Matsal
- Gymnastiksal
- Bibliotek
- Skolgård
- Toalett
- Hemma
- Affär
- Lekplats
- Simhall

### 6. Föremål (40 bilder)
- Bok
- Penna
- suddgummi
- Sax
- Lim
- Färgpennor
- Pensel
- Dator
- Surfplatta
- Ryggsäck
- Matlåda
- Vattenflaska

### 7. Mat och dryck (50 bilder)
- Smörgås
- Frukt (äpple, banan, apelsin)
- Grönsaker
- Mjölk
- Vatten
- Juice
- Pasta
- Ris
- Kött
- Fisk
- Ägg
- Ost
- Bröd
- Kaka
- Glass

### 8. Transport (20 bilder)
- Buss
- Bil
- Cykel
- Tåg
- Gå
- Springa
- Taxi
- Skolbuss

### 9. Djur och natur (30 bilder)
- Hund
- Katt
- Fågel
- Fisk
- Häst
- Ko
- Gris
- Får
- Träd
- Blomma
- Sol
- Regn
- Snö
- Moln

### 10. Tid och schema (20 bilder)
- Morgon
- Förmiddag
- Lunch
- Eftermiddag
- Kväll
- Natt
- Måndag-fredag
- Helg
- Idag
- Imorgon
- Igår

## Tekniska specifikationer

### SVG-struktur
```svg
<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">
  <!-- Vit bakgrund -->
  <rect width="300" height="300" fill="#FFFFFF"/>
  
  <!-- Huvudobjekt med tjocka konturer -->
  <g stroke="#2C3E50" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <!-- Enkla former här -->
  </g>
</svg>
```

### Namngivning
- Svenska, gemener, understreck för mellanslag
- Beskrivande: `ata_frukost.svg`, `vanta_10_min.svg`
- Konsekvent: alltid verb först för handlingar

### Metadata för varje bild
```json
{
  "id": "ata_frukost",
  "namn": "Äta frukost",
  "kategori": "dagliga_aktiviteter",
  "sokord": ["äta", "frukost", "mat", "morgon", "måltid"],
  "beskrivning": "Person som äter frukost vid bord",
  "fil": "ata_frukost.svg"
}
```

## Kvalitetskontroll

Varje bild måste:
1. Vara omedelbart igenkännbar
2. Fungera i liten storlek (50x50px)
3. Ha tydlig kontrast
4. Följa designkartan exakt
5. Inte innehålla text (förutom siffror vid tid)
6. Vara kulturellt neutral
7. Fungera i svartvitt

## Skalbarhet till 10 000 bilder

### Fas 1: Kärnbibliotek (200 bilder)
- Mest frekventa aktiviteter
- Grundläggande känslor
- Vanliga föremål
- Skolämnen

### Fas 2: Utökning (1000 bilder)
- Specifika aktiviteter
- Fler känslor och nyanser
- Detaljerade föremål
- Platser och miljöer

### Fas 3: Specialisering (3000 bilder)
- Ämnesspecifika symboler
- Kulturella variationer
- Åldersanpassningar
- Situationsspecifika

### Fas 4: Fullskalig (10 000 bilder)
- Komplett täckning av vardag
- Alla skolämnen och moment
- Sociala situationer
- Abstrakta begrepp
- Kombinerbara element

### Genereringsstrategi
1. Batch-generering om 20-30 bilder
2. Konsekvent prompt-mall för alla
3. Automatisk validering mot designkarta
4. Manuell granskning av varje batch
5. Iterativ förbättring baserat på feedback

## Prompt-mall för AI-generering

```
Skapa en enkel, tydlig symbol i flat design-stil för [BESKRIVNING].

KRAV:
- Vit bakgrund
- Tjocka svarta konturer (3-4px)
- Max 3-4 färger från paletten: röd #E74C3C, blå #3498DB, grön #2ECC71, gul #F39C12
- Centrerad komposition, objektet tar 60-70% av ytan
- Mycket luft runt objektet (minst 15% marginal)
- Enkla geometriska former, rundade hörn
- Inga skuggor, gradienter eller texturer
- Platta färger
- Stiliserad, minimalistisk - less is more
- Kvadratisk 300x300px
- Inga text eller siffror (utom vid tidsangivelser)

STIL: Som en piktogram eller vägmärke - omedelbart igenkännbar, fungerar i liten storlek.
```

## Användning i pedagogik

### För lärare
- Använd konsekvent samma bilder för samma aktiviteter
- Introducera nya bilder gradvis
- Kombinera bild + text + tal
- Låt elever vara med och välja bilder

### För föräldrar
- Använd samma bilder hemma som i skolan
- Skapa visuella scheman för morgonrutiner
- Ha bilder tillgängliga för kommunikation
- Var tålmodig - det tar tid att lära sig

### För elever
- Bilder är ett stöd, inte ett krav
- Använd för att förstå och kommunicera
- Kombinera med andra hjälpmedel
- Var delaktig i att välja och skapa

## Licensiering

Alla bilder och kod är open source under MIT-licens:
- Fri att använda, modifiera och distribuera
- Ingen kostnad för skolor eller familjer
- Bidrag välkomna från communityn
- Transparent utveckling

---

**Version 1.0** - Grundläggande designkarta för de första 200 bilderna