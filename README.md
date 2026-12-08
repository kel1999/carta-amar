# Carta Amar Rooftop

Carta digital de Amar Restaurante Pizzería (Ilo) con pedido por WhatsApp.

- `index.html`: la carta (no hace falta tocarla para cambios de platos).
- `menu.json`: categorías, platos, descripciones y precios base, número de WhatsApp, costo base del táper y la dirección del panel (`api`).
- `apps-script/Code.gs`: el servicio que guarda lo que el encargado cambia en el Modo local (agotados, ocultos, precios, aviso del día, pausa de pedidos, táper). La clave se guarda en las Propiedades del script como `CLAVE`.

Modo local: abrir la carta con `#local` al final del link e ingresar la clave.
