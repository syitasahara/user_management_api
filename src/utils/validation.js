export const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
};
export const isValidPassword = (pw) => {
  return (
    typeof pw === "string" &&
    pw.length >= 8 &&
    /\d/.test(pw) &&
    /[A-Za-z]/.test(pw)
  );
};
