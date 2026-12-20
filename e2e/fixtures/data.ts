export const ROUTE = { from: 'Мінск', to: 'Віцебск' };
export const BAD_EMAILS = ['', 'abc', 'a@', '@b.by', 'a b@c.by', 'a@b'];
export const NAMES = {
  valid: 'Иван Иванов',
  boundaryMin: 'Ян',
  boundaryMax: 'А'.repeat(100),
  tooLong: 'А'.repeat(300),
  xss: '<script>alert(1)</script>',
};
export const PHONES = { valid: '+375291234567', short: '12345', letters: 'abcdefg', empty: '' };
export const isApiTrips = (url: URL) => url.pathname === '/trips' && url.port !== '5173';
