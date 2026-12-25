/** Same palette as the website, so both feel like one product. */
export const light = {
  wool: '#faf8f7',
  woolDark: '#f0ebe9',
  /** Cards and fields, on top of `wool`. */
  surface: '#ffffff',
  line: '#e5dedb',
  /** The brand colour as text, icons and selected tabs. */
  madder: '#9c1f45',
  /** The brand colour as a fill, always under white text. */
  madderFill: '#9c1f45',
  majorelle: '#2346a0',
  majorelleSoft: '#e8edf9',
  olive: '#4f6128',
  oliveSoft: '#edf0e1',
  ink: '#231619',
  muted: '#6b5f62',
  danger: '#b42318',
  dangerSoft: '#fdecea',
  warning: '#7a5200',
  warningSoft: '#fdf6dd',
};

export type Colors = typeof light;

/** The same dyes at night: a dark wool ground, with the colours lifted so text stays readable. */
export const dark: Colors = {
  wool: '#171012',
  woolDark: '#2c2125',
  surface: '#21181b',
  line: '#3b2e32',
  madder: '#f28fac',
  madderFill: '#b02a54',
  majorelle: '#a9bff5',
  majorelleSoft: '#1f2a47',
  olive: '#c3d694',
  oliveSoft: '#2a3119',
  ink: '#f6eeec',
  muted: '#b9abad',
  danger: '#ffb4a9',
  dangerSoft: '#45201c',
  warning: '#f3cf7f',
  warningSoft: '#3a2d10',
};

export const white = '#ffffff';
