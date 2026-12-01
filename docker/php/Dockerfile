# Imagem oficial do PHP 8.3 com suporte a execução via CLI
FROM php:8.3-cli

# Extensões necessárias para o projeto
RUN docker-php-ext-install pdo_mysql

# Instala o Composer a partir da imagem oficial
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
