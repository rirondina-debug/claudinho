#!/usr/bin/env bash
# Cria na VPS um local NÃO INDEXADO para hospedar as imagens dos posts do Instagram.
#
# O que o script faz:
#   - Cria um site nginx num subdomínio próprio (ex.: midia.seudominio.com.br)
#   - Os arquivos ficam num caminho secreto e aleatório (ninguém adivinha a URL)
#   - Tudo responde com "X-Robots-Tag: noindex" e o robots.txt bloqueia buscadores
#   - Sem listagem de pastas; fora do caminho secreto tudo dá 404
#   - Leitura (GET) é pública, porque o Instagram precisa baixar a imagem
#   - Envio/remoção (PUT/DELETE) só com usuário e senha (o Claude usa isso)
#   - Ativa HTTPS com Let's Encrypt (certbot)
#
# Requisitos: Ubuntu/Debian, acesso root, e um registro DNS tipo A do
# subdomínio apontando para o IP desta VPS (crie antes de rodar).
#
# Uso:  sudo bash setup-midia-vps.sh midia.seudominio.com.br seu-email@exemplo.com
set -euo pipefail

DOMINIO="${1:-}"
EMAIL_CERT="${2:-}"
if [[ -z "$DOMINIO" || -z "$EMAIL_CERT" ]]; then
  echo "Uso: sudo bash $0 <subdominio> <email-para-o-certificado>" >&2
  exit 1
fi
if [[ $EUID -ne 0 ]]; then
  echo "Rode como root (use sudo)." >&2
  exit 1
fi

RAIZ=/var/www/midia-instagram
SENHAS=/etc/nginx/midia-instagram.htpasswd
SITE=/etc/nginx/sites-available/midia-instagram
USUARIO=claude

echo ">> Instalando nginx e certbot (se faltar)..."
apt-get update -qq
apt-get install -y -qq nginx certbot python3-certbot-nginx openssl

# Caminho secreto: reaproveita o existente se o script já rodou antes
if [[ -f "$RAIZ/.caminho" ]]; then
  CAMINHO=$(cat "$RAIZ/.caminho")
else
  CAMINHO=$(openssl rand -hex 16)
  mkdir -p "$RAIZ/$CAMINHO"
  echo "$CAMINHO" > "$RAIZ/.caminho"
  chmod 600 "$RAIZ/.caminho"
fi
mkdir -p "$RAIZ/$CAMINHO"
chown -R www-data:www-data "$RAIZ/$CAMINHO"

# Senha de envio: gera uma nova a cada execução
SENHA=$(openssl rand -base64 24 | tr -d '/+=' | cut -c1-28)
printf '%s:%s\n' "$USUARIO" "$(openssl passwd -apr1 "$SENHA")" > "$SENHAS"
chown root:www-data "$SENHAS"
chmod 640 "$SENHAS"

echo ">> Configurando nginx..."
cat > "$SITE" <<EOF
server {
    listen 80;
    listen [::]:80;
    server_name $DOMINIO;

    root $RAIZ;
    autoindex off;
    server_tokens off;

    # Nada aqui deve ir para buscadores
    add_header X-Robots-Tag "noindex, nofollow, noarchive, nosnippet, noimageindex" always;

    location = /robots.txt {
        default_type text/plain;
        return 200 "User-agent: facebookexternalhit\nAllow: /\n\nUser-agent: *\nDisallow: /\n";
    }

    # Só o caminho secreto existe
    location /$CAMINHO/ {
        client_max_body_size 50m;
        dav_methods PUT DELETE;
        create_full_put_path on;
        dav_access user:rw group:r all:r;

        # Leitura pública (o Instagram baixa daqui); escrita exige senha
        limit_except GET HEAD {
            auth_basic "envio";
            auth_basic_user_file $SENHAS;
        }
    }

    location / {
        return 404;
    }
}
EOF
ln -sf "$SITE" /etc/nginx/sites-enabled/midia-instagram
nginx -t
systemctl reload nginx

echo ">> Ativando HTTPS..."
certbot --nginx -d "$DOMINIO" -m "$EMAIL_CERT" --agree-tos --non-interactive --redirect

# Teste rápido de envio e leitura
TESTE="teste-$(date +%s).txt"
URL="https://$DOMINIO/$CAMINHO/$TESTE"
curl -fsS -u "$USUARIO:$SENHA" -T /etc/hostname "$URL" >/dev/null
curl -fsS "$URL" >/dev/null
curl -fsS -u "$USUARIO:$SENHA" -X DELETE "$URL" >/dev/null
echo ">> Teste de envio/leitura/remoção: OK"

cat <<EOF

==================================================================
 PRONTO. Guarde estas informações:

 Host .............: $DOMINIO
 Caminho secreto ..: $CAMINHO
 Usuário ..........: $USUARIO
 Senha ............: $SENHA

 -> Envie ao Claude no chat APENAS o host e o caminho secreto.
 -> Usuário e senha você cola no formulário seguro que o Claude
    vai abrir (nunca no chat).
 -> Rodar o script de novo gera uma senha nova (a antiga deixa de valer).
==================================================================
EOF
