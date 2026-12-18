// Regras da exclusão definitiva de conta, compartilhadas pelo app, pelo servidor e pela página pública.
import { z } from "zod";

export const DELETE_CONFIRMATION_WORD = "EXCLUIR";

export function isDeleteConfirmation(text: string): boolean {
  return text.trim().toUpperCase() === DELETE_CONFIRMATION_WORD;
}

/** O cliente só envia a confirmação; a conta é sempre a da sessão autenticada no servidor. */
export const deleteAccountInput = z
  .object({ confirmation: z.string().max(40) })
  .strict()
  .refine((v) => isDeleteConfirmation(v.confirmation), { message: "Digite EXCLUIR para confirmar." });

/** O que acontece na exclusão — mesmo texto no app e na página pública. */
export const DELETION_EFFECTS = [
  "Seu perfil, fotos, biografia, telefone, idade e localização são apagados.",
  "Suas mensagens, as avaliações que você deu e recebeu, presenças, seguidores, bloqueios, denúncias que você fez e notificações são apagados.",
  "Os jogos que você organiza são excluídos para todos os participantes, com as conversas, presenças e avaliações desses jogos.",
  "Você sai dos jogos de outras pessoas; esses jogos continuam.",
  "Seu login (telefone ou Google) é removido e você sai de todos os aparelhos.",
] as const;

export const DELETION_KEPT =
  "Denúncias feitas por outras pessoas sobre você permanecem para moderação, sem vínculo com a sua conta.";

export const ACCOUNT_BUCKETS = ["avatars", "peladas", "chat"] as const;
export type AccountBucket = (typeof ACCOUNT_BUCKETS)[number];

export type AccountDeletionDeps = {
  listFiles(bucket: AccountBucket, userId: string): Promise<string[]>;
  /** Arquivos na pasta do usuário que ainda pertencem a jogos de outras pessoas. */
  sharedFiles(userId: string): Promise<Set<string>>;
  removeFiles(bucket: AccountBucket, paths: string[]): Promise<void>;
  deleteData(userId: string): Promise<void>;
  accountExists(userId: string): Promise<boolean>;
};

/**
 * Arquivos primeiro, dados e login depois: se algo falhar a conta continua existindo e o pedido
 * pode ser repetido. Só retorna quando o login realmente deixou de existir.
 */
export async function runAccountDeletion(deps: AccountDeletionDeps, userId: string): Promise<void> {
  if (!/^[0-9a-f-]{36}$/i.test(userId)) throw new Error("Conta inválida");
  const shared = await deps.sharedFiles(userId);
  for (const bucket of ACCOUNT_BUCKETS) {
    const files = (await deps.listFiles(bucket, userId)).filter(
      (path) => path.startsWith(`${userId}/`) && !(bucket === "peladas" && shared.has(path)),
    );
    if (files.length) await deps.removeFiles(bucket, files);
  }
  await deps.deleteData(userId);
  if (await deps.accountExists(userId)) throw new Error("A conta não foi excluída");
}
