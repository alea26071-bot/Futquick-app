export const EXISTING_PHONE_MESSAGE =
  "Este telefone já tem uma conta. Entre com seu telefone e PIN.";

type SignupResult = {
  data?: { user?: { identities?: unknown[] | null } | null };
  error?: { message?: string; code?: string; status?: number } | null;
};

/** O Auth pode ocultar contas existentes retornando um usuário sem identities. */
export function isExistingPhoneSignup(result: SignupResult): boolean {
  const error = result.error;
  const message = error?.message?.toLowerCase() ?? "";
  const code = error?.code?.toLowerCase() ?? "";
  if (
    code === "user_already_exists" ||
    message.includes("already registered") ||
    message.includes("already exists") ||
    message.includes("user already") ||
    message.includes("email address is already") ||
    message.includes("duplicate key")
  )
    return true;

  const user = result.data?.user;
  return !error && !!user && Array.isArray(user.identities) && user.identities.length === 0;
}
