# Changes

## 0.1.6

- El modelo puede solicitar las herramientas que ofrece la aplicación aunque sus herramientas integradas estén desactivadas.

## 0.1.5

- Una llamada a herramienta mal formada se repara cuando es posible o se vuelve a pedir hasta dos veces en la misma sesión antes de que falle la respuesta.

## 0.1.4

- Un proceso de agy atiende hasta ocho solicitudes a la vez, cada conversación en su propia sesión de agy; las delegaciones paralelas adicionales esperan en lugar de fallar.

## 0.1.3

- Reanuda la sesión de agy tras un reinicio y la compacta con /compact cuando está disponible; la compactación sigue la ventana de contexto del modelo.

## 0.1.2

- Las variantes xhigh disponibles se agrupan con los niveles de razonamiento de su modelo.

## 0.1.1

- Pedir que se acepte el riesgo de la cuenta antes de añadir el canal

## 0.1.0

- Usa modelos de Antigravity mediante la CLI agy instalada y con sesión iniciada
