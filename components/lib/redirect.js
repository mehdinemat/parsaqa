const PROTECTED_PREFIXES = ["/dashboard", "/admin_dashboard"];

export const sanitizeRedirectPath = (path) => {
  const target = path || "/";
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) =>
      target === prefix ||
      target.startsWith(`${prefix}/`) ||
      target.startsWith(`${prefix}?`),
  );
  return isProtected ? "/" : target;
};

export const buildLoginUrl = (asPath) =>
  `/login?redirect=${encodeURIComponent(sanitizeRedirectPath(asPath))}`;

export const buildAskExpertUrl = (isUserLogin) =>
  isUserLogin ? "/new_question" : buildLoginUrl("/new_question");
