# E-Papirus

O E-Papirus é um sistema de gestão de biblioteca desenvolvido durante nossa graduação em Tecnologia para Sistemas em Internet (TSI) no IFPE - Campus Igarassu.
O projeto nasceu da necessidade de modernizar o acesso ao acervo acadêmico, facilitando tanto o trabalho administrativo quanto a consulta de livros, documentos e mídias pela comunidade escolar.

## Funcionalidades

O sistema foi projetado para cobrir todo o fluxo de operação de uma biblioteca moderna:

- Gestão de Usuários: Cadastro e controle de perfis da comunidade acadêmica.
- Catálogo Digital: Cadastro detalhado de livros, documentos e mídias.
- Controle de Circulação: Gerenciamento ágil de empréstimos e devoluções.
- Sistema de Alertas: Notificações automáticas sobre prazos de devolução.
- Inteligência de Dados: Geração de relatórios para análise de uso do acervo.
- Comunicação: Avisos sobre horários e funcionamento da biblioteca.

## Tecnologias

O projeto utiliza uma arquitetura desacoplada, com um frontend moderno em Next.js/React, um backend em PHP e banco de dados MySQL, containerizados e orquestrados via Docker.

### Frontend

- Framework: Next.js 16 (App Router)
- Biblioteca UI: React 19
- Estilização: Tailwind CSS 4 com Radix UI
- Componentes de Interface: Lucide React (ícones), Sonner (notificações toast)
- Experiência do Usuário: Embla Carousel e Swiper para componentes interativos.

### Backend

- Linguagem: PHP 8.3
- Segurança & Autenticação: Firebase PHP-JWT para implementação de tokens de acesso seguros.
- Comunicação: PHPMailer para gestão e envio de notificações por e-mail.
- Configuração: PHP Dotenv para gerenciamento de variáveis de ambiente e credenciais sensíveis.

### Infraestrutura & Banco de Dados

- Banco de Dados: MySQL 8.0 (com persistência em volume e importação automática em `utf8mb4`).
- Containerização e Orquestração: Docker, Docker Compose e Docker Swarm.

## Arquitetura do Sistema

O sistema opera no modelo Cliente-Servidor, onde o Frontend em Next.js consome a API desenvolvida em PHP. Com a infraestrutura Docker, os três serviços executam de forma isolada e integrada:

- **Frontend (`epapirus-frontend`):** Next.js 16 em modo de produção na porta `3000`.
- **Backend (`epapirus-backend`):** API PHP 8.3 na porta `8000`.
- **Banco de Dados (`epapirus-mysql`):** MySQL 8.0 na porta externa `3307` (interna `3306`), com volume persistente `mysql_data` e carga automática de `db.sql` e `seed.sql`.

---

## Como Executar o Projeto

### Pré-requisitos (Docker)

