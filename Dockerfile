FROM php:8.2-fpm

RUN apt-get update && apt-get install -y \
    git unzip libfreetype6-dev libjpeg62-turbo-dev libpng-dev \
    libicu-dev libxml2-dev libxslt1-dev libzip-dev libonig-dev libsodium-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install bcmath gd intl mysqli pdo_mysql soap sockets xsl zip opcache sodium \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

RUN printf "memory_limit=2G\nmax_execution_time=1800\nrealpath_cache_size=10M\nrealpath_cache_ttl=7200\n" \
    > /usr/local/etc/php/conf.d/magento.ini

WORKDIR /var/www/html
