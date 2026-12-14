<p align="center"><img src="branding/logo-mark.svg" width="120" alt="Logo MBD News"></p>

# MBD News

Codzienna prasówka (5:00), weekendowe polecajki filmowe (piątek, 16:00) i tygodniowy przegląd wydarzeń w Kielcach (niedziela wieczorem) jako aplikacja PWA. Treści dodają zaplanowane zadania Claude, a publikacją i sprzątaniem zajmuje się GitHub Actions.

## Jak to działa

1. Zadanie zapisuje wydanie w `content/prasowka/`, `content/polecajki/` albo `content/wydarzenia/` (format: [`content/FORMAT.md`](content/FORMAT.md)) i robi `git push`.
2. Workflow `Publikacja` usuwa wydania po okresie przechowywania (prasówka 7 dni, polecajki i wydarzenia 28 dni), buduje aplikację i publikuje ją na GitHub Pages.
3. Czytelnicy otwierają stronę i mogą dodać ją do ekranu głównego jako aplikację.

## Pierwsze uruchomienie

1. Utwórz publiczne repo `sirmarbug/mbd-news` i wypchnij ten kod na `main`.
2. W repo: Settings › Pages › Source: **GitHub Actions**.
3. Opcjonalnie własna domena: Settings › Pages › Custom domain (np. `news.bugajski.dev`) i rekord CNAME u dostawcy DNS wskazujący na `sirmarbug.github.io`.

## Lokalnie

```bash
npm install
npm run dev      # buduje indeks z content/ i uruchamia Vite
npm run build    # wersja produkcyjna do dist/
npm run prune    # ręczne sprzątanie starych wydań
```

## Ustawienia

Zakładka Ustawienia pozwala wybrać motyw: System (zgodnie z ustawieniem urządzenia, domyślny), Jasny albo Ciemny; wybór jest zapisywany na urządzeniu i pokazuje wersję aplikacji z `package.json`.

## Struktura

- `src/` aplikacja Vue 3 (Vite, vue-router, vite-plugin-pwa)
- `content/` wydania w JSON
- `scripts/` budowa indeksu i sprzątanie
- `branding/` logo
