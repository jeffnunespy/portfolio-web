#!/usr/bin/env bash
# SessionStart: lembra a leitura de nível 1 do Segundo Cérebro e avisa quando a
# master avançou além da versão registrada em Estado-Atual. Nunca falha a sessão.
raiz="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null)}"
cofre="$raiz/Documentos/obsidian"
[ -f "$cofre/INDEX.md" ] || exit 0

echo "Segundo Cérebro: antes de planejar, leia Documentos/obsidian/INDEX.md, 00-Dashboard.md e 01-Projeto/Estado-Atual.md; depois só as notas da área afetada. Protocolo: Documentos/obsidian/09-Agentes/Protocolo-de-Memoria.md."

registrada=$(sed -n 's/^referencia: master \([0-9a-f]*\).*/\1/p' "$cofre/01-Projeto/Estado-Atual.md" | head -n1)
[ -n "$registrada" ] || exit 0
# A nota nunca conhece o próprio merge: só avisa com mais de três merges de diferença.
atraso=$(git -C "$raiz" rev-list --count --first-parent "$registrada..origin/master" 2>/dev/null)
if [ -z "$atraso" ]; then
  echo "Atenção: não localizei no Git a master $registrada, registrada em Estado-Atual. Confira as fontes primárias."
elif [ "$atraso" -gt 3 ]; then
  echo "Atenção: Estado-Atual registra a master $registrada, $atraso merges atrás da origin/master local. Trate a memória como possivelmente defasada e confira as fontes primárias."
fi
exit 0
