import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { deleteAccountInput } from "./account-deletion";

/** Exclui a conta da sessão autenticada. Nenhum identificador de usuário vem do cliente. */
export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => deleteAccountInput.parse(input))
  .handler(async ({ context }) => {
    const { deleteAccountCompletely } = await import("./account-deletion.server");
    await deleteAccountCompletely(context.userId);
    return { ok: true };
  });
