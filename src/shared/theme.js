// Adelaide University V2 brand tokens. Flat colours only: no gradients, no glass.
export const tokens = {
  // brand
  darkBlue:   '#140F50',
  white:      '#FFFFFF',
  purple:     '#836BFF',
  brightBlue: '#1448FF',
  limestone:  '#F8EFE0',
  pageBg:     '#F4F3F7',
  // text and lines
  text:       '#140F50',
  textMuted:  '#5A5780', // AA on white and page grey
  border:     '#D9D6E6',
  // semantic
  correct:    '#1F7A4D',
  incorrect:  '#B3261E',
  // fonts
  fontHeadline: "'Barlow Condensed', 'Arial Narrow', Arial, sans-serif",
  fontBody:     "'Roboto Serif', Georgia, serif",
  // shape
  radius:      4,
  plankShadow: '0 2px 0 rgba(20,15,80,0.10)',
}

// Legacy exports, remapped to tokens so existing imports keep compiling.
export const colors = {
  darkBlue:     tokens.darkBlue,
  brightBlue:   tokens.brightBlue,
  purple:       tokens.purple,
  limestone:    tokens.limestone,
  white:        tokens.white,
  bg:           tokens.pageBg,
  bgFlat:       tokens.pageBg,
  glass:        tokens.white,
  glassInner:   tokens.textMuted,
  glassHover:   tokens.darkBlue,
  glassAccent:  tokens.limestone,
  border:       tokens.border,
  borderInner:  tokens.border,
  borderAccent: tokens.purple,
  text:         tokens.text,
  textMuted:    tokens.textMuted,
  textDim:      tokens.textMuted,
  accentText:   tokens.brightBlue,
  inputBg:      tokens.white,
  inputBorder:  tokens.border,
  headerBg:     tokens.darkBlue,
}

export const playerTheme = {
  headerBg:      tokens.darkBlue,
  headerText:    tokens.white,
  tabBg:         tokens.white,
  tabActiveBg:   tokens.darkBlue,
  tabActiveText: tokens.white,
  tabText:       tokens.textMuted,
  contentBg:     tokens.pageBg,
  footerBg:      tokens.darkBlue,
  footerText:    tokens.white,
  shelfBg:       tokens.darkBlue,
  cardBg:        tokens.white,
  cardBorder:    tokens.border,
}

export const builderTheme = {
  bg:           tokens.pageBg,
  surface:      tokens.white,
  surfaceInner: tokens.pageBg,
  headerBg:     tokens.darkBlue,
  headerBorder: tokens.border,
  headerText:   tokens.white,
  accent:       tokens.brightBlue,
  accentPurple: tokens.purple,
  accentLight:  tokens.limestone,
  border:       tokens.border,
  borderInner:  tokens.border,
  text:         tokens.text,
  textMuted:    tokens.textMuted,
  textDim:      tokens.textMuted,
  inputBg:      tokens.white,
  inputBorder:  tokens.border,
}
