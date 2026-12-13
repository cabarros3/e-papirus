#!/usr/bin/env bash
# Constrói as imagens e publica o stack do e-Papirus no Docker Swarm.
# Uso (na raiz do projeto): ./scripts/swarm-deploy.sh
set -euo pipefail

cd "$(dirname "$0")/.."

STACK_NAME="${STACK_NAME:-epapirus}"
ENV_FILE="backend-php/.env"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Erro: $ENV_FILE não encontrado. Veja docs/execucao_em_docker.md (passo 3)." >&2
  exit 1
fi

# O `docker stack deploy` não lê arquivos .env: exportamos as variáveis
# para que ${DB_NAME} e ${DB_PASS} sejam interpoladas no docker-stack.yml.
set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

if [[ "$(docker info --format '{{.Swarm.LocalNodeState}}')" != "active" ]]; then
  echo ">> Swarm inativo. Inicializando este nó como manager..."
  docker swarm init >/dev/null
fi

# O stack ocupa as mesmas portas do Compose (3000, 8000, 3307).
if [[ -n "$(docker compose ps -q 2>/dev/null)" ]]; then
  echo ">> Parando os containers do Docker Compose (os dados do MySQL são mantidos)..."
  docker compose down
fi

echo ">> Construindo as imagens (epapirus-backend e epapirus-frontend)..."
docker compose build

echo ">> Publicando o stack '$STACK_NAME'..."
docker stack deploy --detach=false -c docker-stack.yml "$STACK_NAME"

echo ">> Atualizando os serviços da aplicação para carregar as imagens locais..."
docker service update --force --detach=false "${STACK_NAME}_backend"
docker service update --force --detach=false "${STACK_NAME}_frontend"

echo
docker service ls --filter "label=com.docker.stack.namespace=$STACK_NAME"
