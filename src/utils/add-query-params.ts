export const addQueryParams = (
  path: string,
  params: {[key: string]: any} = {},
): string => {
  const domain = 'https://example.com';
  const urlObj = new URL(`${domain}${path}`);
  Object.keys(params).forEach(key => {
    const value = params[key];
    if (
      value !== undefined &&
      value !== null &&
      !Number.isNaN(value) &&
      value !== ''
    ) {
      urlObj.searchParams.append(key, String(value));
    }
  });
  return urlObj.toString().replace(domain, '');
};
