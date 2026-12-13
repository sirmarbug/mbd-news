# Format wydań

Zaplanowane zadania zapisują tu jeden plik JSON na wydanie i robią `git push` na `main`.
Nazwa pliku to data wydania: `RRRR-MM-DD.json`. Resztę robi GitHub Actions.

## Prasówka: `content/prasowka/RRRR-MM-DD.json`

```json
{
  "date": "2026-12-14",
  "title": "Codziennik AI",
  "readingMinutes": 9,
  "sections": [
    {
      "id": "ai",
      "name": "AI",
      "items": [
        {
          "lead": true,
          "title": "Nagłówek wiadomości",
          "summary": "Do 6 zdań streszczenia. Nowa linia zaczyna nowy akapit.",
          "sources": [{ "name": "Nazwa serwisu", "url": "https://..." }]
        }
      ]
    }
  ]
}
```

- `id` działu (decyduje o kolorze kropki): `apple`, `nowe-technologie`, `ai`, `gry-wideo`, `motoryzacja`, `nauka`, `pilka-nozna`, `inne`.
- Kolejność działów w pliku to kolejność w aplikacji.
- `lead: true` ma najwyżej jedna wiadomość: trafia na ciemną kartę „najważniejsze dziś”. Bez niej wybierana jest pierwsza.
- Każda wiadomość musi mieć co najmniej jedno źródło z adresem.

## Polecajki: `content/polecajki/RRRR-MM-DD.json` (data piątku)

```json
{
  "date": "2026-12-18",
  "validUntil": "2026-12-20",
  "items": [
    {
      "pick": true,
      "title": "Tytuł",
      "kind": "Film",
      "where": "Netflix",
      "genre": "komedia",
      "why": "Jedno, dwa zdania: dlaczego warto.",
      "url": "https://..."
    }
  ]
}
```

- `where`: `Kino`, `Netflix`, `HBO Max`, `Prime Video` albo `Apple TV`.
- `kind`: `Film` albo `Serial`.
- `pick: true` ma jeden tytuł: „Wybór tygodnia”.

## Przechowywanie

Prasówka: 7 dni. Polecajki: 28 dni. Starsze pliki usuwa workflow `Publikacja` (codziennie po północy i przy każdym pushu).

## Sprawdzenie przed pushem

```bash
node scripts/validate.mjs content/prasowka/RRRR-MM-DD.json
```

Skrypt nie wymaga `npm install`. Workflow `Publikacja` sprawdza wszystkie pliki i nie opublikuje strony, jeśli któryś jest błędny.
