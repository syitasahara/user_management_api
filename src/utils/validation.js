export const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
};
export const isValidPassword = (pw) => {
  // minimal 8 chars, setidaknya 1 huruf & 1 angka (ubah sesuai kebutuhan)
  return (
    typeof pw === "string" &&
    pw.length >= 8 &&
    /\d/.test(pw) &&
    /[A-Za-z]/.test(pw)
  );
};
