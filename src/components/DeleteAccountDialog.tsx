import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle } from "lucide-react";
import {
  AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deleteMyAccount } from "@/lib/account-deletion.functions";
import { DELETE_CONFIRMATION_WORD, DELETION_EFFECTS, DELETION_KEPT, isDeleteConfirmation } from "@/lib/account-deletion";

/** Duas etapas: explicação e, depois, confirmação digitando EXCLUIR. */
export function DeleteAccountDialog({ open, onOpenChange, onDeleted }: {
  open: boolean; onOpenChange: (open: boolean) => void; onDeleted: () => void | Promise<void>;
}) {
  const [step, setStep] = useState<1 | 2>(1);
  const [text, setText] = useState("");
  const remove = useServerFn(deleteMyAccount);
  const mutation = useMutation({
    mutationFn: () => remove({ data: { confirmation: text } }),
    onSuccess: () => onDeleted(),
  });
  const close = (next: boolean) => {
    if (mutation.isPending) return;
    if (!next) { setStep(1); setText(""); mutation.reset(); }
    onOpenChange(next);
  };

  return (
    <AlertDialog open={open} onOpenChange={close}>
      <AlertDialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 text-left text-destructive">
            <AlertTriangle className="size-5 shrink-0" />
            {step === 1 ? "Excluir minha conta" : "Confirmar exclusão"}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-left text-foreground">
            A exclusão é <b>permanente</b> e <b>não pode ser desfeita</b>.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {step === 1 ? (
          <div className="space-y-3 text-sm text-foreground">
            <ul className="list-disc space-y-1.5 pl-5">
              {DELETION_EFFECTS.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <p className="text-xs text-muted-foreground">{DELETION_KEPT}</p>
            <p className="text-xs text-muted-foreground">
              Mais detalhes em{" "}
              <Link to="/delete-account" className="text-primary underline underline-offset-2">Exclusão de conta</Link>.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <label htmlFor="delete-account-confirm" className="text-sm text-foreground">
              Para confirmar, digite <b>{DELETE_CONFIRMATION_WORD}</b>
            </label>
            <Input id="delete-account-confirm" value={text} onChange={(e) => setText(e.target.value)}
              autoComplete="off" autoCapitalize="characters" disabled={mutation.isPending} placeholder={DELETE_CONFIRMATION_WORD} />
            {mutation.isError && (
              <p role="alert" className="text-sm text-destructive">
                Sua conta não foi excluída. {mutation.error instanceof Error ? mutation.error.message : "Tente novamente."}
              </p>
            )}
          </div>
        )}

        <AlertDialogFooter className="gap-2">
          <Button type="button" variant="outline" disabled={mutation.isPending} onClick={() => close(false)}>Cancelar</Button>
          {step === 1 ? (
            <Button type="button" variant="destructive" onClick={() => setStep(2)}>Continuar</Button>
          ) : (
            <Button type="button" variant="destructive" disabled={!isDeleteConfirmation(text) || mutation.isPending}
              onClick={() => mutation.mutate()}>
              {mutation.isPending ? "Excluindo..." : "Excluir definitivamente"}
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
