#!/usr/bin/env bash
# Stop: quando há mudanças em código ou configuração e nenhuma em
# Documentos/obsidian/, pede uma única vez por estado do diff que o agente
# avalie atualizar a memória. Qualquer erro termina em silêncio (exit 0).
command -v jq >/dev/null || exit 0
entrada=$(cat)
[ "$(printf '%s' "$entrada" | jq -r '.stop_hook_active // false' 2>/dev/null)" = "true" ] && exit 0

raiz="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null)}"
cd "$raiz" 2>/dev/null || exit 0
[ -f Documentos/obsidian/09-Agentes/Protocolo-de-Memoria.md ] || exit 0

caminhos=(app components lib content public tests next.config.js package.json package-lock.json .github/workflows scripts .claude)
codigo=$(git status --porcelain -- "${caminhos[@]}" 2>/dev/null) || exit 0
[ -n "$codigo" ] || exit 0
[ -z "$(git status --porcelain -- Documentos/obsidian 2>/dev/null)" ] || exit 0

estado=$({ printf '%s\n' "$codigo"; git diff HEAD -- "${caminhos[@]}"; git ls-files -oz --exclude-standard -- "${caminhos[@]}" | xargs -0r sha256sum; } | sha256sum | cut -d' ' -f1)
marca="$(git rev-parse --git-dir)/lembrete-memoria"
[ "$(cat "$marca" 2>/dev/null)" = "$estado" ] && exit 0
printf '%s\n' "$estado" > "$marca" 2>/dev/null || exit 0

jq -n --arg r "Há mudanças em código ou configuração sem alteração em Documentos/obsidian/. Confira a tabela de eventos de Documentos/obsidian/09-Agentes/Protocolo-de-Memoria.md: se a mudança for relevante, estiver validada e as notas couberem no escopo autorizado, atualize as notas indicadas; se for trivial ou ainda não validada, encerre sem alterar a memória. Este aviso não se repete para o mesmo estado do diff." \
  '{decision: "block", reason: $r}'
exit 0
