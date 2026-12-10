import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Emoji } from "@/components/Emoji";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useLiveTopic, useSession } from "@/hooks/use-session";
import { getBackend, ROBOTS_WITH_TABLE, type AccountStatus, type Profile } from "@/lib/backend";
import { cn } from "@/lib/utils";

const oops = (e: unknown) => toast.error(e instanceof Error ? e.message : "Não deu certo. Tente de novo.");

function Panel({
  title,
  hint,
  children,
  className,
}: {
  title?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("glass animate-rise rounded-3xl p-5 sm:p-6", className)}>
      {title && <h2 className="text-base font-bold">{title}</h2>}
      {hint && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{hint}</p>}
      <div className={cn((title || hint) && "mt-4")}>{children}</div>
    </section>
  );
}

function TableChip({ connected }: { connected: boolean }) {
  return (
    <span
      data-testid="table-status"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold",
        connected ? "border-success/30 bg-success/10 text-success" : "border-banker/30 bg-banker/10 text-banker",
      )}
    >
      <span className={cn("size-1.5 rounded-full", connected ? "animate-blink bg-success" : "bg-banker")} />
      {connected ? "Mesa conectada" : "Mesa desconectada"}
    </span>
  );
}

const STATUS_LABEL: Record<AccountStatus, string> = {
  pending: "Pendente",
  approved: "Ativo",
  rejected: "Recusado",
  blocked: "Bloqueado",
};
const STATUS_CLASS: Record<AccountStatus, string> = {
  pending: "border-tie/30 bg-tie/10 text-tie",
  approved: "border-success/30 bg-success/10 text-success",
  rejected: "border-border bg-secondary text-muted-foreground",
  blocked: "border-banker/30 bg-banker/10 text-banker",
};

