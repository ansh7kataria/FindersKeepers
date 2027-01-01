# AI usage

## Development

Codex assisted with implementation, review, testing and packaging. GPT-6.2 Sol worked on the initial implementation. GPT-6.3 Astra reviewed and revised v1.1 and expanded regression coverage. The earlier discovery baseline was attributed to Astra by the project owner.

## Runtime

- The default matcher uses deterministic filters and a multinomial Naive Bayes classifier trained on the catalogue. It runs in the standalone browser app.
- Optional Groq reranking defaults to **openai/gpt-oss-20b** with low reasoning, temperature 0.2 and a cap of 768 completion tokens. **openai/gpt-oss-120b** is also supported. The request requires consent and carries approved preference messages and eligible public candidate metadata. The server validates the returned IDs and falls back to local matching on failure.
- Groq request scope, validation and failure handling were tested with fixtures. Live inference remains unverified.
