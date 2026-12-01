
const CACHE_NAME = "bola-da-vez-v2";

const FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./manifest.json",
    "./icons/icon-192.png",
    "./icons/icon-512.png"
];


// INSTALAR E GUARDAR ARQUIVOS

self.addEventListener("install", event => {

    event.waitUntil(

        caches.open(CACHE_NAME)
            .then(cache => {
                return cache.addAll(FILES);
            })

    );

    self.skipWaiting();

});


// ATIVAR E LIMPAR VERSÕES ANTIGAS

self.addEventListener("activate", event => {

    event.waitUntil(

        caches.keys().then(keys => {

            return Promise.all(

                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))

            );

        })

    );

    self.clients.claim();

});


// BUSCAR ARQUIVOS

self.addEventListener("fetch", event => {

    if (event.request.method !== "GET") {
        return;
    }

    // Não interceptar requisições de outros sites
    if (new URL(event.request.url).origin !== self.location.origin) {
        return;
    }

    event.respondWith(

        fetch(event.request)

            .then(response => {

                if (response.ok) {

                    const copia = response.clone();

                    caches.open(CACHE_NAME)
                        .then(cache => {
                            cache.put(event.request, copia);
                        });

                }

                return response;

            })

            .catch(() => {

                return caches.match(event.request)
                    .then(response => {

                        if (response) {
                            return response;
                        }

                        return new Response(
                            "Você está sem conexão com a internet.",
                            {
                                status: 503,
                                headers: {
                                    "Content-Type": "text/plain; charset=utf-8"
                                }
                            }
                        );

                    });

            })

    );

});
