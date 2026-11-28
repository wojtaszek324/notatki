// Lista przedmiotów. `gotowy` = przedmiot ma już treść na stronie.
export interface Subject {
  slug: string;
  nazwa: string;
  skrot: string;
  opis: string;
  gotowy: boolean;
}

export const subjects: Subject[] = [
  { slug: 'mechanika', nazwa: 'Mechanika ogólna', skrot: 'MO', opis: 'Statyka, kinematyka, dynamika, drgania', gotowy: false },
  { slug: 'wytrzymka', nazwa: 'Wytrzymałość materiałów', skrot: 'WM', opis: 'Naprężenia, zginanie, skręcanie, wyboczenie', gotowy: false },
  { slug: 'pkm', nazwa: 'PKM', skrot: 'PKM', opis: 'Połączenia, wały, łożyska, przekładnie', gotowy: false },
  { slug: 'plyny', nazwa: 'Mechanika płynów', skrot: 'MP', opis: 'Hydrostatyka, Bernoulli, straty, opór', gotowy: true },
  { slug: 'termo', nazwa: 'Termodynamika', skrot: 'TD', opis: 'Zasady termodynamiki, gazy, obiegi', gotowy: false },
  { slug: 'silniki', nazwa: 'Silniki samochodowe', skrot: 'SS', opis: 'Wskaźniki pracy, układ korbowy, spalanie', gotowy: false },
  { slug: 'budowa', nazwa: 'Budowa samochodów', skrot: 'BS', opis: 'Sprzęgło, skrzynie, zawieszenia, hamulce', gotowy: false },
  { slug: 'teoria-ruchu', nazwa: 'Teoria ruchu', skrot: 'TR', opis: 'Opory, bilans mocy, hamowanie, przyczepność', gotowy: false },
  { slug: 'ev-hev', nazwa: 'Napędy elektryczne i hybrydowe', skrot: 'EV', opis: 'Hybrydy, silniki elektryczne, baterie', gotowy: false },
];

export const subjectBySlug = (slug: string) => subjects.find((s) => s.slug === slug);