- [Docker Engine](https://docs.docker.com/engine/install/) e Docker Compose instalados (`docker --version` e `docker compose version`).
- Portas `3000`, `8000` e `3307` livres na máquina local.

---

### Configuração Inicial (Obrigatória para Docker)

1. **Clone o repositório e acesse a pasta raiz:**

```bash
git clone [https://github.com/cabarros3/e-papirus.git](https://github.com/cabarros3/e-papirus.git)
cd e-papirus
```

2. **Configure as variáveis de ambiente do backend:**

```bash
cp backend-php/env-exemple.txt backend-php/.env
```

Edite o arquivo `backend-php/.env` definindo `DB_HOST=mysql:3306` (nome do serviço na rede interna do Docker) e preenchendo suas credenciais de banco, JWT e e-mail (SMTP):

```env
DB_HOST=mysql:3306
DB_NAME=e_papirus
DB_USER=root
DB_PASS=sua_senha_aqui

MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=email_user_do_epapirus
MAIL_PASS=senha_de_app_sem_espacos

JWT_SECRET=secret_jwt_aqui
JWT_EXPIRATION=86400
```

> **Notas sobre o `.env`:**
> - Para `MAIL_PORT`, a porta SMTP recomendada para o Gmail é `587`.
> - O `MAIL_PASS` é a senha de app de 16 caracteres gerada na conta Google (**sem aspas e sem espaços**).
> - A chave `JWT_SECRET` serve como assinatura digital dos tokens. Use uma chave forte com pelo menos 32 ou 64 caracteres.
> - Evite espaços desnecessários ao redor do `=`.

3. **Disponibilize o `.env` na raiz do projeto:**

O `compose.yaml` lê um arquivo `.env` na raiz para configurar o serviço do MySQL.

- **Linux / macOS:**
```bash
ln -sf backend-php/.env .env
```

- **Windows (PowerShell ou WSL):**
```bash
cp backend-php/.env .env
```

---

### Opção 1: Executando com Docker Swarm (Orquestração com réplicas)

Na raiz do projeto, execute o script de deploy automatizado:

```bash
chmod +x scripts/swarm-deploy.sh
./scripts/swarm-deploy.sh
```

Esse comando único carrega as variáveis do `backend-php/.env`, inicializa o modo Swarm (caso ainda não esteja ativo), encerra containers do Compose para liberar as portas, reconstrói as imagens com o código atual e publica o stack `epapirus` (`docker-stack.yml`) com réplicas (3 do backend, 2 do frontend e 1 do MySQL).

Para conferir os serviços no ar:

```bash
docker service ls
```

*(Quando baixar novas alterações via `git pull`, basta rodar `./scripts/swarm-deploy.sh` novamente para atualizar as imagens e o stack.)*

---

### Opção 2: Executando com Docker Compose (Comando único)

Se preferir subir os três containers sem réplicas via Compose, execute na raiz do projeto:

```bash
docker compose up -d --build
```

Verifique se os serviços estão ativos (aguarde o `epapirus-mysql` atingir o status `Up (healthy)`):

```bash
docker compose ps
```

#### Comandos úteis do dia a dia (Docker Compose)

| Ação | Comando |
| --- | --- |
| Iniciar os containers já construídos | `docker compose up -d` |
| Parar os containers mantendo os dados do banco | `docker compose down` |
| Reconstruir após alterações no código (`git pull`) | `docker compose up -d --build` |
| Reconstruir apenas um serviço específico | `docker compose up -d --build backend` (ou `frontend`) |
| Acompanhar logs em tempo real | `docker compose logs -f backend` (ou `frontend` / `mysql`) |
| Resetar o banco do zero *(apaga o volume `mysql_data`)* | `docker compose down -v && docker compose up -d` |

---

### Endereços de Acesso (Docker)

Após subir o ambiente (via Swarm ou Compose), acesse:

- **Interface Web (Frontend):** `http://localhost:3000`
- **API Backend:** `http://localhost:8000/api`
- **MySQL (acesso externo via SGBD):** `127.0.0.1:3307`

---

### Opção 3: Executando Localmente (Sem Docker)

> **Atenção:** Caso utilize esta opção, pare os containers antes (`docker compose down`) para evitar conflito nas portas `3000` e `8000`, e altere `DB_HOST` em `backend-php/.env` para `localhost:3306`.

#### Frontend

No terminal:

1. Acesse a pasta:
```bash
cd frontend
```

2. Instale as dependências:
```bash
npm install
```

3. Configure seu arquivo `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```
```text
# Se usar XAMPP / WAMP / Apache clássico, utilize desta maneira:
NEXT_PUBLIC_API_URL=http://localhost/nome-da-sua-pasta-backend/api
```

4. Inicie o projeto dentro da pasta `frontend`:
```bash
npm run dev
```

#### Backend

No terminal:

1. Certifique-se de ter o Composer instalado.

2. Acesse a pasta do servidor/api:
```bash
cd backend-php
```

3. Instale as dependências do PHP:
```bash
composer install
```

4. Configure seu arquivo `.env` com `DB_HOST=localhost:3306` e suas credenciais de banco, e-mail e JWT.

5. **Importe o banco de dados:**

Certifique-se de estar na pasta `backend-php` e que os arquivos estão em `db/db.sql` e `db/seed.sql`.

No terminal MySQL ou em sua ferramenta de gerenciamento (phpMyAdmin, MySQL Workbench):
```bash
mysql -u seu_user -p < db/db.sql
mysql -u seu_user -p < db/seed.sql
```

Ou acessando o MySQL interativamente:
```sql
mysql -u seu_user -p

source db/db.sql
source db/seed.sql
```

6. Inicie o projeto:
```bash
php -S localhost:8000
```

## Documentação - Endpoints da API

A API é estruturada de forma modular, onde cada recurso possui seu próprio conjunto de rotas. As rotas são acessadas através do caminho base do backend (ex: `api/modulo/arquivo.php`). Abaixo estão os prefixos base para cada módulo:

| Módulo       | Prefixo Base       | Descrição                                               |
| ------------ | ------------------ | ------------------------------------------------------- |
| Autenticação | `/api/auth`        | Login, registro e verificação de token (me)             |
| Livros       | `/api/livros`      | Gestão do catálogo principal de obras                   |
| Exemplares   | `/api/exemplares`  | Controle das unidades físicas individuais de cada livro |
| Pessoas      | `/api/pessoas`     | Gestão de alunos, professores e usuários da biblioteca  |
| Empréstimos  | `/api/emprestimos` | Realização de empréstimos, devoluções e estatísticas    |
| Renovações   | `/api/renovacoes`  | Gestão de solicitações de extensão de prazo             |
| Dashboards   | `/api/dashboards`  | Métricas específicas para Admin e visão do Usuário      |
| Autores      | `/api/autores`     | Cadastro e listagem de autores das obras                |
| Assuntos     | `/api/assuntos`    | Categorização por temas e assuntos do acervo            |
| Reservas     | `/api/reservas`    | Solicitação e controle de reservas de livros            |

### 🔒 Segurança e Acesso

Muitas dessas rotas (especialmente login) exigem que o Token JWT seja enviado no cabeçalho da requisição para autorizar o acesso:

```http
Authorization: Bearer <seu_token_jwt_aqui>
```

## Desenvolvedores

- [Alan](https://github.com/alan-santosBS)
- [Camilla](https://github.com/cabarros3)
- [Dayvson](https://github.com/Devs097518)
- [João Vitor](https://github.com/vitorcorreiia)
- [Luhan](https://github.com/luhanfelipe)
- [Luisa](https://github.com/luisavmf0)
- [Yuri](https://github.com/yuriceleste)
````[cite: 1, 5, 6, 8]