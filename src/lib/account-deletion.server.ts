import { runAccountDeletion, type AccountBucket } from "./account-deletion";

const FAIL = "Não foi possível excluir a conta. Nada foi concluído; tente novamente.";

/** Exclusão real: arquivos, dados e login. Usada pelo próprio usuário e pela administração. */
export async function deleteAccountCompletely(userId: string): Promise<void> {
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");

  const listFolder = async (bucket: AccountBucket, folder: string, depth: number): Promise<string[]> => {
    const out: string[] = [];
    for (let offset = 0; ; offset += 1000) {
      const { data, error } = await db.storage.from(bucket).list(folder, { limit: 1000, offset });
      if (error) throw new Error(FAIL);
      for (const item of data ?? []) {
        const path = `${folder}/${item.name}`;
        if (item.id) out.push(path);
        else if (depth < 4) out.push(...(await listFolder(bucket, path, depth + 1)));
      }
      if ((data?.length ?? 0) < 1000) return out;
    }
  };

  try {
    await runAccountDeletion(
      {
        listFiles: (bucket, id) => listFolder(bucket, id, 0),
        sharedFiles: async (id) => {
          const marker = `/peladas/${id}/`;
          const [games, templates] = await Promise.all([
            db.from("peladas").select("photo_url").neq("organizer_id", id).like("photo_url", `%${marker}%`),
            db.from("pelada_templates").select("photo_url").neq("organizer_id", id).like("photo_url", `%${marker}%`),
          ]);
          if (games.error || templates.error) throw new Error(FAIL);
          const kept = new Set<string>();
          for (const row of [...(games.data ?? []), ...(templates.data ?? [])]) {
            const match = /\/peladas\/([^?]+)/.exec(row.photo_url ?? "");
            if (match?.[1]) kept.add(decodeURIComponent(match[1]));
          }
          return kept;
        },
        removeFiles: async (bucket, paths) => {
          for (let i = 0; i < paths.length; i += 100) {
            const { error } = await db.storage.from(bucket).remove(paths.slice(i, i + 100));
            if (error) throw new Error(FAIL);
          }
        },
        deleteData: async (id) => {
          const { error } = await db.rpc("delete_account", { _user_id: id });
          if (error) throw new Error(FAIL);
        },
        accountExists: async (id) => {
          const { data } = await db.auth.admin.getUserById(id);
          return !!data?.user;
        },
      },
      userId,
    );
  } catch (error) {
    console.error("[excluir-conta] falhou", error instanceof Error ? error.message : "erro");
    throw new Error(FAIL);
  }
}
