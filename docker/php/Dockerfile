
# Imagem oficial do PHP 8.3 com suporte a execução via CLI
FROM php:8.3-cli

# Extensões necessárias para o projeto
# Instala dependências necessárias para a extensão ZIP
RUN apt-get update && apt-get install -y unzip libzip-dev \
    && docker-php-ext-install pdo_mysql zip \
    && rm -rf /var/lib/apt/lists/*

# Instala o Composer a partir da imagem oficial
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Define o diretório de trabalho do backend
WORKDIR /var/www/html

# Copia os arquivos de dependências
COPY backend-php/composer.json backend-php/composer.lock ./

# Instala as dependências PHP do projeto
RUN composer install --no-dev --prefer-dist --no-interaction

# Copia o código-fonte do backend para a imagem
COPY backend-php/ .

# Disponibiliza a porta da API
EXPOSE 8000

# Inicia o servidor embutido do PHP
CMD ["php", "-S", "0.0.0.0:8000", "-t", "/var/www/html"]
