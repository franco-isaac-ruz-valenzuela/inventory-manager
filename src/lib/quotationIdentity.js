// A quotation names the person selling, rather than the account's inventory role.
export function getQuotationSellerName(user, profileName = '') {
  if (!user) return '';
  const usableName = value => {
    const name = String(value || '').trim();
    return name && !/^(usuario|jefe de bodega)$/i.test(name) ? name : '';
  };
  const registeredName = usableName(profileName) || usableName(user.displayName);
  if (registeredName) return registeredName;
  const email = String(user.email || '').trim().toLowerCase();
  if (user.uid === 'TadrO5T20Ka4g1vRUfDZBeNl5q22' || email === 'franco.ruz.valenzuela@gmail.com') return 'Franco Ruz';
  if (user.uid === 'M5qscStYVWcZsm1gSFF2sMmN3Ek1' || email === 'msilva@leker.cl') return 'Marcial Silva';
  return email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\p{L}/gu, letter => letter.toUpperCase()) || 'Vendedor';
}
