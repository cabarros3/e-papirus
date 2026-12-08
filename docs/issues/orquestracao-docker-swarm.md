**Título:** `feat(infra): orquestração dos containers com Docker Swarm`

---

## Contexto

A disciplina de **Sistemas Distribuídos** pede que o e-Papirus seja executado com **orquestração de containers**, usando o **Docker Swarm**.

Hoje o projeto já está **containerizado** com Docker Compose (`compose.yaml`), com três serviços: `frontend` (Next.js), `backend` (PHP 8.3) e `mysql` (MySQL 8.0). Mas o Compose **não é um orquestrador**:

- `backend` e `frontend` não têm política de reinício. Se o backend cair (por exemplo com `docker kill epapirus-backend`), **ele não volta sozinho**.
- Cada serviço roda com **um único container** (`container_name` fixo), o que impede ter réplicas e balanceamento de carga.
- Uma atualização exige parar e recriar o container, deixando o sistema fora do ar nesse intervalo.

O objetivo é que o orquestrador mantenha o **estado desejado** do sistema: quando uma réplica do backend cair, o Swarm sobe outra automaticamente (*self-healing*).

## Por que Docker Swarm

- **Já vem com o Docker:** não precisa instalar nada além do que o projeto já usa. Basta rodar `docker swarm init`.
- **Reaproveita o `compose.yaml`:** o *stack file* do Swarm usa o mesmo formato do Compose, acrescido do bloco `deploy:`.
- **Adequado ao porte do projeto** (3 serviços). O Kubernetes exigiria reescrever tudo em manifests e montar um cluster local (minikube ou kind), uma complexidade desnecessária aqui.

## Tarefas

- [ ] Criar `docker-stack.yml` a partir do `compose.yaml`:
  - [ ] remover `container_name`, porque as réplicas precisam de nomes gerados pelo Swarm
  - [ ] trocar `build:` (ignorado pelo Swarm) por `image:` (ex.: `epapirus-backend:latest`, `epapirus-frontend:latest`), com as imagens geradas antes via `docker compose build`
- [ ] Adicionar o bloco `deploy:` em cada serviço:
  - [ ] `replicas`: backend **3**, frontend **2**, mysql **1**
  - [ ] `restart_policy` (`condition: any`, com `delay` e `max_attempts`)
  - [ ] `update_config` para *rolling update* (`parallelism: 1`, `order: start-first`)
- [ ] Adicionar um `healthcheck` ao backend usando o endpoint público `GET /api/livros/index.php`
- [ ] Tratar a ausência de `depends_on`, que o Swarm ignora: o backend deve ser reiniciado pelo Swarm até o MySQL estar pronto
- [ ] Revisar variáveis sensíveis (`DB_PASS`, `JWT_SECRET`, `MAIL_PASS`): manter o `env_file` ou migrar para `docker secret`
- [ ] Documentar a execução em `docs/execucao_em_swarm.md`

### Comandos esperados

```bash
docker swarm init
```

```bash
docker compose build
```

```bash
docker stack deploy -c docker-stack.yml epapirus
```

```bash
docker service ls
```

```bash
docker service ps epapirus_backend
```

```bash
docker service logs -f epapirus_backend
```

```bash
docker stack rm epapirus
```

```bash
docker swarm leave --force
```

## Critérios de aceite

- [ ] `docker service ls` mostra todos os serviços com as réplicas completas (ex.: `3/3`, `2/2`, `1/1`)
- [ ] **Demonstração de self-healing:** ao derrubar um container do backend com `docker kill <id>`, o Swarm sobe uma nova réplica em poucos segundos, o que se confere em `docker service ps epapirus_backend`
- [ ] A aplicação continua acessível em `http://localhost:3000` e `http://localhost:8000/api` (via *routing mesh*) enquanto a réplica é recriada
- [ ] `docker service scale epapirus_backend=5` escala o backend sem erros
- [ ] Documentação com o passo a passo e o roteiro da demonstração

## Observações técnicas

- **MySQL com 1 réplica:** o banco guarda estado no volume `mysql_data`, e replicá-lo exigiria configurar replicação do próprio MySQL, o que fica fora do escopo. O Swarm ainda garante que o banco seja reiniciado se cair.
- **O backend é stateless:** a autenticação usa JWT, sem `$_SESSION` e sem upload em disco. Por isso as réplicas funcionam sem nenhuma mudança no código.
- **Servidor `php -S`:** o servidor embutido do PHP atende uma requisição por vez. Isso é relevante para o teste de carga, em que comparar 1 réplica com 3 réplicas deve mostrar o ganho da orquestração.

## Relacionado

- Teste de carga com **k6** (issue separada, a ser feita futuramente)
- Documentação atual: `docs/execucao_em_docker.md`
