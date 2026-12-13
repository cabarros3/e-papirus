# Como Rodar o e-Papirus com Docker Swarm (Orquestração)

Este guia mostra como executar o e-Papirus **orquestrado pelo Docker Swarm**: com várias réplicas, reinício automático de containers que caem (*self-healing*) e atualização sem tempo fora do ar (*rolling update*).

> Pré-requisito: o ambiente com Docker Compose já deve funcionar, incluindo o `backend-php/.env` configurado. Siga antes o guia [`execucao_em_docker.md`](execucao_em_docker.md) até o passo 3.

---

## 1. Compose x Swarm: o que muda

| | Docker Compose (`compose.yaml`) | Docker Swarm (`docker-stack.yml`) |
| :--- | :--- | :--- |
| Unidade | Container | **Serviço** (um conjunto de réplicas) |
| Se o backend cai | Fica caído | O Swarm **sobe outra réplica automaticamente** |
| Réplicas | 1 por serviço | backend **3**, frontend **2**, mysql **1** |
| Balanceamento | Não tem | *Routing mesh*: a porta `8000` distribui as requisições entre as réplicas |
| Atualização | Para e recria o container | *Rolling update*: troca uma réplica por vez |

O orquestrador trabalha com um **estado desejado**. Declaramos "quero 3 backends saudáveis", e o Swarm compara esse estado com o real o tempo todo, corrigindo qualquer diferença.

### Por que o MySQL tem só 1 réplica?
O banco guarda **estado** no volume `mysql_data`. Duas instâncias escrevendo no mesmo volume corromperiam os dados, e replicar o MySQL de verdade exigiria configurar a replicação do próprio banco. Mesmo com 1 réplica, o Swarm reinicia o MySQL se ele cair.

### Por que o backend pode ter várias réplicas?
O backend é **stateless**: a autenticação usa JWT, e não há `$_SESSION` nem arquivos salvos em disco. Qualquer réplica atende qualquer requisição.

---

## 2. Subir o stack

Na raiz do projeto:

```bash
./scripts/swarm-deploy.sh
```

O script:
1. carrega as variáveis de `backend-php/.env`, porque o `docker stack deploy` não lê arquivos `.env`;
2. roda `docker swarm init` se o Swarm ainda estiver inativo nesta máquina;
3. para os containers do Docker Compose, se estiverem rodando, já que usam as mesmas portas;
4. constrói as imagens `epapirus-backend:latest` e `epapirus-frontend:latest` (`docker compose build`);
5. publica o stack `epapirus` e espera os serviços ficarem prontos;
6. força a atualização do backend e do frontend para carregar as imagens locais recém-construídas.

> **Primeira subida:** o stack usa o volume `epapirus_mysql_data`, diferente do volume do Compose (`e-papirus_mysql_data`). Por isso o banco é criado do zero, com o `db.sql` e o `seed.sql`.

---

## 3. Acompanhar os serviços

```bash
docker service ls
```

A coluna `REPLICAS` deve mostrar `3/3` (backend), `2/2` (frontend) e `1/1` (mysql).

```bash
docker service ps epapirus_backend
```

```bash
docker service logs -f epapirus_backend
```

A aplicação continua nos mesmos endereços: `http://localhost:3000` (frontend) e `http://localhost:8000/api` (API).

---

## 4. Demonstração de self-healing ("quando um cai, sobe outro")

1. Liste os containers do backend:
   ```bash
   docker ps --filter name=epapirus_backend
   ```
2. Derrube um deles, simulando uma falha:
   ```bash
   docker kill $(docker ps -q --filter name=epapirus_backend | head -n 1)
   ```
3. Veja o Swarm reagir. A réplica morta aparece como `Failed` e uma nova surge como `Running`:
   ```bash
   docker service ps epapirus_backend
   ```
4. Durante esse tempo a API segue respondendo, porque as outras réplicas atendem:
   ```bash
   curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8000/api/livros/index.php
   ```

Além de containers que param, o Swarm também substitui réplicas **não saudáveis**. O `healthcheck` do backend consulta `GET /api/livros/index.php`, e se ele falhar 3 vezes seguidas, a réplica é trocada.

---

## 5. Escalar e atualizar

| Objetivo | Comando |
| :--- | :--- |
| Escalar o backend para 5 réplicas | `docker service scale epapirus_backend=5` |
| Voltar para 3 réplicas | `docker service scale epapirus_backend=3` |
| Aplicar mudanças de código (rebuild + atualizar backend e frontend) | `./scripts/swarm-deploy.sh` |
| Forçar a recriação das réplicas, uma por vez | `docker service update --force epapirus_backend` |

---

## 6. Encerrar

Remover o stack (o volume do MySQL é mantido):

```bash
docker stack rm epapirus
```

Desligar o modo Swarm da máquina, se quiser voltar a usar só o Compose:

```bash
docker swarm leave --force
```

Depois disso, `docker compose up -d` volta a funcionar normalmente.

---

## 7. Problemas comuns

### `REPLICAS 0/3` no backend
* **Causa provável:** o MySQL ainda está inicializando (primeira subida) e o healthcheck do backend falha. O Swarm reinicia as réplicas até o banco responder, o que normalmente leva menos de 1 minuto.
* **Verifique:** `docker service logs epapirus_mysql` e `docker service ps --no-trunc epapirus_backend`.

### `port is already allocated`
* **Causa:** os containers do Compose (ou outro processo) ainda ocupam as portas `3000`, `8000` ou `3307`.
* **Solução:** `docker compose down` e rode o script de novo.

### `image ... could not be accessed on a registry`
* Esse aviso é esperado: as imagens são locais e o Swarm tem um nó só. Em um cluster com vários nós, as imagens precisariam estar em um registry (Docker Hub, GHCR).

### Observação para o teste de carga
O backend usa o servidor embutido do PHP (`php -S`), que processa **uma requisição por vez por réplica**. Em um teste de carga (k6), comparar 1 réplica com 3 réplicas (`docker service scale`) evidencia o ganho da orquestração.
