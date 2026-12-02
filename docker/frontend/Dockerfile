# Imagem oficial leve do Node.js 20
FROM node:20-alpine

# Define o diretório de trabalho dentro do container
WORKDIR /app

# Copia os arquivos de dependências primeiro (aproveita cache de camadas)
COPY frontend/package.json frontend/package-lock.json ./

# Instala as dependências exatamente conforme o lockfile
RUN npm ci

# Copia o restante do código-fonte do frontend (respeitando o .dockerignore)
COPY frontend/ .

# Define a URL pública da API em tempo de build (o Next.js embute NEXT_PUBLIC_* no bundle)
ARG NEXT_PUBLIC_API_URL=http://localhost:8000/api
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

# Compila a aplicação Next.js para produção
RUN npx next build --webpack

# Documenta a porta padrão do Next.js
EXPOSE 3000

# Inicia o servidor de produção do Next.js
CMD ["npm", "run", "start"]
