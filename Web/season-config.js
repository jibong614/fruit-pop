// Keep season definitions in one place. A season stays active until another
// season starts; add the next season here to rotate effects without changing
// game rules or player settings.
window.FRUIT_POP_SEASONS = [
  {
    id: 'strong-magnet-2026',
    seasonNumber: 1,
    icon: 'assets/seasons/magnet.png',
    title: '강력한 자석',
    startsAt: '2026-12-10T00:00:00+09:00',
    effects: { magnet: true },
    description: [
      '이번 시즌엔 자석효과가 기본기능으로 들어갑니다.',
      '같은과일은 서로 끌어당깁니다.'
    ]
  }
];