export function UsersTab() {
  const qc = useQueryClient();
  const { user: me } = useSession();
  const [deleting, setDeleting] = useState<Profile | null>(null);

  const users = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => getBackend().admin.listUsers(),
    refetchInterval: 20_000,
  });
  useLiveTopic("profile", ["admin-users"]);
  const done = (msg: string) => {
    toast.success(msg);
    return qc.invalidateQueries({ queryKey: ["admin-users"] });
  };

  const setStatus = useMutation({
    mutationFn: (v: { id: string; status: AccountStatus }) => getBackend().admin.setStatus(v.id, v.status),
    onSuccess: (_d, v) =>
      done(
        v.status === "approved"
          ? "Usuário liberado."
          : v.status === "blocked"
            ? "Usuário bloqueado."
            : "Cadastro recusado.",
      ),
    onError: oops,
  });
  const remove = useMutation({
    mutationFn: (id: string) => getBackend().admin.deleteUser(id),
    onSuccess: () => {
      setDeleting(null);
      return done("Usuário excluído.");
    },
    onError: oops,
  });

  const list = users.data ?? [];
  const busy = setStatus.isPending;

  return (
    <div className="space-y-4">
      <Panel title="Usuários" hint="Aprove, bloqueie ou exclua contas a partir desta lista.">
        {users.isPending ? (
          <div className="space-y-3" aria-busy="true">
            <div className="skeleton h-28" />
            <div className="skeleton h-28" />
          </div>
        ) : users.isError ? (
          <p className="text-center text-sm text-muted-foreground">Não foi possível carregar os usuários.</p>
        ) : list.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">Nenhum usuário ainda.</p>
        ) : (
          <ul className="grid gap-3 lg:grid-cols-2">
            {list.map((u, i) => {
              const self = u.id === me?.id;
              const locked = self || u.isAdmin;
              return (
                <li
                  key={u.id}
                  className="glass animate-rise rounded-2xl p-4"
                  style={{ "--i": Math.min(i, 8) } as React.CSSProperties}
                >
                  <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                    <span className="flex size-11 items-center justify-center overflow-hidden rounded-full bg-secondary text-sm font-bold">
                      {u.avatarUrl ? (
                        <img src={u.avatarUrl} alt="" className="size-full object-cover" />
                      ) : (
                        (u.name[0]?.toUpperCase() ?? "?")
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{u.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                    </div>
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider",
                        STATUS_CLASS[u.status],
                      )}
                    >
                      {u.isAdmin ? "Admin" : STATUS_LABEL[u.status]}
                    </span>
                  </div>
                  {locked ? (
                    <p className="mt-3 text-xs text-muted-foreground">
                      {self ? "Esta é a sua conta." : "Conta de administrador."}
                    </p>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(u.status === "pending" || u.status === "rejected") && (
                        <Button
                          size="sm"
                          variant="cta"
                          disabled={busy}
                          onClick={() => setStatus.mutate({ id: u.id, status: "approved" })}
                        >
                          Aprovar
                        </Button>
                      )}
                      {u.status === "pending" && (
                        <Button
                          size="sm"
                          variant="glass"
                          disabled={busy}
                          onClick={() => setStatus.mutate({ id: u.id, status: "rejected" })}
                        >
                          Recusar
                        </Button>
                      )}
                      {u.status === "approved" && (
                        <Button
                          size="sm"
                          variant="glass"
                          disabled={busy}
                          onClick={() => setStatus.mutate({ id: u.id, status: "blocked" })}
                        >
                          Bloquear
                        </Button>
                      )}
                      {u.status === "blocked" && (
                        <Button
                          size="sm"
                          variant="cta"
                          disabled={busy}
                          onClick={() => setStatus.mutate({ id: u.id, status: "approved" })}
                        >
                          Desbloquear
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-banker hover:text-banker"
                        onClick={() => setDeleting(u)}
                      >
                        Excluir
                      </Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent className="max-w-sm rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              A conta e os dados dessa pessoa são apagados de vez. Não dá para desfazer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(e) => {
                e.preventDefault();
                if (deleting) remove.mutate(deleting.id);
              }}
            >
              {remove.isPending ? "Excluindo…" : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function ApiTab() {
  const qc = useQueryClient();
  const [key, setKey] = useState("");
  const [changing, setChanging] = useState(false);
  const status = useQuery({
    queryKey: ["admin-api"],
    queryFn: () => getBackend().admin.apiStatus(),
    refetchInterval: 5000,
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-api"] });

  const connect = useMutation({
    mutationFn: (k: string) => getBackend().admin.apiConnect(k),
    onSuccess: () => {
      setKey("");
      setChanging(false);
      toast.success("Chave salva.");
      return refresh();
    },
    onError: oops,
  });
  const reconnect = useMutation({
    mutationFn: () => getBackend().admin.apiReconnect(),
    onSuccess: () => {
      toast.success("Pedido de reconexão enviado.");
      return refresh();
    },
    onError: oops,
  });
  const disable = useMutation({
    mutationFn: () => getBackend().admin.apiDisable(),
    onSuccess: () => {
      toast.success("Mesa desligada.");
      return refresh();
    },
    onError: oops,
  });

  if (status.isPending) return <div className="skeleton h-56" aria-busy="true" />;
  if (status.isError) {
    return (
      <Panel>
        <p className="text-center text-sm text-muted-foreground">Não foi possível ver o estado da mesa.</p>
      </Panel>
    );
  }
  const s = status.data;

  const keyForm = (label: string) => (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (key.trim().length >= 8) connect.mutate(key.trim());
      }}
    >
      <Label htmlFor="chave" className="text-xs font-semibold text-muted-foreground">
        Chave da LynxMetrics
      </Label>
      <Input
        id="chave"
        type="password"
        autoComplete="off"
        value={key}
        onChange={(e) => setKey(e.target.value)}
        maxLength={300}
        placeholder="Cole a chave aqui"
        className="h-12 rounded-xl bg-background/50 font-mono"
      />
      <Button
        type="submit"
        variant="cta"
        size="xl"
        className="w-full"
        disabled={key.trim().length < 8 || connect.isPending}
      >
        {connect.isPending ? "Testando a chave…" : label}
      </Button>
    </form>
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
      <Panel title="Status da mesa">
        <TableChip connected={s.connected} />
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {s.connected
            ? "O robô está recebendo as rodadas ao vivo."
            : s.enabled && !s.hasSite
              ? "A chave está salva, mas o robô só roda no site publicado. Abra este painel pelo endereço publicado e toque em Reconectar."
              : s.enabled && s.stalled
                ? "A chave está salva, mas o site publicado não está respondendo ao agendador. Abra este painel pelo endereço publicado e toque em Reconectar."
                : s.enabled
                  ? (s.lastError ?? "Tentando falar com a mesa. Isso pode levar alguns segundos.")
                  : "A mesa está desligada. Os usuários veem “Mesa desconectada”."}
        </p>
      </Panel>

      {!s.enabled && !s.last4 ? (
        <Panel title="Conectar mesa" hint="A chave fica guardada só no servidor e nunca volta inteira para o navegador.">
          {keyForm("Ligar")}
        </Panel>
      ) : (
        <Panel title="Conexão">
          <p className="text-xs font-semibold text-muted-foreground">Chave em uso</p>
          <p className="mt-1 font-mono text-lg tracking-widest" data-testid="masked-key">
            ••••••••••••{s.last4}
          </p>
          {changing ? (
            <div className="mt-4 animate-swap">
              {keyForm("Salvar nova chave")}
              <Button variant="ghost" className="mt-2 w-full" onClick={() => setChanging(false)}>
                Cancelar
              </Button>
            </div>
          ) : (
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              <Button variant="glass" size="xl" onClick={() => setChanging(true)}>
                Alterar chave
              </Button>
              <Button variant="cta" size="xl" disabled={reconnect.isPending} onClick={() => reconnect.mutate()}>
                {reconnect.isPending ? "Reconectando…" : s.enabled ? "Reconectar" : "Ligar"}
              </Button>
              {s.enabled && (
                <Button
                  variant="ghost"
                  className="text-banker hover:text-banker sm:col-span-2"
                  disabled={disable.isPending}
                  onClick={() => disable.mutate()}
                >
                  Desligar mesa
                </Button>
              )}
            </div>
          )}
        </Panel>
      )}
    </div>
  );
}

export function RobotsTab() {
  const qc = useQueryClient();
  const robots = useQuery({ queryKey: ["robots"], queryFn: () => getBackend().listRobots() });
  const toggle = useMutation({
    mutationFn: (v: { slug: string; enabled: boolean }) => getBackend().admin.setRobotEnabled(v.slug, v.enabled),
    onSuccess: (_d, v) => {
      toast.success(v.enabled ? "Robô ligado." : "Robô desligado.");
    },
    onError: oops,
    onSettled: () => qc.invalidateQueries({ queryKey: ["robots"] }),
  });

  if (robots.isPending) return <div className="skeleton h-40" aria-busy="true" />;
  return (
    <Panel
      title="Robôs"
      hint="Robô desligado aparece como indisponível para os usuários e para de enviar entradas."
      className="max-w-xl"
    >
      <ul className="divide-y divide-border">
        {(robots.data ?? []).map((r) => {
          const on = toggle.isPending && toggle.variables.slug === r.slug ? toggle.variables.enabled : r.enabled;
          return (
            <li key={r.slug} className="flex items-center gap-3 py-3.5">
              <Emoji char="🤖" size={28} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{r.name}</p>
                <p className="text-xs text-muted-foreground">
                  {r.provider}
                  {!ROBOTS_WITH_TABLE.includes(r.slug) && " · indisponível até existir uma mesa para ele"}
                </p>
              </div>
              <Switch
                checked={on}
                disabled={!ROBOTS_WITH_TABLE.includes(r.slug)}
                onCheckedChange={(v) => toggle.mutate({ slug: r.slug, enabled: v })}
                aria-label={`Ligar ou desligar ${r.name}`}
              />
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

export function MaintenanceTab() {
  const qc = useQueryClient();
  const { settings } = useSession();
  const toggle = useMutation({
    mutationFn: (on: boolean) => getBackend().admin.setMaintenance(on),
    onSuccess: (_d, on) => {
      toast.success(on ? "Manutenção ligada." : "Manutenção desligada.");
    },
    onError: oops,
    onSettled: () => qc.invalidateQueries({ queryKey: ["settings"] }),
  });
  const on = toggle.isPending ? toggle.variables : !!settings?.maintenance;
  return (
    <Panel className="max-w-xl">
      <div className="flex items-start gap-4">
        <Emoji char="🛠️" size={40} />
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold">Modo manutenção</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Desliga tudo: os usuários veem só a tela “Em manutenção” e o robô para de enviar entradas
            até você desativar. Você continua com acesso ao painel.
          </p>
        </div>
        <Switch checked={on} onCheckedChange={(v) => toggle.mutate(v)} aria-label="Modo manutenção" />
      </div>
      {on && (
        <p className="mt-4 rounded-xl border border-tie/25 bg-tie/10 px-3.5 py-2.5 text-sm">
          A plataforma está em manutenção agora.
        </p>
      )}
    </Panel>
  );
}
