const CACHE_NAME = "syneidesis-v1";

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll([
            "/",
            "/en/",
            "/es/",
            "/style.css",
        ]))
    );

    self.skipWaiting();
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys
                    .filter((key) => key !== CACHE_NAME)
                    .map((key) => caches.delete(key))
            )
        )
    );

    self.clients.claim();
});

self.addEventListener("fetch", (event) => {
    const request = event.request;
    const url = new URL(request.url);

    if (
        request.method !== "GET" ||
        url.origin !== self.location.origin
    ) {
        return;
    }

    event.respondWith(
        fetch(request)
            .then((response) => {
                if (response.ok) {
                    const copia = response.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(request, copia);
                    });
                }

                return response;
            })
            .catch(async () => {
                const armazenado = await caches.match(request);

                if (armazenado) return armazenado;

                if (request.mode === "navigate") {
                    return (
                        await caches.match("/") ||
                        Response.error()
                    );
                }

                return Response.error();
            })
    );
});
