# Prawko

Prawko służy do nauki i symulacji egzaminu teoretycznego na prawo jazdy w Polsce. To fork [szkocot/prawko](https://github.com/szkocot/prawko) z układem jak na stacji WORD, skórkami Panel i Stacja, lokalnymi profilami oraz przebudowaną nauką. Drobne poprawki mogą wracać upstream; pełna wersja na **Windows**, **macOS** i **Linux** zostaje w tym repozytorium.

Najprościej zacząć **bez instalacji**. Wejdź na [anabelmaz.github.io/prawko](https://anabelmaz.github.io/prawko/) — to już pełna aplikacja w przeglądarce. Możesz dodać ją do ekranu głównego jak PWA, a w wybranej kategorii kliknąć **Pobierz offline**, żeby uczyć się bez sieci. Zdjęcia i filmy bywają na początku puste (limity publicznego hostingu mediów); dopiero po ściągnięciu paczki na to urządzenie odtwarzają się lokalnie.

Własny serwer ma sens dopiero wtedy, gdy chcesz trzymać aplikację u siebie — na tym komputerze albo w sieci — albo gdy potrzebujesz **świeższego katalogu pytań i mediów** z ministerstwa niż to, co jest publicznie. Pliki na github.io i CDN potrafią zostać w tyle względem aktualnego Excela na [gov.pl](https://www.gov.pl/web/infrastruktura/prawo-jazdy).

Na Windowsie, macOS i Linuxie instalacja to jeden skrypt: bez przełączników dostajesz lokalną usługę i stronę na porcie **5173** (pytania z repozytorium, media z internetu). Na tej maszynie otwierasz `localhost`; z innych stacji w LAN — nazwę hosta albo adres IP. Ten sam instalator Windows działa na PC (**Windows 10** i **11**) i na **Windows Server 2016, 2019, 2022** oraz **2025** — nie ma osobnej wersji „pod serwer”. Gdy usługa już stoi, możesz opcjonalnie dociągnąć lokalny katalog z gov.pl (`-SyncGov` / `--sync-gov`; kilka gigabajtów, bez tłumaczeń migowych), przenieść instalację na inny komputer paczką Export/Import, albo przy rozwoju kodu sklonować repozytorium (`-Dev` / `--dev`) i wgrywać zmiany na działający serwer (`-Patch` / `--patch`). Szczegóły są w sekcjach instalacji poniżej.

W repozytorium leży obecnie baza **3518** unikalnych pytań (**lipiec 2026**, `KATALOG_dla_kandydatów_na_kierowców_072026.xlsx`).

[Polski](#instalacja-na-windows) · [macOS](#instalacja-na-macos) · [Linux](#instalacja-na-linuxie) · [English](#install-on-windows)

---

## Instalacja na Windows

Żeby postawić serwer u siebie, ściągasz jeden plik: **`Install_Prawko.windows.ps1`**. Na macOS i Linuxie jest ten sam pomysł, tylko inne skrypty (sekcje niżej). Pythona nie potrzebujesz — ani do instalacji, ani do skryptów danych na Windowsie.

Działa to zarówno na zwykłym PC z **Windows 10** albo **11**, jak i na **Windows Server 2016, 2019, 2022** albo **2025**. Ten sam skrypt rejestruje usługę Windows i kładzie pliki w `C:\ProgramData\prawko`; nie ma osobnego instalatora „server”.

### Wymagania

| | |
|---|---|
| System | Windows 10, Windows 11, albo Windows Server 2016 / 2019 / 2022 / 2025 |
| Powłoka | Windows PowerShell 5.1 albo nowszy |
| Uprawnienia | Pierwsza instalacja wymaga **administratora** (Node.js, pomocnik usługi NSSM, usługa Windows) |
| Sieć | Dostęp do GitHuba (ZIP aplikacji i narzędzia). Media online z Backblaze, paczki offline z Cloudflare; lokalna paczka z gov.pl jest opcjonalna |
| Git | **Nie** — tylko przy `-Dev` |
| Python | **Nie** |

Jeśli brakuje Node.js albo NSSM, instalator doinstaluje je sam. Gita rusza wyłącznie przy `-Dev`.

### Szybki start

Najpierw zapisz skrypt na dysk — Pulpit, Pobrane albo pendrive wystarczy. **Nie musisz** klonować repozytorium. Najwygodniej: na GitHubie otwórz [`Install_Prawko.windows.ps1`](https://github.com/AnabelMaz/prawko/blob/main/Install_Prawko.windows.ps1), **Raw** → Zapisz jako. Nie wklejaj treści ze strony do Notatnika: Windows PowerShell 5.1 wymaga UTF-8 z BOM, a taki zapis często go gubi.

Potem w PowerShellu, w folderze z plikiem:

```powershell
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1
```

Albo bez przeglądarki, jednym ciągiem:

```powershell
Invoke-WebRequest -Uri https://raw.githubusercontent.com/AnabelMaz/prawko/main/Install_Prawko.windows.ps1 -OutFile Install_Prawko.windows.ps1
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1
```

Gdy skrypt skończy pracę, otwórz [http://localhost:5173](http://localhost:5173). Z innych komputerów w sieci — `http://nazwa-albo-ip:5173` (firewall musi przepuszczać ten port).

Jeśli Windows zablokuje skrypt (SmartScreen / ExecutionPolicy), zostaw `-ExecutionPolicy Bypass` jak wyżej — dotyczy tylko tego procesu, nie całego systemu. Pełna lista przełączników: `Install_Prawko.windows.ps1 -Help`.

### Co instalator robi (tryb domyślny)

Bez przełączników instalator najpierw uzupełnia brakujące Node.js i NSSM, potem ściąga ZIP [AnabelMaz/prawko](https://github.com/AnabelMaz/prawko) (`main`) do `C:\ProgramData\prawko` (**bez** klonowania Gita), rejestruje usługę **PrawkoWORDService** i serwuje aplikację na porcie **5173**. Pytania biorą się z JSON w paczce; zdjęcia i filmy lecą z publicznego Backblaze (`prawko-maz`), a „Pobierz offline” — z zipów na Cloudflare R2. Gdy usługa już stoi, ponowne odpalenie **bez przełączników nic nie nadpisuje**.

Opcjonalnie `-Https` dokłada TLS na **5174** i przekierowuje każdy adres HTTP na ten sam host po HTTPS (szczegóły w podsekcji HTTPS). Po wgraniu nowszej wersji kodu otwarta karta zwykle pokazuje baner „Dostępna aktualizacja” — wystarczy **Odśwież**, bez Ctrl+F5.

### Gdzie lądują pliki

| Co | Ścieżka |
|---|---|
| Aplikacja i usługa | `C:\ProgramData\prawko` |
| Excel + ZIP-y mediów z gov.pl | `C:\ProgramData\prawko\gov-cache` (kasowane przy `-Uninstall`; zostaw: `-KeepGovCache`) |
| Rozpakowanie JPG/WMV (scratch) | `%TEMP%\prawko\raw` (kasowane po konwersji) |
| Skonwertowane WebP / MP4 i JSON z Excela | `C:\ProgramData\prawko\src\media` oraz `src\data` |
| FFmpeg przenośny (przy `-SyncGov` / `-MergeGov`, gdy nie ma w PATH) | `C:\ProgramData\prawko\tools` |

Zwykły użytkownik **nie potrzebuje** drugiego klona gita. `-SyncGov` nie kopiuje mediów do folderu gita — tylko na serwer w ProgramData.

### Przełączniki instalatora

| Przełącznik | Działanie |
|---|---|
| *(brak)* | Serwer: ZIP z GitHuba, pytania z repo, media z CDN |
| `-SyncGov` | Gov.pl → staging → serwer. Domyślnie **Full** (Excel + ZIP + WebP/MP4 + JSON). **Nie** pobiera PJM (~10 GB) |
| `-SyncScope Questions\|Media\|Full` | Zakres `-SyncGov`: tylko pytania / ZIP→TEMP→WebP·MP4 / pełne (domyślne) |
| `-SyncUseCache` | Przy `-SyncGov`: nie woła gov.pl, gdy `gov-cache` ma Excel i ZIP-y |
| `-DropMissingMedia` | Przy `-SyncGov` (Full/Media): wycina z JSON media bez pliku lokalnego. Domyślnie **wyłączone** |
| `-SkipTranslateGaps` | Przy `-SyncGov` Questions/Full: nie uzupełniaj pustych EN/DE/UK. Domyślnie **uzupełnia** (Gemini gdy jest klucz, inaczej Google Translate) |
| `-GeminiApiKey <klucz>` | Przy `-SyncGov` Questions/Full: Gemini na ten run (nadpisuje `.geminienv`). Bez parametru: `.geminienv` jak `.b2env`. Przy kluczu tylko Gemini (dzienny 429 → kolejny Flash). Bez klucza: Google |
| `-MergeGov` | Na stojącym serwerze: dopisuje z Excela MI tylko braki |
| `-Export <ścieżka>` | Paczka przenośna: kod + **domyślnie** snapshot serwera (`snapshot\data`, `snapshot\media`, `local.json`, `manifest.json`). Drugiej kopii pytań w `prawko-contrib\src\data` nie ma |
| `-ExcludeData` / `-ExcludeMedia` / `-ExcludeLocalJson` | Przy `-Export`: wyklucz z paczki (domyślnie wszystko wchodzi) |
| `-IncludeGovCache` | Przy `-Export`: dołóż `gov-cache` (Excel + ZIP-y; nie snapshot serwera) |
| `-Import <ścieżka>` | Przywróć z paczki (serwer musi już stać). Kod wgrywa `snapshot\data`. `-ImportForce` nadpisuje media i dane, których kod jeszcze nie wgrał |
| `-Dev <folder>` | Tylko Git + klon. **Bez** Node i serwera |
| `-Patch` | Overlay kodu. Z klona: JSON z `src\data`. Z paczki: JSON z `snapshot\data`. `media\` na serwerze zostaje |
| `-Https` | HTTPS na **5174**; HTTP 5173 zawsze 302 na ten sam host:ścieżka. Własne CA albo `-HttpsCert`+`-HttpsKey`. Wyłącznik: `httpsRedirect: false` w `local.json` |
| `-HttpsCert` / `-HttpsKey` | Gotowy PEM (wymusza `-Https`) |
| `-HttpsPort <n>` | Port TLS (domyślnie 5174) |
| `-Uninstall` | Usuwa usługę i cały `C:\ProgramData\prawko` (w tym `gov-cache`) |
| `-KeepGovCache` | Przy `-Uninstall`: zostaw `gov-cache` (Excel + ZIP-y) |
| `-NonInteractive` / `-Help` | Bez pauzy Enter / pełna pomoc |

### Uprawnienia

Przy pierwszej instalacji serwera oraz przy `-Uninstall` i `-Https` uruchom instalator jako administrator.

### Gov.pl na serwerze (opcjonalnie, kilka GB)

Domyślna instalacja wystarcza (JSON z repo, media z CDN).

Pełna paczka MI lokalnie:

```powershell
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1 -SyncGov
```

Tylko pytania, filmy z CDN:

```powershell
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1 -SyncGov -SyncScope Questions
```

Excel i ZIP-y → `C:\ProgramData\prawko\gov-cache`. Rozpakowanie JPG/WMV w TEMP, potem kasowane. WebP/MP4 i JSON → `C:\ProgramData\prawko\src\`.

### Export i import (USB / nowy PC)

**Export** — domyślnie pełny snapshot (pytania + media + `local.json`), bez dotykania serwera:

```powershell
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1 -Export D:\backup\prawko-pack
```

Tylko kod (mniejsza paczka): dodaj `-ExcludeData -ExcludeMedia -ExcludeLocalJson`.

Struktura paczki: `prawko\` (launcher), `prawko-contrib\`, `snapshot\`, `manifest.json`; opcjonalnie `gov-cache\`. Pytania i media są w `snapshot\`. W `prawko-contrib` nie ma drugiej kopii `src\data` ani `src\media`; zaległy katalog z poprzedniej paczki jest kasowany.

**Import** — na nowym PC najpierw instalator **bez przełączników**, potem:

```powershell
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1 -Import D:\backup\prawko-pack
```

Sam `-Patch` z tej paczki wgrywa `snapshot\data` i nie rusza `media\` na serwerze. `-ImportForce` nadpisuje media oraz dane, których kod jeszcze nie wgrał. Bez gov.pl, jeśli paczka ma snapshot.

### Instalacja dla dewelopera

Sam kod, bez localhost i bez Node:

```powershell
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1 -Dev D:\prawko
```

Git doinstaluje się tylko tu. Serwera to **nie** stawia. Folder musi być **pusty** albo jeszcze nie istnieć (nie `C:\ProgramData\prawko`).

Oba (aplikacja + git): najpierw instalator **bez** przełączników, potem `-Dev`.

Podgląd własnych zmian na działającym serwerze (po `-Dev`):

```powershell
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1 -Patch
```

`-Patch` z klona nakłada `src`, w tym JSON pytań, i pomija `media\`. Z paczki exportu JSON pytań bierze z `snapshot\data`, nie ze starego `prawko-contrib\src\data`.

### Odinstalowanie

```powershell
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1 -Uninstall
```

Znika usługa i cały `C:\ProgramData\prawko` (w tym `gov-cache` i FFmpeg z `-SyncGov`). Git / Node / NSSM zostają. Żeby zostawić Excel+ZIP-y: `-Uninstall -KeepGovCache`.

### HTTPS (osobny port)

HTTP zostaje na 5173. TLS słucha na 5174. Gdy HTTPS stoi, **każda** ścieżka po HTTP (także query) dostaje 302 na `https://ten-sam-host:5174…`. Brak `local.json` albo popsuty JSON = też redirect. Wyłącznik bez restartu: tylko `"httpsRedirect": false` w poprawnym pliku — wtedy 5173 znowu serwuje aplikację (gdy certyfikat padnie). Ponowne `-Https` uzupełnia wyłącznie braki (działający Root z kluczem, ważny cert serwera z nazwami i IP, ACL, usługa). CA: **Prawko Local CA**.

```powershell
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1 -Https
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1 -Https -HttpsCert C:\certs\fullchain.pem -HttpsKey C:\certs\privkey.pem
```

Własne CA ląduje w `C:\ProgramData\prawko\certs\ca.crt` (LAN / VM: zaimportuj na **tej** stacji). Nie w `src/` — Pages by je opublikowało.

---

## Instalacja na macOS

Ten sam produkt co na Windowsie: ściągasz **jeden skrypt**, resztę robi on sam (narzędzia, ZIP, usługa, port **5173**). Usługa to **launchd**, nie NSSM.

### Wymagania

| | |
|---|---|
| System | macOS (Intel albo Apple Silicon) |
| Powłoka | bash (wbudowany) — **nie** musisz klonować repo ani instalować Homebrew wcześniej |
| Uprawnienia | Pierwsza instalacja zapyta o **hasło administratora** (sudo), jak UAC na Windows |
| Python | Tylko przy `--sync-gov` / `--merge-gov`. Do samego serwera **nie** |

Instalator sam doinstaluje **Homebrew** (jeśli go nie ma), potem **Node.js**. Gita nie rusza, chyba że podasz `--dev`.

### Szybki start

1. Ściągnij [`Install_Prawko.macos.sh`](https://github.com/AnabelMaz/prawko/blob/main/Install_Prawko.macos.sh) (**Raw** → Zapisz jako) — Pulpit albo Pobrane. **Nie musisz** klonować repozytorium ręcznie.
2. W Terminalu, w folderze z plikiem:

```bash
bash Install_Prawko.macos.sh
```

Albo bez przeglądarki, jednym ciągiem:

```bash
curl -fsSL -o Install_Prawko.macos.sh https://raw.githubusercontent.com/AnabelMaz/prawko/main/Install_Prawko.macos.sh
bash Install_Prawko.macos.sh
```

3. Otwórz [http://localhost:5173](http://localhost:5173).

`chmod +x` nie jest potrzebny — odpalasz przez `bash`, tak jak na Windowsie `powershell -File`. Pełna lista: `bash Install_Prawko.macos.sh --help`.

### Co instalator robi (tryb domyślny)

Bez przełączników instalator:

- doinstaluje **Homebrew**, jeśli go nie ma (odpowiednik winget),
- doinstaluje **Node.js**,
- ściąga ZIP [AnabelMaz/prawko](https://github.com/AnabelMaz/prawko) (`main`) do `/usr/local/prawko` (**bez Gita**),
- stawia LaunchDaemon **pl.prawko.word**,
- serwuje aplikację na porcie **5173**. `--https` dodaje TLS na **5174** i 302 z każdego URL-a HTTP.

Gdy usługa już stoi, ponowne odpalenie **bez przełączników nic nie nadpisuje**.

### Gdzie lądują pliki

| Co | Ścieżka |
|---|---|
| Aplikacja i launchd | `/usr/local/prawko` |
| Excel + ZIP-y mediów z gov.pl | `/usr/local/prawko/gov-cache` |
| Rozpakowanie JPG/WMV (scratch) | `$TMPDIR/prawko/raw` (kasowane po konwersji) |
| Skonwertowane WebP / MP4 i JSON z Excela | `/usr/local/prawko/src/media` oraz `src/data` |
| plist | `/Library/LaunchDaemons/pl.prawko.word.plist` |

### Przełączniki (jak na Windowsie)

Te same przełączniki co w tabeli Windows (`--sync-gov`, `--export`, `--import`, `--merge-gov` itd.).

```bash
bash Install_Prawko.macos.sh --sync-gov
bash Install_Prawko.macos.sh --export ~/Desktop/prawko-pack
bash Install_Prawko.macos.sh --import ~/Desktop/prawko-pack
bash Install_Prawko.macos.sh --dev ~/prawko
bash Install_Prawko.macos.sh --patch
bash Install_Prawko.macos.sh --https
```

`--sync-gov` i `--merge-gov` wymagają **Pythona**.

### Uprawnienia

Przy pierwszej instalacji serwera oraz przy `--uninstall` i `--https` skrypt poprosi o hasło administratora (sudo).

### Instalacja dla dewelopera (macOS)

Sam kod, bez localhost i bez Node:

```bash
bash Install_Prawko.macos.sh --dev ~/prawko
```

Git doinstaluje się tylko tu (i tylko gdy już masz Homebrew — w przeciwnym razie `xcode-select --install` albo `brew install git`). Serwera to **nie** stawia. Folder musi być **pusty** albo jeszcze nie istnieć (nie `/usr/local/prawko`).

Oba (aplikacja + git): najpierw skrypt **bez** przełączników, potem `--dev`.

Na podgląd localhost z Twojego kodu (gdy serwer już stoi):

```bash
bash Install_Prawko.macos.sh --patch
```

---

## Instalacja na Linuxie

Ten sam produkt: jeden skrypt, ZIP, Node, port **5173**. Usługa to **systemd** (nie launchd i nie NSSM). Katalog aplikacji: **`/opt/prawko`**.

Wymaga **systemd** (Ubuntu, Debian, Fedora, Arch, openSUSE i pokrewne). Alpine / OpenRC — zainstaluj Node 18+ sam i serwuj `src/` ręcznie.

### Wymagania

| | |
|---|---|
| System | Linux z systemd, x86_64 albo aarch64 (glibc) |
| Powłoka | bash |
| Uprawnienia | Pierwsza instalacja: **sudo** (katalog `/opt/prawko` i unit systemd) |
| Python | Tylko przy `--sync-gov` / `--merge-gov` |

Node: najpierw to, co już jest w PATH (18+), potem paczka dystrybucji (`apt` / `dnf` / `yum` / `pacman` / `zypper` / `apk`), na końcu oficjalny tarball z nodejs.org do `/opt/prawko/tools/node`. Homebrew na Linuksie **nie** jest używany. `--dev` nie instaluje Gita — daj `sudo apt install git` (albo odpowiednik).

### Szybki start

1. Ściągnij [`Install_Prawko.linux.sh`](https://github.com/AnabelMaz/prawko/blob/main/Install_Prawko.linux.sh) (**Raw** → Zapisz jako). **Nie musisz** klonować repozytorium ręcznie.
2. W terminalu, w folderze z plikiem:

```bash
bash Install_Prawko.linux.sh
```

Albo bez przeglądarki:

```bash
curl -fsSL -o Install_Prawko.linux.sh https://raw.githubusercontent.com/AnabelMaz/prawko/main/Install_Prawko.linux.sh
bash Install_Prawko.linux.sh
```

3. Otwórz [http://localhost:5173](http://localhost:5173).

Pełna lista: `bash Install_Prawko.linux.sh --help`. Przełączniki jak na macOS (`--sync-gov`, `--export`, `--import`, …).

### Gdzie lądują pliki

| Co | Ścieżka |
|---|---|
| Aplikacja i systemd | `/opt/prawko` |
| Unit | `/etc/systemd/system/prawko.service` |
| Excel + ZIP-y mediów z gov.pl | `/opt/prawko/gov-cache` |
| Rozpakowanie JPG/WMV (scratch) | `$TMPDIR/prawko/raw` (kasowane po konwersji) |
| Skonwertowane WebP / MP4 i JSON z Excela | `/opt/prawko/src/media` oraz `src/data` |
| Tarball Node (gdy brak paczki 18+) | `/opt/prawko/tools/node` |

```bash
bash Install_Prawko.linux.sh --sync-gov
bash Install_Prawko.linux.sh --export ~/prawko-pack
bash Install_Prawko.linux.sh --import ~/prawko-pack
bash Install_Prawko.linux.sh --dev ~/prawko
bash Install_Prawko.linux.sh --patch
bash Install_Prawko.linux.sh --https
```

---

## Funkcje

- **Tryb nauki** — pytania po kategoriach, bez limitu czasu, z zapamiętywaniem postępu
- **Symulacja egzaminu** — 32 pytania, 25 minut, punktacja jak na egzaminie
- **12 kategorii** — A, A1, A2, AM, B, B1, C, C1, D, D1, PT, T
- **Skórki** — Panel i Stacja
- **Multimedia** — zdjęcia i filmy z oficjalnej bazy (stream z Backblaze, paczki offline z Cloudflare, albo lokalnie po `-SyncGov`)
- **Języki** — PL, EN, DE, UK (interfejs i treść pytań)
- **Tryb ciemny / jasny** — zapisany w przeglądarce
- **Profile lokalne** — postęp na tym komputerze
- **Offline** — PWA / Service Worker; „Pobierz offline” ściąga zipy z Cloudflare R2 i rozpakowuje je w Cache Storage przeglądarki
- **Układ** — telefon i szeroki ekran, w tym tryb stacji

## Zasady egzaminu

Zgodnie z rozporządzeniem (Dz.U. 2023 poz. 2659):

- 20 pytań podstawowych (TAK/NIE, 20 s) + 12 specjalistycznych (A/B/C, 50 s)
- maksymalnie **74 punkty**, próg **68 punktów** (92 %)
- łączny czas **25 minut**
- punktacja pytania pochodzi z katalogu MI (kolumna „Liczba punktów”); typ pytania z poprawnej odpowiedzi (**T/N** = podstawowe, **A/B/C** = specjalistyczne), nie z kolumny „Zakres struktury” (bywa błędna)

## Języki

Przełącznik w aplikacji cyklicznie: **PL → EN → DE → UK**. Pierwsza wizyta: język przeglądarki, inaczej angielski. Chrome UI: wybrany język → EN → PL. Treść pytania bez tłumaczenia w wybranym języku: **angielski**, potem polski.

Treść pytań w językach obcych pochodzi z Excela MI (`Pytanie [EN]`, `Pytanie [D]`, `Pytanie [UA]`) i jest zapisana w `src/data/translations_{en,de,uk}.json` przez `parse-excel.ps1`. Parser **domyślnie** uzupełnia puste kolumny przez `translate-questions`. Gemini, gdy jest klucz: parametr `-GeminiApiKey` / `--gemini-api-key` na ten run, albo gitignored `.geminienv` w katalogu repo (szablon `scripts/geminienv.example`, jak `.b2env`), albo zmienna `GEMINI_API_KEY`. Przy kluczu **tylko Gemini** (lista Flash z API, lite pierwsze); 404 i dzienny 429 idą na kolejny model; gdy wszystkie padną — zapis i stop, bez Google. Zły verify (mieszany alfabet itd.) idzie na kolejny Flash; pytanie jest pomijane dopiero gdy żaden model nie przejdzie. Bez klucza: Google Translate. Wyłączenie: `-SkipTranslateGaps` / `--skip-translate-gaps`. Przy kolejnym Excelu **nie kasuje** tych uzupełnień, tylko nadpisuje ID, które MI już ma.

## Dane i multimedia

| | W gicie | Windows | macOS | Linux |
|---|---|---|---|---|
| Pytania JSON | `src/data/` | `C:\ProgramData\prawko\src\data` | `/usr/local/prawko/src/data` | `/opt/prawko/src/data` |
| Zdjęcia / filmy | nie (pusty `src/media`) | CDN albo `C:\ProgramData\prawko\src\media` | CDN albo `/usr/local/prawko/src/media` | CDN albo `/opt/prawko/src/media` |
| Excel + ZIP-y mediów | nie | `C:\ProgramData\prawko\gov-cache` | `/usr/local/prawko/gov-cache` | `/opt/prawko/gov-cache` |
| JPG / WMV (scratch) | nie | `%TEMP%\prawko\raw` | `$TMPDIR/prawko/raw` | `$TMPDIR/prawko/raw` |

Czysty clone **nie wymaga** `-SyncGov`. JSON jest w `src/data`. Plik kategorii (`B.json` i reszta) to lista `questionIds`. Fakty (typ, poprawna odpowiedź, punkty, media) są raz w `questions.json`. Treść pytania i odpowiedzi, także po polsku, jest w `translations_{pl,en,de,uk}.json`. Domyślnie (github.io i localhost bez mediów na dysku):

| Co | Skąd | Stała w `src/js/data.js` |
|---|---|---|
| Oglądanie `img/` i `vid/` | Backblaze B2 `prawko-maz` | `MEDIA_CDN` |
| „Pobierz offline” (zip + manifest) | Cloudflare R2 `prawko-packs` | `PACKS_BASE` (`https://pub-….r2.dev`) |

R2 zostaje na publicznym adresie testowym `r2.dev` (bez płatnej domeny). Własna domena na kubeł nie jest wymagana. Stary fetch plik-po-pliku z B2 zostaje w kodzie (`OFFLINE_DOWNLOAD = 'files'`).

**Dwa hosty, zawsze oba** — jakby kubełki były puste. Instalator (`-SyncGov`) robi tylko dysk lokalny (kroki 1–3). **Nie** wgrywa nic na B2 ani R2.

### Od gov.pl do chmury (kolejność)

PJM (tłumaczenia migowe) na gov.pl jest **wylistywane, nie pobierane**.

| Krok | Skąd | Co | Dokąd | Narzędzie |
|---|---|---|---|---|
| 1 | [gov.pl — prawo jazdy](https://www.gov.pl/web/infrastruktura/prawo-jazdy) | Excel + ZIP-y JPG/WMV (sytuacyjne) | `C:\ProgramData\prawko\gov-cache` (`baza_pytan.xlsx`, `zip\`) | `download-gov.ps1` albo `-SyncGov` |
| 2 | te ZIP-y | rozpakowanie w TEMP → WebP/MP4 | `C:\ProgramData\prawko\src\media\img` i `vid` | `convert-media.ps1` |
| 3 | Excel | JSON pytań (nazwy plików mediów) | checkout `src\data\` (`parse-excel` bez `-OutDir`). `-SyncGov` zapisuje serwer i checkoutu nie rusza; następny `-Patch` kopiuje ten JSON na serwer i zostawia `media\` | `parse-excel.ps1` |
| 4 | `src\media` z kroku 2 | pojedyncze WebP i MP4 | Backblaze B2 `prawko-maz` → `img/` i `vid/` (oglądanie online, `MEDIA_CDN`) | `upload-media.ps1` (`.b2env`; `b2 sync --skipNewer`) |
| 5 | JSON + te same `img/` `vid/` | zipy kategorii + `manifest.json` | `%LOCALAPPDATA%\prawko\packs` | `build-media-packs.ps1` |
| 6 | ten folder `packs` | zipy + `manifest.json` | Cloudflare R2 `prawko-packs` (publiczny `PACKS_BASE`, `r2.dev`) | **ręcznie** panel Cloudflare → Objects → Upload (brak skryptu / wranglera) |
| 7 | opcjonalnie ten sam `packs` | kopia zipów | B2 `prawko-maz` → `packs/` | `upload-packs.ps1` — **nie** host aplikacji; B2 tnie duże zipy |

Kolejność 1 → 2 → 3 → 4 i 5 → 6. Krok 4 i 5 mogą iść równolegle (oba czytają skonwertowane media). 6 po 5. 7 na końcu, jeśli chcesz archiwum na B2.

Na macOS/Linux ta sama kolejność: `download-gov.py` → `convert-media.py` → `parse-excel.py` → `upload-media.py` / `build-media-packs.py` → panel R2. Ścieżki: `/usr/local/prawko/gov-cache` albo `/opt/prawko/gov-cache`; media serwera `/usr/local/prawko/src/media` albo `/opt/prawko/src/media`.

Na **zainstalowanym serwerze** przeglądarka pobiera opcjonalny `src/local.json` (gitignore; na github.io go nie ma) z tego samego originu co aplikacja — każdy klient originu, nie tylko loopback. Klucze: `learnQuestionJump`, `mediaBase` (`media` = pliki na serwerze, `cdn` = Backblaze), `offlineDownload` (`packs` / `files`), opcjonalnie `packsBase` (własny host zipów), `httpsRedirect` (`false` = HTTP 5173 znowu serwuje, gdy HTTPS 5174 padnie; bez restartu). Bez pliku: github.io używa B2+R2; serwer bez mediów na dysku wymaga `mediaBase: "cdn"` albo `-SyncGov`. Certyfikaty TLS są w `certs/` obok instalacji, nie w `src/` i nie w `local.json`.

Obejrzane zdjęcie lub film ląduje w Cache Storage tej przeglądarki (następny/poprzedni z `blob:`). Wyjątek: **ta sama maszyna** z `mediaBase: "media"` — pliki już są na dysku, nie kopiujemy ich. Nie zależy to od LAN/WAN. github.io, inny serwer z mediami lub bez (`cdn`), oraz localhost z `mediaBase: "cdn"` — wszystkie cachują po obejrzeniu. localhost z `media` i pustym `src/media` to 404, nie cichy CDN.

W paczce MI brakuje dwóch plików: `!RS_Parking zastrzeżony.webp` oraz `5-9.2021.wmv` (w aplikacji `5-9.2021.mp4`, pytanie 13074). Excel podaje obie nazwy, w ZIP-ach z mediami ich nie ma. Jest tylko `5-9.2021 bis.wmv` do sąsiedniego pytania. Parser **nie wycina** przez to pytań — nazwa z Excela zostaje, żeby zadziałał CDN albo późniejsze uzupełnienie.

Push na `main` odpala testy Playwright i wgrywa `src/` na GitHub Pages: [anabelmaz.github.io/prawko](https://anabelmaz.github.io/prawko/). Codzienna aplikacja to usługa na [http://localhost:5173](http://localhost:5173).

---

## Pipeline danych na Windows

Regeneracja JSON i mediów jest w **PowerShellu** (bez Pythona i bez Node w pipeline). Instalator woła te skrypty przez `-SyncGov` / `-MergeGov`. Ręcznie — tylko gdy wiesz, co robisz; zwykły user idzie przez instalator.

Wymagania poza instalatorem: **FFmpeg** i **cwebp** (`-SyncGov` kładzie przenośnego FFmpeg do `tools\`, jeśli brak w PATH).

| Skrypt | Zadanie |
|---|---|
| `scripts/download-gov.ps1` | Excel + ZIP z gov.pl → `C:\ProgramData\prawko\gov-cache` |
| `scripts/parse-excel.ps1` | Excel → checkout `src/data`: kategorie jako `questionIds`, fakty w `questions.json`, tekst w `translations_{pl,en,de,uk}.json`. Bez `-OutDir` nie zapisuje serwera. Domyślnie wypełnia braki (`-SkipTranslateGaps` wyłącza; `-GeminiApiKey` opcjonalnie) |
| `scripts/translate-questions.ps1` | To samo uzupełnianie osobno albo `. -LibraryOnly` + `Fill-MissingQuestionTranslations` (`-GeminiApiKey` albo sam Google) |
| `scripts/convert-media.ps1` | ZIP → TEMP → JPG→WebP, WMV→MP4 (TEMP kasowane; nie rusza PJM) |
| `scripts/merge-gov.ps1` | Dopisywanie braków MI (`-MergeGov`); też `. scripts\merge-gov.ps1 -LibraryOnly` |
| `scripts/filter-no-media.ps1` | **Raport** pytań z `media: null`. Kasowanie wierszy tylko z `-Remove` |
| `scripts/upload-media.ps1` | Sync `img/` `vid/` na B2 `prawko-maz` (online). Domyślnie ProgramData / LocalAppData / repo; `-MediaDir`. `--skipNewer` |
| `scripts/build-media-packs.ps1` | Zipy + `manifest.json` → `%LOCALAPPDATA%\prawko\packs` (nie git) |
| `scripts/upload-packs.ps1` | Opcjonalne archiwum zipów na B2 — **nie** host „Pobierz offline” |

Przykład — JSON z Excela już leżącego na dysku. Parser czyta `C:\ProgramData\prawko\gov-cache\baza_pytan.xlsx` i zapisuje gitowy katalog `src\data`:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\parse-excel.ps1
```

Inny Excel / inny katalog wyjścia:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\parse-excel.ps1 `
  -Excel "C:\ProgramData\prawko\gov-cache\baza_pytan.xlsx" `
  -OutDir src\data
```

Gemini — ten sam układ co B2: skopiuj `scripts/geminienv.example` → `.geminienv` w katalogu repo (gitignore) i wklej klucz z [Google AI Studio](https://aistudio.google.com). Potem zwykłe komendy, **bez** parametru:

```powershell
Copy-Item scripts\geminienv.example .geminienv
# wpisz GEMINI_API_KEY=... w .geminienv
powershell -ExecutionPolicy Bypass -File .\scripts\translate-questions.ps1 -Lang uk
powershell -ExecutionPolicy Bypass -File .\scripts\parse-excel.ps1
.\Install_Prawko.windows.ps1 -SyncGov -SyncScope Questions
```

Albo klucz tylko na ten run, bez pliku: `-GeminiApiKey "WLEJ_KLUCZ"` / `--gemini-api-key`. Bez niczego zostaje Google Translate. Przy kluczu: dzienny 429 przełącza model; gdy wszystkie Flash-e wyczerpane albo błąd klucza — stop (postęp zapisany). Google tylko gdy odpalisz bez klucza.

`-DropMissingMedia` zeruje w JSON odwołania do plików, których nie ma w lokalnym raw. Bez tego przełącznika nazwy z Excela zostają (CDN).

Raport mediów (nic nie kasuje):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\filter-no-media.ps1
```

Zimny start (B2 + R2, dwa osobne wrzucenia):

```powershell
# .b2env w katalogu repo (szablon: scripts/b2env.example)
powershell -ExecutionPolicy Bypass -File .\scripts\upload-media.ps1
powershell -ExecutionPolicy Bypass -File .\scripts\build-media-packs.ps1
# R2 prawko-packs: panel Cloudflare → Objects → Upload (manifest.json + zipy)
# opcjonalnie kopia zipów na B2:
# powershell -ExecutionPolicy Bypass -File .\scripts\upload-packs.ps1
```

Po pierwszym syncu B2 ustaw `MEDIA_CDN` w `src/js/data.js` na URL wypisany przez `upload-media.ps1`. `PACKS_BASE` to publiczny URL R2 (`r2.dev`), nie B2.

Aktualizacja pytań na stojącym serwerze z contriba: `-Patch` (JSON pytań z klona, bez `media\`). Z paczki exportu ten sam `-Patch` bierze JSON z `snapshot\data`. Z Excela ministerstwa na sam serwer: `-SyncGov -SyncScope Questions` albo `-SyncGov` — checkout zostaje, a kolejny `-Patch` z klona nadpisze JSON pytań z contriba. Pełny reinstal nie jest potrzebny.

---

## Pipeline danych na macOS i Linuxie

Instalator to **`.sh`**. Reszta pipeline to **Python** (`python3`), bez Node i bez bliźniaków `.sh` / `.js` w `scripts/`. Node jest tylko do serwera aplikacji (`serve`). Ścieżka `gov-cache`: `python3 scripts/download-gov.py --print-gov-data-dir`. Ręcznie (z checkoutu):

| Skrypt | Zadanie |
|---|---|
| `scripts/download-gov.py` | Excel + ZIP z gov.pl → macOS: `/usr/local/prawko/gov-cache`; Linux: `/opt/prawko/gov-cache` |
| `scripts/parse-excel.py` | Excel → JSON (ten sam zestaw reguł co `parse-excel.ps1`; `--skip-translate-gaps` wyłącza fill; `--gemini-api-key` opcjonalnie) |
| `scripts/translate-questions.py` | To samo uzupełnianie osobno albo `fill_missing(data_dir, gemini_api_key=…)` |
| `scripts/convert-media.py` | ZIP → TEMP → JPG→WebP, WMV→MP4 (TEMP kasowane; VideoToolbox, gdy jest; nie rusza PJM) |
| `scripts/filter-no-media.py` | Raport; kasowanie tylko z `--remove` |
| `scripts/merge-gov.py` | Dopisywanie braków MI (`--merge-gov`) |
| `scripts/upload-media.py` | Sync `img/` `vid/` na B2 (online). `--skipNewer`. `--media-dir` |
| `scripts/build-media-packs.py` | To samo co `build-media-packs.ps1` (zipy + manifest) |
| `scripts/upload-packs.py` | Opcjonalne archiwum zipów na B2 — nie host „Pobierz offline” |

```bash
python3 scripts/download-gov.py --excel-only
python3 scripts/parse-excel.py --out-dir src/data
# python3 scripts/parse-excel.py --out-dir src/data --gemini-api-key KEY
# python3 scripts/translate-questions.py --lang uk --gemini-api-key KEY
python3 scripts/convert-media.py
# python3 scripts/upload-media.py
# python3 scripts/build-media-packs.py
# R2 dashboard: Objects → Upload (manifest.json + zips)
```

---

## Źródło danych

Pytania egzaminacyjne pochodzą z oficjalnej bazy Ministerstwa Infrastruktury:  
https://www.gov.pl/web/infrastruktura/prawo-jazdy

- **Stan katalogu:** lipiec 2026 (`KATALOG_dla_kandydatów_na_kierowców_072026.xlsx`; Excel zapisany 15 czerwca 2026)
- **Treść pytań:** CC BY-SA 4.0
- **Materiały audiowizualne:** CC BY-NC-ND 4.0 (użytek niekomercyjny, bez opracowań)

## Licencja kodu

Kod aplikacji jest na [ISC](LICENSE) (tak jak w `package.json` źródła). Przy kopiowaniu zostaw zastrzeżenie praw. Mediów z MI **nie** commitujemy (`src/media`). Atrybucja jest też na stronie „Źródło danych” w aplikacji.

---

# Prawko — Polish driving licence exam

Prawko is for learning and simulating the Polish theoretical driving test. It is a fork of [szkocot/prawko](https://github.com/szkocot/prawko) with a WORD-station layout, Panel and Station skins, local profiles, and a rebuilt learn mode. Small fixes can still go upstream; the full **Windows**, **macOS**, and **Linux** product stays in this repository.

The simplest path needs **no install**. Open [anabelmaz.github.io/prawko](https://anabelmaz.github.io/prawko/) — that is already the full app in the browser. You can add it to the home screen as a PWA, and on a category tap **Download offline** to study without a network. Photos and films may be empty at first (limits on the public media host); after you download the pack on that device, they play locally.

A server of your own makes sense when you want to keep the app on your machine or on the LAN, or when you need a **newer ministry question and media catalogue** than the public files. github.io and the CDN can lag behind the current Excel on [gov.pl](https://www.gov.pl/web/infrastruktura/prawo-jazdy).

On Windows, macOS, and Linux the install is one script: with no switches you get a local service and the app on port **5173** (repo questions, media from the internet). On that machine open `localhost`; from other LAN clients use the host name or IP. The same Windows installer runs on a PC (**Windows 10** and **11**) and on **Windows Server 2016, 2019, 2022**, and **2025** — there is no separate “server” package. Once the service is up, you can optionally pull a local ministry pack (`-SyncGov` / `--sync-gov`; several GB, no sign-language ZIPs), move the install to another computer with Export/Import, or when developing clone the repo (`-Dev` / `--dev`) and overlay changes onto the running service (`-Patch` / `--patch`). Details are in the install sections below.

The repository currently ships **3518** unique questions (**July 2026**, `KATALOG_dla_kandydatów_na_kierowców_072026.xlsx`).

## Install on Windows

To run your own server, download one file: **`Install_Prawko.windows.ps1`**. macOS and Linux follow the same idea with different scripts (sections below). You do not need Python — not for install, and not for the Windows data scripts.

It works on a normal PC with **Windows 10** or **11**, and on **Windows Server 2016, 2019, 2022**, or **2025**. The same script registers a Windows service and places files under `C:\ProgramData\prawko`; there is no separate “server” installer.

### Requirements

| | |
|---|---|
| OS | Windows 10, Windows 11, or Windows Server 2016 / 2019 / 2022 / 2025 |
| Shell | Windows PowerShell 5.1 or later |
| Privileges | First install needs **Administrator** (Node.js, NSSM service helper, Windows service) |
| Network | Access to GitHub (app ZIP and tools). Online media from Backblaze, offline packs from Cloudflare; a local gov.pl pack is optional |
| Git | **No** — only with `-Dev` |
| Python | **Not used** |

If Node.js or NSSM is missing, the installer installs it. Git is touched only with `-Dev`.

### Quick start

First save the script to disk — Desktop, Downloads, or a USB stick is fine. You do **not** need to clone the repository. Easiest path: on GitHub open [`Install_Prawko.windows.ps1`](https://github.com/AnabelMaz/prawko/blob/main/Install_Prawko.windows.ps1), **Raw** → Save as. Do not paste the page into Notepad: Windows PowerShell 5.1 needs UTF-8 with a BOM, and that paste often drops it.

Then in PowerShell, in the folder with the file:

```powershell
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1
```

Or without a browser, in one go:

```powershell
Invoke-WebRequest -Uri https://raw.githubusercontent.com/AnabelMaz/prawko/main/Install_Prawko.windows.ps1 -OutFile Install_Prawko.windows.ps1
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1
```

When the script finishes, open [http://localhost:5173](http://localhost:5173). From other computers on the network use `http://hostname-or-ip:5173` (the firewall must allow that port).

If Windows blocks the script (SmartScreen / ExecutionPolicy), keep `-ExecutionPolicy Bypass` as above — it applies to this process only. All switches: `Install_Prawko.windows.ps1 -Help`.

### What the default install does

With no switches the installer first fills in missing Node.js and NSSM, then downloads the [AnabelMaz/prawko](https://github.com/AnabelMaz/prawko) (`main`) ZIP into `C:\ProgramData\prawko` (**without** cloning Git), registers the **PrawkoWORDService** service, and serves the app on port **5173**. Questions come from the JSON in that pack; photos and films stream from the public Backblaze bucket `prawko-maz`, and “Download offline” uses Cloudflare R2 zips. If the service is already running, a second run **with no switches does not overwrite** it.

Optional `-Https` adds TLS on **5174** and redirects every HTTP URL to the same host over HTTPS (see the HTTPS subsection). After a newer code overlay, an open tab usually shows an “Update available” banner — **Refresh** is enough, no Ctrl+F5.

### Where files land

| What | Path |
|---|---|
| App and service | `C:\ProgramData\prawko` |
| Excel + media ZIPs from gov.pl | `C:\ProgramData\prawko\gov-cache` (removed by `-Uninstall`; keep with `-KeepGovCache`) |
| JPG/WMV unpack (scratch) | `%TEMP%\prawko\raw` (deleted after convert) |
| Converted WebP / MP4 and Excel JSON | `C:\ProgramData\prawko\src\media` and `src\data` |
| Portable FFmpeg (if `-SyncGov` / `-MergeGov` and none on PATH) | `C:\ProgramData\prawko\tools` |

A normal user does **not** need a second git clone. `-SyncGov` does not duplicate media next to the checkout.

### Installer switches

| Switch | Effect |
|---|---|
| *(none)* | Server: GitHub ZIP, repo questions, CDN media |
| `-SyncGov` | Gov.pl → staging → server. Default **Full** (Excel + ZIP + WebP/MP4 + JSON). No PJM (~10 GB) |
| `-SyncScope Questions\|Media\|Full` | Scope for `-SyncGov`: questions only / ZIP→TEMP→WebP·MP4 / full (default) |
| `-SyncUseCache` | Skip gov.pl when `gov-cache` already has Excel and ZIPs |
| `-DropMissingMedia` | With `-SyncGov` (Full/Media): strip JSON media without local files. **Off** by default |
| `-SkipTranslateGaps` | With `-SyncGov` Questions/Full: do not fill empty EN/DE/UK. **Fills** by default (Gemini when a key is present, else Google Translate) |
| `-GeminiApiKey <key>` | With `-SyncGov` Questions/Full: Gemini for this run (overrides `.geminienv`). Without the switch: `.geminienv` like `.b2env`. With a key: Gemini only (daily 429 → next Flash). No key: Google |
| `-MergeGov` | On a running server: append ministry Excel rows that are missing |
| `-Export <path>` | Portable pack: code + **default** server snapshot (`snapshot\data`, `snapshot\media`, `local.json`, `manifest.json`). Question JSON is not copied again into `prawko-contrib\src\data` |
| `-ExcludeData` / `-ExcludeMedia` / `-ExcludeLocalJson` | Slim down `-Export` (all included by default) |
| `-IncludeGovCache` | Add `gov-cache` (Excel + ZIPs) to export; not the server snapshot |
| `-Import <path>` | Restore from an export pack (server must already be up). The code overlay installs `snapshot\data`. `-ImportForce` overwrites media and any data the code has not already installed |
| `-Dev <folder>` | Git clone only — **no** Node, **no** server |
| `-Patch` | Overlay code. From a clone: JSON in `src\data`. From a pack: JSON in `snapshot\data`. Server `media\` stays |
| `-Https` | HTTPS on **5174**; HTTP 5173 always 302 to the same host+path. Generated CA or `-HttpsCert`+`-HttpsKey`. Kill-switch: `httpsRedirect: false` in `local.json` |
| `-HttpsCert` / `-HttpsKey` | Existing PEM (implies `-Https`) |
| `-HttpsPort <n>` | TLS port (default 5174) |
| `-Uninstall` | Remove the service and all of `C:\ProgramData\prawko` (including `gov-cache`) |
| `-KeepGovCache` | With `-Uninstall`: leave `gov-cache` (Excel + ZIPs) |
| `-NonInteractive` / `-Help` | No Enter pause / full help |

### Privileges

For the first server install, and for `-Uninstall` or `-Https`, run the installer as Administrator.

### Optional local ministry pack (several GB)

Default install is enough (repo JSON, CDN media).

```powershell
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1 -SyncGov
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1 -SyncGov -SyncScope Questions
```

Excel and ZIPs → `C:\ProgramData\prawko\gov-cache`. Unpack JPG/WMV in TEMP, then delete. WebP/MP4 and JSON → `C:\ProgramData\prawko\src\`.

### Export and import (USB / new PC)

```powershell
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1 -Export D:\backup\prawko-pack
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1 -Import D:\backup\prawko-pack
```

Code-only pack: add `-ExcludeData -ExcludeMedia -ExcludeLocalJson`. On a new PC: install **with no switches** first, then `-Import`.

Questions and media live in `snapshot\`. `prawko-contrib` does not keep a second `src\data` or `src\media`; a leftover catalogue from an older pack is deleted. `-Patch` from that pack installs `snapshot\data` and does not touch server `media\`. `-ImportForce` overwrites media and any data the code has not already installed.

### Developer install

Code only, no localhost and no Node:

```powershell
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1 -Dev D:\prawko
```

Git is installed only here. This does **not** set up the server. The folder must be **empty** or not exist yet (not `C:\ProgramData\prawko`).

Both (app + git): run the installer **with no switches** first, then `-Dev`.

Preview your changes on a running server (after `-Dev`):

```powershell
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1 -Patch
```

`-Patch` from a clone overlays `src`, including question JSON, and skips `media\`. From an export pack the question JSON comes from `snapshot\data`, not from an old `prawko-contrib\src\data`.

### Uninstall

```powershell
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1 -Uninstall
```

Removes the service and all of `C:\ProgramData\prawko` (including `gov-cache` and FFmpeg from `-SyncGov`). Git / Node / NSSM remain. To keep Excel+ZIPs: `-Uninstall -KeepGovCache`.

### HTTPS (separate port)

HTTP stays on 5173. TLS listens on 5174. When HTTPS is up, **every** HTTP path (query included) gets a 302 to `https://same-host:5174…`. Missing or broken `local.json` still redirects. Kill-switch without a restart: only `"httpsRedirect": false` in valid JSON — then 5173 serves the app again (if the certificate breaks). A second `-Https` fills gaps only (working Root with a private key, unexpired server cert covering names/IPs, ACL, service). CA: **Prawko Local CA**.

```powershell
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1 -Https
powershell -ExecutionPolicy Bypass -File .\Install_Prawko.windows.ps1 -Https -HttpsCert C:\certs\fullchain.pem -HttpsKey C:\certs\privkey.pem
```

A generated CA is `C:\ProgramData\prawko\certs\ca.crt` (LAN / VM: import it on **that** client). Not under `src/` — Pages would publish it.

---

## Install on macOS

Same product as Windows: download **one script**, it does the rest (tools, ZIP, service, port **5173**). The service is **launchd**, not NSSM.

### Requirements

| | |
|---|---|
| OS | macOS (Intel or Apple Silicon) |
| Shell | built-in bash — you do **not** clone the repo or install Homebrew first |
| Privileges | First install asks for the **administrator password** (sudo), like UAC on Windows |
| Python | Only for `--sync-gov` / `--merge-gov`. Not needed to run the app |

The installer installs **Homebrew** if missing, then **Node.js**. Git is installed only with `--dev`.

### Quick start

1. Download [`Install_Prawko.macos.sh`](https://github.com/AnabelMaz/prawko/blob/main/Install_Prawko.macos.sh) (**Raw**, then Save as) anywhere. You do **not** need to clone the repo first.
2. In Terminal, in that folder:

```bash
bash Install_Prawko.macos.sh
```

Or without a browser:

```bash
curl -fsSL -o Install_Prawko.macos.sh https://raw.githubusercontent.com/AnabelMaz/prawko/main/Install_Prawko.macos.sh
bash Install_Prawko.macos.sh
```

3. Open [http://localhost:5173](http://localhost:5173).

No `chmod +x` — run it with `bash`, like `powershell -File` on Windows. All switches: `bash Install_Prawko.macos.sh --help`.

### What the default install does

With no switches the installer:

- installs **Homebrew** if missing (like winget on Windows),
- installs **Node.js**,
- downloads the [AnabelMaz/prawko](https://github.com/AnabelMaz/prawko) (`main`) ZIP into `/usr/local/prawko` (**no Git**),
- registers LaunchDaemon **pl.prawko.word**,
- serves the app on port **5173**. `--https` adds TLS on **5174** and a 302 from every HTTP URL.

If the service is already running, a second run **with no switches does not overwrite** it.

### Where files land

| What | Path |
|---|---|
| App and launchd | `/usr/local/prawko` |
| Excel + media ZIPs from gov.pl | `/usr/local/prawko/gov-cache` |
| JPG/WMV unpack (scratch) | `$TMPDIR/prawko/raw` (deleted after convert) |
| Converted WebP / MP4 and Excel JSON | `/usr/local/prawko/src/media` and `src/data` |
| plist | `/Library/LaunchDaemons/pl.prawko.word.plist` |

### Switches (same jobs as Windows)

Same flags as the Windows table (`--sync-gov`, `--export`, `--import`, `--merge-gov`, etc.).

```bash
bash Install_Prawko.macos.sh --sync-gov
bash Install_Prawko.macos.sh --export ~/Desktop/prawko-pack
bash Install_Prawko.macos.sh --import ~/Desktop/prawko-pack
bash Install_Prawko.macos.sh --dev ~/prawko
bash Install_Prawko.macos.sh --patch
bash Install_Prawko.macos.sh --https
```

`--sync-gov` and `--merge-gov` need **Python**.

### Privileges

For the first server install, and for `--uninstall` or `--https`, the script will ask for the administrator password (sudo).

### Developer install (macOS)

Code only, no localhost and no Node:

```bash
bash Install_Prawko.macos.sh --dev ~/prawko
```

Git is installed only here (and only if Homebrew is already present — otherwise `xcode-select --install` or `brew install git`). This does **not** set up the server. The folder must be **empty** or not exist yet (not `/usr/local/prawko`).

Both (app + git): run the script **with no switches** first, then `--dev`.

```bash
bash Install_Prawko.macos.sh --patch
```

---

## Install on Linux

Same product: one script, ZIP, Node, port **5173**. The service is **systemd** (not launchd, not NSSM). App directory: **`/opt/prawko`**.

Needs **systemd** (Ubuntu, Debian, Fedora, Arch, openSUSE and similar). Alpine / OpenRC — install Node 18+ yourself and serve `src/` by hand.

### Requirements

| | |
|---|---|
| OS | Linux with systemd, x86_64 or aarch64 (glibc) |
| Shell | bash |
| Privileges | First install: **sudo** (`/opt/prawko` and the systemd unit) |
| Python | Only for `--sync-gov` / `--merge-gov` |

Node: PATH first (18+), then the distro package (`apt` / `dnf` / `yum` / `pacman` / `zypper` / `apk`), then the official nodejs.org tarball into `/opt/prawko/tools/node`. Homebrew on Linux is **not** used. `--dev` does not install Git — use `sudo apt install git` (or your distro’s equivalent).

### Quick start

1. Download [`Install_Prawko.linux.sh`](https://github.com/AnabelMaz/prawko/blob/main/Install_Prawko.linux.sh) (**Raw**, then Save as). You do **not** need to clone the repo first.
2. In a terminal, in that folder:

```bash
bash Install_Prawko.linux.sh
```

Or without a browser:

```bash
curl -fsSL -o Install_Prawko.linux.sh https://raw.githubusercontent.com/AnabelMaz/prawko/main/Install_Prawko.linux.sh
bash Install_Prawko.linux.sh
```

3. Open [http://localhost:5173](http://localhost:5173).

All switches: `bash Install_Prawko.linux.sh --help`. Same flags as macOS (`--sync-gov`, `--export`, `--import`, …).

### Where files land

| What | Path |
|---|---|
| App and systemd | `/opt/prawko` |
| Unit | `/etc/systemd/system/prawko.service` |
| Excel + media ZIPs from gov.pl | `/opt/prawko/gov-cache` |
| JPG/WMV unpack (scratch) | `$TMPDIR/prawko/raw` (deleted after convert) |
| Converted WebP / MP4 and Excel JSON | `/opt/prawko/src/media` and `src/data` |
| Node tarball (if no distro Node 18+) | `/opt/prawko/tools/node` |

```bash
bash Install_Prawko.linux.sh --sync-gov
bash Install_Prawko.linux.sh --export ~/prawko-pack
bash Install_Prawko.linux.sh --import ~/prawko-pack
bash Install_Prawko.linux.sh --dev ~/prawko
bash Install_Prawko.linux.sh --patch
bash Install_Prawko.linux.sh --https
```

---

## Features

- **Learn mode** — questions by category, no timer, progress remembered
- **Exam simulation** — 32 questions, 25 minutes, official scoring
- **12 categories** — A, A1, A2, AM, B, B1, C, C1, D, D1, PT, T
- **Skins** — Panel and Station
- **Media** — official photos and films (Backblaze stream, Cloudflare offline packs, or local after `-SyncGov`)
- **Languages** — PL, EN, DE, UK (UI and question text)
- **Dark / light theme** — persisted in the browser
- **Local profiles** — progress on this machine
- **Offline** — PWA / service worker; “Download offline” fetches zip packs from Cloudflare R2 into Cache Storage
- **Layout** — phone and wide station screens

## Exam rules

Per the regulation (Dz.U. 2023 item 2659):

- 20 basic questions (YES/NO, 20 s) + 12 specialist questions (A/B/C, 50 s)
- **74** points maximum, pass mark **68** (92 %)
- **25** minutes total
- Each question’s points come from the ministry catalogue; the type follows the correct answer (**T/N** = basic, **A/B/C** = specialist), not the “Zakres struktury” column (that column is sometimes wrong)

## Languages

The in-app control cycles **PL → EN → DE → UK**. First visit: browser language, otherwise English. UI chrome: selected language → EN → PL. Question text missing in the selected language: **English**, then Polish.

Non-Polish question text comes from the ministry Excel (`Pytanie [EN]`, `Pytanie [D]`, `Pytanie [UA]`) into `src/data/translations_{en,de,uk}.json` via `parse-excel.ps1`. The parser **by default** fills empty Excel columns through `translate-questions`. Gemini when a key is available: `-GeminiApiKey` / `--gemini-api-key` for this run, or gitignored `.geminienv` at the repo root (template `scripts/geminienv.example`, same idea as `.b2env`), or `GEMINI_API_KEY` in the environment. No key: Google Translate. With a key: Gemini only (Flash list from the API, lite first); 404 and daily 429 try the next model; when every Flash is exhausted — save and stop, no Google. A verify failure (mixed script, etc.) tries the next Flash; the question is skipped only when every model fails. Opt out: `-SkipTranslateGaps` / `--skip-translate-gaps`. A later parse **keeps** those fills and only overwrites IDs the ministry already has.

## Data and media

| | In git | Windows | macOS | Linux |
|---|---|---|---|---|
| Question JSON | `src/data/` | `C:\ProgramData\prawko\src\data` | `/usr/local/prawko/src/data` | `/opt/prawko/src/data` |
| Photos / films | no (empty `src/media`) | CDN or `C:\ProgramData\prawko\src\media` | CDN or `/usr/local/prawko/src/media` | CDN or `/opt/prawko/src/media` |
| Excel + media ZIPs | no | `C:\ProgramData\prawko\gov-cache` | `/usr/local/prawko/gov-cache` | `/opt/prawko/gov-cache` |
| JPG / WMV (scratch) | no | `%TEMP%\prawko\raw` | `$TMPDIR/prawko/raw` | `$TMPDIR/prawko/raw` |

A clean clone does **not** need `-SyncGov`. JSON is in `src/data`. A category file (`B.json` and the rest) is a `questionIds` list. Facts (type, correct answer, points, media) are stored once in `questions.json`. Question and answer text, including Polish, lives in `translations_{pl,en,de,uk}.json`. Defaults (github.io and localhost without files on disk):

| What | Where | Constant in `src/js/data.js` |
|---|---|---|
| Playing `img/` and `vid/` | Backblaze B2 `prawko-maz` | `MEDIA_CDN` |
| “Download offline” (zip + manifest) | Cloudflare R2 `prawko-packs` | `PACKS_BASE` (`https://pub-….r2.dev`) |

Packs stay on the free `r2.dev` public development URL (no paid custom domain). The old per-file B2 fetch remains in code (`OFFLINE_DOWNLOAD = 'files'`).

**Two hosts, always both** — treat the buckets as empty. The installer (`-SyncGov`) only fills the local disk (steps 1–3). It does **not** upload to B2 or R2.

### From gov.pl to the cloud (order)

PJM (sign-language) links on gov.pl are **listed, not downloaded**.

| Step | From | What | To | Tool |
|---|---|---|---|---|
| 1 | [gov.pl — driving licence](https://www.gov.pl/web/infrastruktura/prawo-jazdy) | Excel + JPG/WMV ZIPs (situational) | `C:\ProgramData\prawko\gov-cache` (`baza_pytan.xlsx`, `zip\`) | `download-gov.ps1` or `-SyncGov` |
| 2 | those ZIPs | unpack in TEMP → WebP/MP4 | `C:\ProgramData\prawko\src\media\img` and `vid` | `convert-media.ps1` |
| 3 | Excel | question JSON (media file names) | checkout `src\data\` (`parse-excel` with no `-OutDir`). `-SyncGov` writes the server and leaves the checkout; the next `-Patch` copies that JSON onto the server and leaves `media\` | `parse-excel.ps1` |
| 4 | `src\media` from step 2 | individual WebP and MP4 | Backblaze B2 `prawko-maz` → `img/` and `vid/` (online play, `MEDIA_CDN`) | `upload-media.ps1` (`.b2env`; `b2 sync --skipNewer`) |
| 5 | JSON + the same `img/` `vid/` | category zips + `manifest.json` | `%LOCALAPPDATA%\prawko\packs` | `build-media-packs.ps1` |
| 6 | that `packs` folder | zips + `manifest.json` | Cloudflare R2 `prawko-packs` (public `PACKS_BASE`, `r2.dev`) | **manually** Cloudflare dashboard → Objects → Upload (no script / wrangler) |
| 7 | optionally the same `packs` | zip archive | B2 `prawko-maz` → `packs/` | `upload-packs.ps1` — **not** the app host; B2 throttles large zips |

Order: 1 → 2 → 3 → 4 and 5 → 6. Steps 4 and 5 can run in parallel (both read converted media). 6 after 5. 7 last, if you want a B2 archive.

On macOS/Linux the same order: `download-gov.py` → `convert-media.py` → `parse-excel.py` → `upload-media.py` / `build-media-packs.py` → R2 dashboard. Paths: `/usr/local/prawko/gov-cache` or `/opt/prawko/gov-cache`; server media `/usr/local/prawko/src/media` or `/opt/prawko/src/media`.

On an **installed server** the browser fetches optional `src/local.json` (gitignored; not on github.io) from the same origin as the app — every client of that origin, not only loopback. Keys: `learnQuestionJump`, `mediaBase` (`media` = files on the server, `cdn` = Backblaze), `offlineDownload` (`packs` / `files`), optional `packsBase` (your zip host), `httpsRedirect` (`false` = HTTP 5173 serves again if HTTPS 5174 is down; no restart). Without the file: github.io uses B2+R2; a server with no media on disk needs `mediaBase: "cdn"` or `-SyncGov`. TLS certificates live in `certs/` next to the install, not under `src/` and not in `local.json`.

A viewed photo or film is stored in that browser’s Cache Storage (next/prev from `blob:`). Exception: **this computer** with `mediaBase: "media"` — the files are already on disk, so they are not copied. LAN vs WAN does not matter. github.io, another server with or without media (`cdn`), and localhost with `mediaBase: "cdn"` all cache on view. localhost with `media` and empty `src/media` is a 404, not a silent CDN fallback.

The ministry pack is missing two files: `!RS_Parking zastrzeżony.webp` and `5-9.2021.wmv` (the app looks up `5-9.2021.mp4`, question 13074). Excel names both, and the media ZIPs do not contain them. Only `5-9.2021 bis.wmv` is there, for the neighbouring question. The parser does **not** drop those questions — the Excel file name stays so the CDN or a later file can fill it.

A push to `main` runs Playwright and publishes `src/` to GitHub Pages: [anabelmaz.github.io/prawko](https://anabelmaz.github.io/prawko/). Day-to-day use is the service at [http://localhost:5173](http://localhost:5173).

---

## Data pipeline on Windows

Regenerate JSON and media with **PowerShell** (no Python and no Node in the pipeline). The installer runs these via `-SyncGov` / `-MergeGov`. Manual runs are for advanced use.

Besides the installer: media conversion needs **FFmpeg** and **cwebp** (`-SyncGov` can drop a portable FFmpeg into `tools\` if none is on PATH).

| Script | Job |
|---|---|
| `scripts/download-gov.ps1` | Excel + ZIPs from gov.pl → `C:\ProgramData\prawko\gov-cache` |
| `scripts/parse-excel.ps1` | Excel → checkout `src/data`: categories as `questionIds`, facts in `questions.json`, text in `translations_{pl,en,de,uk}.json`. No `-OutDir` does not write the server. Fills gaps by default (`-SkipTranslateGaps` disables; optional `-GeminiApiKey`) |
| `scripts/translate-questions.ps1` | Same fill standalone, or `. -LibraryOnly` + `Fill-MissingQuestionTranslations` (`-GeminiApiKey` or Google only) |
| `scripts/convert-media.ps1` | ZIP → TEMP → JPG→WebP, WMV→MP4 (TEMP deleted; does not touch PJM) |
| `scripts/merge-gov.ps1` | Append missing ministry rows (`-MergeGov`); also `. scripts\merge-gov.ps1 -LibraryOnly` |
| `scripts/filter-no-media.ps1` | **Report** questions with `media: null`. Drops rows only with `-Remove` |
| `scripts/upload-media.ps1` | Sync `img/` `vid/` to B2 `prawko-maz` (online). Default ProgramData / LocalAppData / repo; `-MediaDir`. `--skipNewer` |
| `scripts/build-media-packs.ps1` | Zips + `manifest.json` → `%LOCALAPPDATA%\prawko\packs` (not git) |
| `scripts/upload-packs.ps1` | Optional zip archive on B2 — **not** the “Download offline” host |

Parse an Excel file already on disk. The parser reads `C:\ProgramData\prawko\gov-cache\baza_pytan.xlsx` and writes the git catalog `src\data`:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\parse-excel.ps1
```

Another Excel / output folder:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\parse-excel.ps1 `
  -Excel "C:\ProgramData\prawko\gov-cache\baza_pytan.xlsx" `
  -OutDir src\data
```

Gemini — same pattern as B2: copy `scripts/geminienv.example` → `.geminienv` at the repo root (gitignored) and paste the key from [Google AI Studio](https://aistudio.google.com). Then the usual commands, **no** parameter:

```powershell
Copy-Item scripts\geminienv.example .geminienv
# set GEMINI_API_KEY=... in .geminienv
powershell -ExecutionPolicy Bypass -File .\scripts\translate-questions.ps1 -Lang uk
powershell -ExecutionPolicy Bypass -File .\scripts\parse-excel.ps1
.\Install_Prawko.windows.ps1 -SyncGov -SyncScope Questions
```

Or this run only, no file: `-GeminiApiKey "PASTE_KEY"` / `--gemini-api-key`. With neither, Google Translate stays. With a key: daily 429 switches model; when every Flash is exhausted or the key fails — stop (progress saved). Google only if you run without a key.

`-DropMissingMedia` clears JSON media names whose files are missing from local raw. Without it, Excel names stay (CDN).

Report only (does not delete questions):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\filter-no-media.ps1
```

Cold start (B2 + R2, two separate uploads):

```powershell
# .b2env at the repo root (template: scripts/b2env.example)
powershell -ExecutionPolicy Bypass -File .\scripts\upload-media.ps1
powershell -ExecutionPolicy Bypass -File .\scripts\build-media-packs.ps1
# R2 prawko-packs: Cloudflare dashboard → Objects → Upload (manifest.json + zips)
# optional zip archive on B2:
# powershell -ExecutionPolicy Bypass -File .\scripts\upload-packs.ps1
```

After the first B2 sync, set `MEDIA_CDN` in `src/js/data.js` to the URL `upload-media.ps1` prints. `PACKS_BASE` is the public R2 URL (`r2.dev`), not B2.

To refresh a running server from contrib: `-Patch` (question JSON from the clone, `media\` stays). From an export pack the same `-Patch` takes JSON from `snapshot\data`. From the ministry Excel onto the server only: `-SyncGov -SyncScope Questions` or `-SyncGov` — the checkout stays, and the next `-Patch` from the clone copies question JSON from contrib over the server. A full reinstall is not needed.

---

## Data pipeline on macOS and Linux

The installer is **`.sh`**. The rest of the pipeline is **Python** (`python3`), with no Node and no `.sh` / `.js` twins under `scripts/`. Node is only for the app server (`serve`). `gov-cache` path: `python3 scripts/download-gov.py --print-gov-data-dir`. To run them yourself from a checkout:

| Script | Job |
|---|---|
| `scripts/download-gov.py` | Excel + ZIPs from gov.pl → macOS: `/usr/local/prawko/gov-cache`; Linux: `/opt/prawko/gov-cache` |
| `scripts/parse-excel.py` | Excel → JSON (same rules as `parse-excel.ps1`; `--skip-translate-gaps` skips fill; optional `--gemini-api-key`) |
| `scripts/translate-questions.py` | Same fill standalone, or `fill_missing(data_dir, gemini_api_key=…)` |
| `scripts/convert-media.py` | ZIP → TEMP → JPG→WebP, WMV→MP4 (TEMP deleted; VideoToolbox when available; skips PJM) |
| `scripts/filter-no-media.py` | Report; delete rows only with `--remove` |
| `scripts/merge-gov.py` | Add missing ministry rows (`--merge-gov`) |
| `scripts/upload-media.py` | Sync `img/` `vid/` to B2 (online). `--skipNewer`. `--media-dir` |
| `scripts/build-media-packs.py` | Same job as `build-media-packs.ps1` (zips + manifest) |
| `scripts/upload-packs.py` | Optional zip archive on B2 — not the “Download offline” host |

```bash
python3 scripts/download-gov.py --excel-only
python3 scripts/parse-excel.py --out-dir src/data
# python3 scripts/parse-excel.py --out-dir src/data --gemini-api-key KEY
# python3 scripts/translate-questions.py --lang uk --gemini-api-key KEY
python3 scripts/convert-media.py
# python3 scripts/upload-media.py
# python3 scripts/build-media-packs.py
# R2 dashboard: Objects → Upload (manifest.json + zips)
```

---

## Data source

Questions come from the official Ministry of Infrastructure database:  
https://www.gov.pl/web/infrastruktura/prawo-jazdy

- **Catalogue date:** July 2026 (`KATALOG_dla_kandydatów_na_kierowców_072026.xlsx`; Excel last saved 15 June 2026)
- **Question text:** CC BY-SA 4.0
- **Audiovisual materials:** CC BY-NC-ND 4.0 (non-commercial, no derivatives)

## License

Application **code** is [ISC](LICENSE) (same as upstream `package.json`). Keep the copyright notice when you copy it.

Ministry **question text** is CC BY-SA 4.0. Ministry **photos and films** are CC BY-NC-ND 4.0: non-commercial, no derivatives, do not commit `src/media` to git. See the in-app “Źródło danych” page for attribution.
