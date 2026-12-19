import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Camera, ChevronRight, Download, LogOut, Share, ShieldCheck, SquarePlus } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { ResponsibleFooter } from "@/components/Brand";
import { useInstall } from "@/hooks/use-install";
import { useSession } from "@/hooks/use-session";
import { getBackend } from "@/lib/backend";
import { pageHead } from "@/lib/head";
import { squareJpeg } from "@/lib/image";

export const Route = createFileRoute("/_authenticated/perfil")({
  head: () => pageHead("Perfil", "Sua conta e preferências.", { noindex: true }),
  component: ProfilePage,
});

const since = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });

function ProfilePage() {
  const { profile, signOut } = useSession();
  const qc = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["profile"] });
  const fail = (e: unknown) => toast.error(e instanceof Error ? e.message : "Não foi possível salvar.");

  const photo = useMutation({
    mutationFn: async (file: File) => {
      if (!profile) return;
      await getBackend().uploadAvatar(profile.id, await squareJpeg(file));
    },
    onSuccess: () => {
      toast.success("Foto atualizada.");
      return refresh();
    },
    onError: fail,
  });

  if (!profile) return null;
  const initials = profile.name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="mx-auto max-w-md">
      <h1 className="animate-rise text-2xl font-bold">Perfil</h1>

      <section
        className="glass mt-6 flex animate-rise flex-col items-center rounded-3xl px-6 py-7 text-center"
        style={{ "--i": 1 } as React.CSSProperties}
      >
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          disabled={photo.isPending}
          aria-label="Trocar foto"
          className="press relative"
        >
          <span className="flex size-24 items-center justify-center overflow-hidden rounded-full bg-secondary font-display text-2xl font-bold ring-2 ring-border">
            {profile.avatarUrl ? <img src={profile.avatarUrl} alt="" className="size-full object-cover" /> : initials}
          </span>
          <span className="cta absolute -bottom-0.5 -right-0.5 flex size-8 items-center justify-center rounded-full ring-4 ring-background">
            <Camera className="size-4" aria-hidden />
          </span>
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          className="hidden"
          data-testid="avatar-input"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) photo.mutate(file);
          }}
        />
        <p className="mt-2 text-xs text-muted-foreground">
          {photo.isPending ? "Enviando foto…" : "Toque para trocar a foto"}
        </p>
        <h2 className="mt-3 text-xl font-bold">{profile.name}</h2>
        <p className="text-sm text-muted-foreground">{profile.email}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2 text-[11px] font-semibold">
          <span className="rounded-full border border-success/30 bg-success/10 px-3 py-1 text-success">
            {profile.isAdmin ? "Administrador" : "Acesso ativo"}
          </span>
          {profile.createdAt && (
            <span className="rounded-full border border-border bg-secondary/60 px-3 py-1 text-muted-foreground">
              Membro desde {since.format(new Date(profile.createdAt))}
            </span>
          )}
        </div>
      </section>

      {profile.isAdmin && (
        <section
          className="glass mt-4 animate-rise rounded-3xl"
          style={{ "--i": 2 } as React.CSSProperties}
        >
          <Link to="/admin" className="press flex items-center gap-3.5 px-5 py-4">
            <ShieldCheck className="size-5 text-player" aria-hidden />
            <span className="flex-1 text-sm font-semibold">Painel do administrador</span>
            <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
          </Link>
        </section>
      )}

      <InstallCard />

      <section
        className="glass mt-4 animate-rise rounded-3xl"
        style={{ "--i": 3 } as React.CSSProperties}
      >
        <button
          type="button"
          onClick={() => void signOut()}
          className="press flex w-full items-center gap-3.5 px-5 py-4 text-left"
        >
          <LogOut className="size-5 text-banker" aria-hidden />
          <span className="flex-1 text-sm font-semibold">Sair</span>
        </button>
      </section>

      <ResponsibleFooter className="mt-8" />
    </div>
  );
}

function InstallCard() {
  const { installed, ios, canPrompt, install } = useInstall();
  const [help, setHelp] = useState(false);
  if (installed) return null;

  const onClick = async () => {
    if (canPrompt) {
      if (await install()) toast.success("App instalado na tela inicial.");
      return;
    }
    setHelp((v) => !v);
  };

  return (
    <section
      className="glass mt-4 animate-rise rounded-3xl"
      style={{ "--i": 2.5 } as React.CSSProperties}
    >
      <button
        type="button"
        onClick={() => void onClick()}
        className="press flex w-full items-center gap-3.5 px-5 py-4 text-left"
      >
        <Download className="size-5 text-success" aria-hidden />
        <span className="flex-1 text-sm font-semibold">Instalar app</span>
        <ChevronRight
          className={`size-4 text-muted-foreground transition-transform ${help ? "rotate-90" : ""}`}
          aria-hidden
        />
      </button>
      {help && (
        <ol className="space-y-2.5 border-t border-white/10 px-5 py-4 text-[13px] text-foreground/85">
          {ios ? (
            <>
              <li className="flex items-center gap-2.5">
                <Share className="size-4 shrink-0 text-player" aria-hidden />
                No Safari, toque em Compartilhar
              </li>
              <li className="flex items-center gap-2.5">
                <SquarePlus className="size-4 shrink-0 text-player" aria-hidden />
                Escolha "Adicionar à Tela de Início"
              </li>
            </>
          ) : (
            <>
              <li className="flex items-center gap-2.5">
                <span className="w-4 shrink-0 text-center font-bold text-player">⋮</span>
                No Chrome, abra o menu
              </li>
              <li className="flex items-center gap-2.5">
                <SquarePlus className="size-4 shrink-0 text-player" aria-hidden />
                Toque em "Instalar app" ou "Adicionar à tela inicial"
              </li>
            </>
          )}
        </ol>
      )}
    </section>
  );
}
