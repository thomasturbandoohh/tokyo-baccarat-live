# Plano: ajustar o Supabase conectado e ligar o app a ele

## O que encontrei no seu Supabase (só li, não alterei nada)

O banco não está vazio: a estrutura do Bac Bo Tokyo já está instalada e quase toda igual à do projeto.

- Tabelas, regras de acesso, funções do painel, atualização ao vivo e o depósito de fotos já existem.
- Existe 1 conta, administradora e aprovada: `kmnxzzzll@gmail.com`.
- Há 28 sinais e 423 rodadas guardados (último sinal hoje às 19:01 UTC).
- O agendador está ativo e roda a cada 10 segundos (8.640 execuções por dia).
- O agendador está chamando o endereço de **outro projeto** (`project--0b10ef05-...-dev.lovable.app`), não este site.
- A mesa está desconectada desde as 19:04 UTC, com o erro "A mesa recusou a chave": a chave da LynxMetrics salva não é mais aceita.
- As fotos de perfil estão guardadas de forma privada, mas o código do app espera fotos públicas. Hoje a foto não apareceria.
- Anônimos não conseguem ler nenhuma tabela. Usuário comum só altera foto, som, vibração e questionário do próprio perfil.

## Alterações no Supabase

1. **Estado da mesa depois de desligada.** Atualizar duas funções (`admin_api_status` e `worker_apply`) para que, com a mesa desligada, o painel nunca mostre "conectada" e uma resposta atrasada do robô não religue o estado.
2. **Nada é apagado.** A conta administradora, os sinais, as rodadas, o aviso ativo e as 2 fotos ficam como estão.
3. **Fotos continuam privadas.** Não mexo no depósito de fotos: a forma atual (cada um vê a sua, o administrador vê todas) é a mais segura. Quem se adapta é o app (abaixo).
4. **Agendador fica como está** (10 segundos, 8.640 execuções por dia), como pede o projeto.

## Alterações no app

1. **Fotos de perfil.** Guardar só o caminho da foto e mostrar por link temporário, no perfil e na lista de usuários do painel.
2. **Arquivo `supabase/sql/001_bacbo_tokyo.sql`.** Deixar igual ao banco real (fotos privadas e as duas funções novas), para continuar podendo ser rodado de novo.
3. **Regra do projeto.** Registrar que as mudanças de banco agora são aplicadas direto pelo Supabase conectado, mantendo o arquivo SQL em dia.
4. **Lista de tarefas.** Tirar a pendência "URL e chave do Supabase", já resolvida pela conexão.

## Conferência depois de aplicar

- Entrar no preview com a conta administradora e percorrer: robôs, painel do robô, histórico, perfil e as 6 abas do painel.
- Trocar a foto de perfil e ver se aparece no perfil e no painel.
- Conferir que a tela muda sozinha quando o aviso ou a manutenção mudam (atualização ao vivo).
- Rodar os testes das regras do robô e a verificação de segurança do banco.

## O que continua dependendo de você

- **Chave da LynxMetrics válida**: a atual foi recusada. Colar a nova em Painel admin > API > Ligar.
- **Endereço que o agendador chama**: ao clicar em Ligar ou Reconectar, o agendador passa a chamar o site de onde você clicou. Faça isso pelo endereço definitivo (Vercel). Até lá ele continua chamando o outro projeto.
- **Conta administradora**: confirmar que `kmnxzzzll@gmail.com` é a sua. Não consigo ver nem trocar a senha.
- **Confirmação por e-mail desligada**: não consigo ler essa opção daqui; fica em Authentication > Sign In / Providers > Email no Supabase.
- Publicar na Vercel com `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.
- Textos definitivos de Termos, Privacidade, casas de apostas e faixas de banca.

## Ideias opcionais (não incluídas)

- Apagar os 28 sinais e as 423 rodadas de teste para começar o histórico do zero.
- Apagar a foto antiga que ficou sobrando no depósito.

## Detalhes técnicos

Uma migração, sem apagar nada:

```sql
create or replace function public.admin_api_status() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare c public.worker_config;
begin
  perform public._require_admin();
  select * into c from public.worker_config where id = 1;
  return jsonb_build_object(
    'enabled', c.enabled and c.api_key is not null,
    'last4', case when c.api_key is null then null else right(c.api_key, 4) end,
    'connected', c.enabled and c.api_key is not null
      and coalesce((select t.connected and t.updated_at > now() - interval '90 seconds'
                    from public.table_state t where t.robot = 'bacbo'), false),
    'last_error', c.last_error
  );
end $$;
```

`worker_apply(text, jsonb)`: mesmo corpo de hoje, trocando só a linha do estado da mesa por
`connected = c.enabled and c.api_key is not null and coalesce((_p ->> 'connected')::boolean, connected)`.
As permissões das duas funções não mudam.

App:
- `src/lib/backend/supabase.ts`: `uploadAvatar` grava o caminho em `avatar_url`; `getProfile` e `admin.listUsers` trocam o caminho por link assinado (`createSignedUrl` / `createSignedUrls`, 1 hora).
- `supabase/sql/001_bacbo_tokyo.sql` seção 13: bucket `avatars` privado e política de leitura "a própria ou admin", como no banco.
- `AGENTS.md` e `roadmap.md` atualizados.

Avisos da verificação do Supabase que ficam, por decisão do projeto:
- `worker_state` e `worker_apply` podem ser chamadas sem login, mas só funcionam com o segredo interno guardado no banco (o servidor do site usa só a chave pública).
- Funções `admin_*` podem ser chamadas por qualquer usuário logado, mas todas recusam quem não é administrador.
- Extensão `pg_net` no esquema público: é assim que o Supabase a instala para o agendador.
