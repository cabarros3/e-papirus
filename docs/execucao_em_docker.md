# Como Rodar o e-Papirus com Docker (Stack Completa)

Este guia apresenta o passo a passo completo para configurar, executar e gerenciar toda a infraestrutura containerizada do **e-Papirus** via **Docker Compose**, orquestrando três serviços integrados:

* **Frontend (`epapirus-frontend`):** Next.js 16 + React 19 na porta `3000`
* **Backend (`epapirus-backend`):** API PHP 8.3 na porta `8000`
* **Banco de Dados (`epapirus-mysql`):** MySQL 8.0 na porta externa `3307` (interna `3306`), com importação automática do esquema (`db.sql`) e dados iniciais (`seed.sql`) em `utf8mb4`

---

## 1. Pré-requisitos

Antes de iniciar, verifique se o ambiente possui:

1. **Docker** e **Docker Compose** instalados:
   ```bash
   docker --version
   docker compose version
   ```
   * **No Linux (Ubuntu/Mint/Debian):** garanta que o serviço do Docker esteja ativo no sistema:
     ```bash
     sudo systemctl enable --now docker
     ```
   * **No Windows (com WSL):** abra o **Docker Desktop** no Windows e aguarde o daemon ficar ativo antes de rodar comandos no terminal WSL.

2. **Portas livres na máquina:** `3000`, `8000` e `3307`.
   * Para conferir no Linux/WSL se alguma porta já está em uso:
     ```bash
     ss -ltnp | grep -E ':3000|:8000|:3307'
     ```
     *(Se não retornar nada, as portas estão livres. Nota: o MySQL do Docker usa a porta externa `3307` justamente para não conflitar com um MySQL local que já esteja rodando na porta `3306` da máquina).*

---

## 2. Clonar e Atualizar o Repositório

Caso ainda não tenha o projeto na máquina, clone o repositório e entre na pasta raiz:

```bash
git clone https://github.com/cabarros3/e-papirus.git
cd e-papirus
```

Se o repositório já estiver clonado, garanta que você está na branch atualizada:

```bash
git checkout main
git pull origin main
```

---

## 3. Configurar as Variáveis de Ambiente (`.env`)

Por segurança, os arquivos `.env` não são versionados no Git. Você precisa criar o arquivo de configuração local do backend e vinculá-lo na raiz para que o Docker Compose configure tanto o **PHP** quanto o **MySQL**.

### Passo 3.1: Criar e editar o `backend-php/.env`

Copie o arquivo de exemplo:

```bash
cp backend-php/env-exemple.txt backend-php/.env
```

Abra `backend-php/.env` e configure conforme o ambiente Docker:

```env
DB_HOST=mysql:3306
DB_NAME=e_papirus
DB_USER=root
DB_PASS=sua_senha_aqui

MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=epapirus.biblioteca@gmail.com
MAIL_PASS=sua_senha_de_app_16_digitos

JWT_SECRET=sua_chave_secreta_jwt_aqui
JWT_EXPIRATION=86400
```

> **Pontos críticos para o funcionamento do banco:**
> * **`DB_HOST=mysql:3306`:** Dentro da rede interna do Docker Compose, `mysql` é o nome do serviço do banco. Deixar `localhost:3306` fará o backend falhar com `SQLSTATE[HY000] [2002] Connection refused`.
> * **`DB_USER` e `DB_PASS`:** Na primeira inicialização, o container `epapirus-mysql` lê essas variáveis para criar o banco `e_papirus` e configurar o usuário e a senha de acesso. Não utilize espaços na senha.

### Passo 3.2: Criar o link simbólico `.env` na raiz

O `compose.yaml` lê um arquivo `.env` na raiz do repositório para injetar `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD` e `MYSQL_ROOT_PASSWORD` no container do MySQL.

* **No Linux / WSL / macOS (link simbólico):**
  ```bash
  ln -sf backend-php/.env .env
  ```
* **No Windows PowerShell (cópia):**
  ```powershell
  Copy-Item backend-php/.env .env
  ```

Confirme se o atalho na raiz e as variáveis do banco estão corretos:

```bash
ls -la .env && grep -E '^DB_' backend-php/.env
```

---

## 4. Construir e Subir os Containers (Frontend, Backend e MySQL)

Na raiz do projeto (`e-papirus/`), execute:

```bash
docker compose up -d --build
```

**O que acontece nos bastidores durante esse comando:**
1. **MySQL (`epapirus-mysql`):** Baixa a imagem `mysql:8.0`, cria o volume persistente `e-papirus_mysql_data` e executa automaticamente os scripts montados em `/docker-entrypoint-initdb.d/`:
   * `01-db.sql` (cria o banco `e_papirus` e todas as 11 tabelas)
   * `02-seed.sql` (popula assuntos, autores e livros iniciais em `utf8mb4`)
