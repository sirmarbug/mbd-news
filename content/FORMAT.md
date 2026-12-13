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
      "url": "https://...",
      "description": "2–4 zdania opisu fabuły własnymi słowami (ekran szczegółów).",
      "filmweb": { "rating": 7.4, "votes": 12500, "url": "https://www.filmweb.pl/film/..." },
      "image": "https://.../plakat.jpg",
      "trailer": { "youtubeId": "dQw4w9WgXcQ" }
    }
  ]
}
```

- Pola `description`, `filmweb`, `image` i `trailer` są opcjonalne. Wpisuj je tylko wtedy, gdy dane zostały znalezione; brak pola jest lepszy niż zgadywanie.
- `filmweb.rating` to średnia ocen ze strony tytułu na filmweb.pl (skala 1–10), `votes` to liczba ocen, `url` to adres tej strony.
- `image` to adres plakatu albo grafiki tytułu (np. `og:image` ze strony tytułu na Filmwebie lub u dystrybutora).
- `trailer.youtubeId` to identyfikator oficjalnego zwiastunu na YouTube (11 znaków z adresu `youtube.com/watch?v=…`), najlepiej po polsku.
- `where`: `Kino`, `Netflix`, `HBO Max`, `Prime Video` albo `Apple TV`.
- `kind`: `Film` albo `Serial`.
- `pick: true` ma jeden tytuł: „Wybór tygodnia”.

## Wydarzenia: `content/wydarzenia/RRRR-MM-DD.json` (data poniedziałku)

Tygodniowy przegląd wydarzeń w Kielcach i okolicy, publikowany w niedzielę wieczorem na tydzień od poniedziałku do niedzieli.

```json
{
  "date": "2026-12-14",
  "until": "2026-12-20",
  "headline": "Jedno zdanie: najważniejsze w tym tygodniu.",
  "items": [
    {
      "pick": true,
      "title": "Nazwa wydarzenia",
      "category": "miasto",
      "start": "2026-12-14",
      "end": "2026-12-20",
      "time": "18:00",
      "place": "Rynek",
      "town": "Kielce",
      "price": "wstęp wolny",
      "description": "1–2 zdania własnymi słowami.",
      "url": "https://..."
    }
  ],
  "next": [
    { "title": "…", "category": "kultura", "start": "2026-12-21", "place": "KCK" }
  ],
  "sources": [{ "name": "Nazwa źródła", "url": "https://..." }]
}
```

- `category`: `miasto`, `kultura`, `sport`, `rodzina`, `targi` albo `okolica` (wszystko poza Kielcami).
- `start` jest wymagany. `end` podaj tylko przy wydarzeniach trwających kilka dni: trafiają wtedy do grupy „Przez cały tydzień”. Pozostałe są pogrupowane dzień po dniu i posortowane według `time`.
- Każde wydarzenie z `items` musi wypadać w okresie `date`–`until`. `next` („Zaraz potem”) to 2–4 pozycje z kolejnych dni, opcjonalnie.
- `time`: `GG:MM` albo `GG:MM–GG:MM`; pomiń, jeśli źródło nie podaje godziny. `town` pomiń dla Kielc.
- `pick: true` ma najwyżej jedno wydarzenie: trafia na ciemną kartę „Wybór tygodnia”.
- Pola `time`, `end`, `town`, `price`, `description`, `url`, `next`, `sources` są opcjonalne. Brak pola jest lepszy niż zgadywanie.

## Przechowywanie

Prasówka: 7 dni. Polecajki i wydarzenia: 28 dni.

## Sprawdzenie przed pushem

```bash
node scripts/validate.mjs content/prasowka/RRRR-MM-DD.json
```

Skrypt nie wymaga `npm install`. Workflow `Publikacja` sprawdza wszystkie pliki i nie opublikuje strony, jeśli któryś jest błędny.
