/* build3dPl: Polish texts of the 3D assembly page. They are kept out of the main dictionary because that one is
   part of every page, and these are needed on this page only. */
export const build3dPl = {
  title: 'Złóż komputer w 3D',
  lead: 'Zobacz, gdzie wchodzi każda część, jak ją obrócić i po czym poznać, że siedzi. Potem ułóż cały komputer samodzielnie.',
  metaExtra: 'Piętnaście kroków z animacją, tryb ćwiczeń i widok rozłożony.',
  metaCta: ['Złóż go krok po kroku.', 'Obróć, przybliż i sprawdź.'],
  titleHints: ['montaż PC krok po kroku', 'symulator montażu PC'],

  modes: 'Tryb pracy',
  mode: { guide: 'Składanie', practice: 'Ćwiczenie', free: 'Obejrzyj' },

  stage: {
    label: (step: string) => `Scena 3D: ${step}. Opis tego, co widać, jest w tekście kroku.`,
    practiceLabel: 'Scena 3D: części i miejsca do ćwiczenia. To samo wybierzesz z list pod sceną.',
    freeLabel: 'Scena 3D: gotowy komputer. Części wybierzesz też z listy pod sceną.',
    loading: 'Wczytuję scenę 3D…',
    fallbackTitle: 'Wersja bez 3D',
    fallback:
      'Twoja przeglądarka nie uruchomiła WebGL, więc zamiast sceny widzisz rysunki. Kroki, opisy i ćwiczenie działają tak samo.',
    hintTouch: 'Przesuń palcem w bok, aby obrócić. Dwa palce przybliżają.',
    hintMouse: 'Przeciągnij, aby obrócić. Ctrl i kółko myszy przybliżają.',
  },

  view: {
    group: 'Ustawienie kamery',
    left: 'Obróć w lewo',
    right: 'Obróć w prawo',
    up: 'Spójrz wyżej',
    down: 'Spójrz niżej',
    in: 'Przybliż',
    out: 'Oddal',
    reset: 'Ustaw widok od nowa',
    full: 'Pełny ekran',
    leaveFull: 'Zamknij pełny ekran',
  },

  play: {
    back: 'Wstecz',
    next: 'Dalej',
    play: 'Pokaż ruch',
    again: 'Pokaż jeszcze raz',
    pause: 'Zatrzymaj',
    scrub: 'Ruch części: przesuń, aby zobaczyć go powoli',
    auto: 'Odtwórz całość',
    autoStop: 'Zatrzymaj odtwarzanie',
    restart: 'Od początku',
    steps: 'Kroki montażu',
    stepOf: (current: number, total: number) => `Krok ${current} z ${total}`,
    jump: (index: number, title: string) => `Krok ${index}: ${title}`,
    finished: 'To był ostatni krok. Teraz spróbuj samodzielnie w trybie ćwiczenia.',
    toPractice: 'Przejdź do ćwiczenia',
  },

  facts: {
    where: 'Gdzie',
    how: 'Jak ustawić',
    done: 'Po czym poznasz, że siedzi',
    mistake: 'Częsty błąd',
    guide: 'Pełny opis w poradniku',
    sources: 'Źródło',
  },

  practice: {
    title: 'Ułóż to samodzielnie',
    lead: 'Wybierz część, a potem miejsce, w które wchodzi. Kolejność też się liczy.',
    parts: '1. Część',
    places: '2. Miejsce',
    pickPart: 'Najpierw wybierz część.',
    pickPlace: (part: string) => `${part}: wskaż miejsce na liście albo w scenie.`,
    right: (part: string) => `Dobrze. ${part}: na swoim miejscu.`,
    wrongPlace: 'Nie tutaj',
    tooEarly: 'Jeszcze nie teraz',
    correct: 'Dobrze',
    placed: 'włożone',
    progress: (done: number, total: number) => `${done} z ${total} części`,
    mistakes: (count: number) => `Pomyłki: ${count}`,
    hint: 'Podpowiedz następną część',
    hintText: (part: string) => `Teraz pora na: ${part}.`,
    finishedTitle: 'Komputer złożony',
    finished: (firstTry: number, total: number) =>
      `Za pierwszym razem: ${firstTry} z ${total}. Przed prawdziwym montażem przejrzyj jeszcze kroki z pomyłkami.`,
    finishedClean: 'Wszystko za pierwszym razem. Możesz brać śrubokręt do ręki.',
    best: (best: number, total: number, runs: number) =>
      `Twój najlepszy wynik: ${best} z ${total}. Ukończone próby: ${runs}. Zapis zostaje tylko w tej przeglądarce.`,
    again: 'Zacznij od nowa',
  },

  free: {
    title: 'Obejrzyj gotowy komputer',
    lead: 'Obracaj, przybliżaj i klikaj części. Każda ma krótki opis i link do poradnika.',
    explode: 'Rozłóż na części',
    collapse: 'Złóż z powrotem',
    parts: 'Części',
    none: 'Wybierz część na liście albo kliknij ją w scenie.',
  },

  settings: {
    title: 'Ustawienia sceny',
    board: 'Rozmiar płyty',
    socket: 'Podstawka',
    sockets: {
      AM5: 'AM5 (AMD)',
      AM4: 'AM4 (AMD, piny)',
      LGA: 'LGA1700 / 1851 (Intel)',
    },
    socketShort: {
      AM5: 'AM5',
      AM4: 'AM4',
      LGA: 'Intel LGA',
    },
    cooling: 'Chłodzenie',
    radiator: 'Chłodnica',
    air: 'Powietrzne, wieża',
    aio: 'Wodne AiO',
    load: 'Wczytaj mój zestaw',
    loaded: 'Wczytano rozmiar płyty, podstawkę, chłodzenie i długość karty z konfiguratora.',
    nothing: 'Na tym urządzeniu nie ma zapisanego zestawu.',
    configurator: 'Otwórz konfigurator',
    note: 'Scena pokazuje typową obudowę typu tower. Osłona zasilacza jest wycięta, żeby było go widać. Twoje części mogą wyglądać inaczej, ale miejsca i kolejność są takie same.',
  },

  text: {
    title: 'Wszystkie kroki jako tekst',
    lead: 'Ta sama instrukcja do przeczytania albo wydrukowania: płyta ATX i chłodzenie powietrzne.',
    show: 'Pokaż w 3D',
  },
};
