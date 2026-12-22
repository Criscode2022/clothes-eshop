---
title: Testing · CI
---

# Testing · CI

Hay un solo workflow, `.github/workflows/maestro.yml`, y corre en cada push y PR a `main` con dos trabajos a la vez: **Tests and build** (Vitest, los tests de `scripts/` y el build de producción) y **Maestro browser flows** (los 8 flujos en un navegador). Aparte, la plataforma de hosting construye cada push a `main`, sin lanzar los tests.

## Qué para un deploy hoy

| Puerta                   | Dónde                             | Qué para                                                                  |
| ------------------------ | --------------------------------- | ------------------------------------------------------------------------- |
| `npm ci`                 | Plataforma de hosting             | Un `package-lock.json` desfasado                                          |
| `ng build`               | Plataforma de hosting             | Un error de TypeScript o de plantilla, o un bundle inicial de más de 1 MB |
| `npm test`               | GitHub Actions, en cada push y PR | Un cambio que rompe un comportamiento probado                             |
| `maestro test .maestro/` | GitHub Actions, en cada push y PR | Un recorrido que se rompe en un navegador real                            |

`PROJECT.md` define cuándo un cambio está terminado: el build pasa, los tests pasan e incluyen el comportamiento cambiado, las rutas SSR responden con HTML renderizado, `npm run test:scripts` pasa si cambió `scripts/`, y no hay secretos en ficheros versionados. GitHub Actions comprueba el build, los tests y los recorridos en el navegador; el resto lo comprueba quien hace el commit.

## El workflow de Maestro

```yaml
- name: Install Maestro
  run: |
    curl -fsSL https://get.maestro.mobile.dev | bash
    echo "$HOME/.maestro/bin" >> "$GITHUB_PATH"
- name: Start the shop
  run: npm start > dev-server.log 2>&1 & # y espera a que :4200 responda
- name: Run the Maestro flows
  run: maestro test --headless --screen-size 1280x1400 .maestro/
```

Sin `DATABASE_URL` la tienda arranca con el libro en memoria: ningún secreto, ninguna escritura en Neon, y cada pasada empieza con el stock entero, así que `guest-checkout.yaml` nunca agota su talla. `MAESTRO_VERSION: 2.12.1` fija la versión del CLI, y `actions/setup-java` pone Java 21, sin el que Maestro no arranca. El runner no tiene pantalla, así que Chromium va headless, en una ventana de tamaño fijo. El token del job solo puede leer el repo. Si un flujo falla, el job sube las capturas y los logs de `~/.maestro/tests` como artefacto `maestro-debug`.

Un rojo aquí avisa, pero no para el deploy: la plataforma de hosting construye cada push a `main` sin mirar GitHub Actions.

## El trabajo de los tests

La suite no necesita servicios: con `DATABASE_URL` vacío, la tienda vive en memoria.

```yaml
- run: npm ci
- run: npm test -- --watch=false
- run: npm run test:scripts
- run: npm run build
```

No usa ningún secreto ni Chromium, porque los flujos completos de Vitest corren en jsdom. Los tests y el build compilan con las comprobaciones estrictas de Angular, así que hacen también de chequeo de tipos.
