#!/usr/bin/env bash
set -euo pipefail

if (( $# < 2 )); then
  printf '%s\n' 'Uso: bash revisao-isolada.sh PACOTE EXECUTÁVEL_CONFIÁVEL [ARGUMENTOS...]' >&2
  exit 2
fi

if [[ "$2" != /* ]]; then
  printf '%s\n' 'Informe o caminho absoluto do executável revisado' >&2
  exit 2
fi
pacote=$(realpath -e -- "$1")
executavel=$(realpath -e -- "$2")
shift 2

for arquivo in politica.md candidato.patch identidade.json; do
  if [[ ! -f "$pacote/$arquivo" || -L "$pacote/$arquivo" ]]; then
    printf 'Arquivo regular obrigatório no pacote: %s\n' "$arquivo" >&2
    exit 2
  fi
done
if [[ ! -f "$executavel" || ! -x "$executavel" ]]; then
  printf 'Executável inválido: %s\n' "$executavel" >&2
  exit 2
fi
for par in politica.md:sha256Politica candidato.patch:sha256Diff; do
  soma=$(sha256sum < "$pacote/${par%%:*}")
  if ! grep -qF "\"${par##*:}\": \"${soma%% *}\"" "$pacote/identidade.json"; then
    printf 'Conteúdo diverge de identidade.json: %s\n' "${par%%:*}" >&2
    exit 2
  fi
done

# O operador seleciona o executável. Não montar checkout, diretórios pessoais,
# sockets do host ou arquivos de configuração e autenticação dos clientes.
exec bwrap --unshare-all --new-session --die-with-parent --cap-drop ALL \
  --clearenv --setenv PATH /usr/bin:/bin --setenv HOME /tmp/home \
  --setenv CODEX_HOME /tmp/home/.codex \
  --setenv XDG_CONFIG_HOME /tmp/home/.config --setenv XDG_DATA_HOME /tmp/home/.local/share \
  --setenv XDG_CACHE_HOME /tmp/home/.cache --setenv XDG_STATE_HOME /tmp/home/.local/state \
  --setenv TZ UTC --setenv LANG C.UTF-8 \
  --ro-bind /usr /usr --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 \
  --proc /proc --dev /dev --tmpfs /tmp --dir /tmp/home/.codex --dir /tmp/sessao --dir /evidencia \
  --ro-bind "$pacote/politica.md" /evidencia/politica.md \
  --ro-bind "$pacote/candidato.patch" /evidencia/candidato.patch \
  --ro-bind "$pacote/identidade.json" /evidencia/identidade.json \
  --ro-bind "$executavel" "/cliente/${executavel##*/}" --remount-ro / --chdir /tmp/sessao \
  -- "/cliente/${executavel##*/}" "$@"
