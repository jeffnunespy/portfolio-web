#!/usr/bin/env bash
# SessionStart: lembra a leitura de nível 1 do Segundo Cérebro e avisa quando a
# master avançou além da versão registrada em Estado-Atual. Nunca falha a sessão.
raiz="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null)}"
cofre="$raiz/Documentos/obsidian"
[ -f "$cofre/INDEX.md" ] || exit 0

echo "Segundo Cérebro: antes de planejar, leia Documentos/obsidian/INDEX.md, 00-Dashboard.md e 01-Projeto/Estado-Atual.md; depois só as notas da área afetada. Protocolo: Documentos/obsidian/09-Agentes/Protocolo-de-Memoria.md."

registrada=$(sed -n 's/^referencia: master \([0-9a-f]*\).*/\1/p' "$cofre/01-Projeto/Estado-Atual.md" | head -n1)
atual=$(git -C "$raiz" rev-parse --short origin/master 2>/dev/null)
if [ -n "$registrada" ] && [ -n "$atual" ] && [ "${atual#"$registrada"}" = "$atual" ] && [ "${registrada#"$atual"}" = "$registrada" ]; then
  echo "Atenção: Estado-Atual registra master $registrada, mas origin/master local está em $atual. Trate a memória como possivelmente defasada e confira as fontes primárias."
fi
exit 0
