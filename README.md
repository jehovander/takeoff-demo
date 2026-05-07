# Takeoff Demo · AI Construction Quantity Estimator

Sube un plano arquitectónico y obtén un estimado estructurado de elementos
(paredes, puertas, ventanas), cantidades y áreas aproximadas — generado por un
modelo de visión open-source.

> Demo construido como prueba de concepto para flujos de **construction takeoff**
> asistidos por IA. La meta no es reemplazar al estimador humano: es darle un
> punto de partida estructurado que pueda revisar y refinar.

## Stack

- **Next.js 16** (App Router) + **TypeScript**
- **Tailwind CSS v4**
- **Groq** sirviendo `meta-llama/llama-4-scout-17b-16e-instruct` (visión)
- Deploy: **Vercel** (Serverless)

Elegí Groq sobre proveedores de pago porque:

1. **Free tier real** (14,400 requests/día) — ideal para un demo público.
2. **Latencia muy baja** — Groq es famoso por su throughput.
3. **Provider-agnostic**: cambiar a Anthropic/OpenAI vision es ~5 líneas en
   `lib/groq-client.ts`.

## Cómo correr en local

```bash
npm install
cp .env.example .env.local   # añade tu GROK_API_KEY
npm run dev
```

Abre <http://localhost:3000>.

> Si estás en una IP que Groq bloquea (ej. Venezuela), conecta una VPN o
> despliega a Vercel — desde producción funciona sin VPN.

## Cómo funciona

1. El usuario sube una imagen (PNG/JPG/WEBP) — el cliente la convierte a
   base64.
2. `POST /api/analyze` valida tipo y tamaño, y pasa la imagen al modelo de
   visión con un system prompt que pide JSON estructurado.
3. El modelo devuelve un `TakeoffResult` con:
   - `summary`: descripción general del plano.
   - `elements[]`: tipo, conteo y medidas aproximadas.
   - `estimatedAreas`: área total y por habitación.
   - `notes`: limitaciones detectadas (escala faltante, baja calidad, etc.).
4. La UI renderiza los resultados como cards y permite exportar a JSON.

Ver [`lib/groq-client.ts`](./lib/groq-client.ts) para el prompt completo.

## Limitaciones conocidas

- Los modelos de visión open-source aún se equivocan al contar elementos
  pequeños o leer texto rotado. La UI marca claramente que es un *estimado*.
- No procesa PDFs nativos (sólo imágenes). Para PDFs, el siguiente paso sería
  renderizar cada página a imagen con `pdf.js` antes de enviarla.
- El cálculo de áreas depende de que el plano tenga escala visible. Si no, se
  devuelve `null` y se anota el motivo.

## Roadmap (si pasara a producción)

- Multi-página: tour por planos completos (planta + cortes + fachadas).
- Comparación contra dataset etiquetado por estimadores reales.
- A/B entre proveedores (Groq vs Anthropic vs OpenAI) con métricas de costo y
  precisión.
- Export a CSV / Excel para integrar a flujos existentes.

---

Demo por [Jehovander Delgado](https://jehovander.vercel.app).
