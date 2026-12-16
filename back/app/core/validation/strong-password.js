export function registerStrongPassword(ajv) {
  ajv.addKeyword({
    keyword: "strongPassword",
    type: "string",
    schemaType: "boolean",

    validate(enabled, password) {
      if (!enabled) {
        return true;
      }

      const hasUppercase = password.match(/[A-Z]/) !== null;
      const hasLowercase = password.match(/[a-z]/) !== null;
      const hasNumber = password.match(/[0-9]/) !== null;

      return (
        password.length >= 8 &&
        hasUppercase &&
        hasLowercase &&
        hasNumber
      );
    },
  });
}