2. **Healthcheck:** O Docker aguarda o MySQL responder ao `mysqladmin ping` e atingir o status `Healthy`.
3. **Backend e Frontend:** Somente após o banco estar saudável, o Compose inicia `epapirus-backend` (porta `8000`) e `epapirus-frontend` (porta `3000`).

---

## 5. Verificar os Serviços e Acessar o Sistema (Incluindo o MySQL)

### Passo 5.1: Conferir o status dos containers

```bash
docker compose ps
```

Os três containers devem aparecer ativos:
* **`epapirus-mysql`** → `Up (healthy)` na porta `0.0.0.0:3307->3306/tcp`
* **`epapirus-backend`** → `Up` na porta `0.0.0.0:8000->8000/tcp`
* **`epapirus-frontend`** → `Up` na porta `0.0.0.0:3000->3000/tcp`

### Passo 5.2: Validar se as tabelas e dados iniciais do MySQL foram importados

Você pode conferir diretamente no container se o `db.sql` e o `seed.sql` carregaram corretamente:

```bash
docker exec epapirus-mysql mysql -u root -p"$(grep '^DB_PASS=' backend-php/.env | cut -d '=' -f2)" -e "USE e_papirus; SHOW TABLES; SELECT COUNT(*) AS total_livros FROM livro;"
```

### Passo 5.3: Acessar a aplicação e o banco

* **Aplicação Web (Frontend):** `http://localhost:3000`
* **API REST (Backend):** `http://localhost:8000/api`
* **Terminal interativo do MySQL no container:**
  ```bash
  docker exec -it epapirus-mysql mysql -u root -p e_papirus
  ```
* **Acesso externo ao MySQL via SGBD (DBeaver, MySQL Workbench, Beekeeper):**
  * **Host:** `127.0.0.1` (ou `localhost`)
  * **Porta:** `3307`
  * **Banco de Dados:** `e_papirus`
  * **Usuário / Senha:** os mesmos definidos em `DB_USER` e `DB_PASS` no `.env`

---

## 6. Comandos Úteis do Dia a Dia

| Objetivo | Comando |
| :--- | :--- |
| **Iniciar os containers já construídos** | `docker compose up -d` |
| **Parar os containers mantendo os dados do MySQL** | `docker compose down` |
| **Reconstruir após alterações no código (`git pull`)** | `docker compose up -d --build` |
| **Recriar apenas o backend após editar o `.env`** | `docker compose up -d --force-recreate backend` |
| **Resetar o banco do zero (apaga o volume e reimporta SQLs)** | `docker compose down -v && docker compose up -d` |
| **Acompanhar logs do MySQL, Backend ou Frontend** | `docker compose logs -f mysql` *(ou `backend` / `frontend`)* |
| **Abrir o prompt SQL do MySQL dentro do container** | `docker exec -it epapirus-mysql mysql -u root -p e_papirus` |

---

## 7. Solução Rápida de Problemas Comuns

### 1. `SQLSTATE[HY000] [2002] Connection refused`
* **Causa:** O `DB_HOST` em `backend-php/.env` ainda está como `localhost:3306` ou o container `epapirus-mysql` não está rodando.
* **Solução:** Altere para `DB_HOST=mysql:3306` e recrie os containers:
  ```bash
  sed -i 's/^DB_HOST=.*/DB_HOST=mysql:3306/' backend-php/.env && docker compose up -d --force-recreate
  ```

### 2. `SQLSTATE[HY000] [1045] Access denied for user`
* **Causa:** O volume `e-papirus_mysql_data` foi criado antes de o link `.env` na raiz existir, ou você alterou `DB_USER`/`DB_PASS` depois da primeira subida. Como o MySQL não recria usuários quando o volume já existe, a senha fica dessincronizada.
* **Solução:** Garanta o link `.env -> backend-php/.env` na raiz e recrie o volume limpo:
  ```bash
  ln -sf backend-php/.env .env && docker compose down -v && docker compose up -d
  ```

### 3. `cp: 'backend-php/.env' and '.env' are the same file`
* **Causa:** O arquivo `.env` na raiz já é um link simbólico apontando para `backend-php/.env`.
* **Solução:** Não é necessário copiar; basta rodar `docker compose up -d --force-recreate`.

### 4. `port is already allocated` (porta `3000`, `8000` ou `3307` ocupada)
* **Causa:** Algum servidor local (PHP embutido, Apache, Node ou outro container Docker) já está escutando na porta.
* **Solução:** Pare o processo ou container que ocupa a porta antes de executar `docker compose up -d`.

### 5. Rodando fora do Docker (modo local tradicional)
* Caso precise rodar manualmente sem containers (`php -S localhost:8000` e `npm run dev`), pare antes o ambiente Docker (`docker compose down`) e altere `DB_HOST` em `backend-php/.env` para `localhost:3306`.
---

## 8. Próximo passo: Orquestração com Docker Swarm

Para rodar com réplicas, reinício automático de containers que caem (*self-healing*) e rolling update, veja [`execucao_em_swarm.md`](execucao_em_swarm.md).
