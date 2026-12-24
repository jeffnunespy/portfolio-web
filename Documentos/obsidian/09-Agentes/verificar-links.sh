#!/usr/bin/env bash
# Verifica os links internos [[Nota]] do Segundo Cérebro. Exemplos em blocos e
# trechos de código são ignorados. Sai com 1 e lista os destinos inexistentes.
set -euo pipefail
cd "$(dirname "$0")/.."

notas=$(find . -name '*.md' -not -path './.obsidian/*' -exec basename {} .md \; | sort -u)
referencias=$(find . -name '*.md' -not -path './.obsidian/*' -print0 \
  | xargs -0 awk 'FNR == 1 { c = 0 } /^```/ { c = !c; next } !c' \
  | sed 's/`[^`]*`//g' \
  | { grep -oE '\[\[[^]|#]+' || true; } \
  | sed -e 's/^\[\[//' -e 's/\\$//' \
  | sort -u)

quebrados=$(comm -23 <(printf '%s\n' "$referencias" | sed '/^$/d') <(printf '%s\n' "$notas"))
if [ -n "$quebrados" ]; then
  printf 'Links internos quebrados em Documentos/obsidian:\n%s\n' "$quebrados" >&2
  exit 1
fi
echo "Links internos do Segundo Cérebro: $(printf '%s\n' "$referencias" | sed '/^$/d' | wc -l) destinos, nenhum quebrado."
