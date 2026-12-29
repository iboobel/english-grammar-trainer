const paths = {
  arrow: 'M4 12h15M13 6l6 6-6 6',
  back: 'm14 5-7 7 7 7',
  book: 'M12 5v15M3 4c4-1 6 0 9 1 3-1 5-2 9-1v14c-4-1-6 0-9 2-3-2-5-3-9-2Z',
  check: 'm5 12 5 5L20 7',
  cross: 'm6 6 12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  repeat: 'M4 10a8 8 0 1 1 1 8M4 4v6h6',
  sound: 'm11 5-6 4H2v6h3l6 4ZM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
};

export const Icon = ({ name }: { name: keyof typeof paths }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
);
