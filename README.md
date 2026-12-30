# Renteia

Plataforma demonstrativa de gestão de barbearias. A interface pública e o PWA são publicados no Netlify. A API e os dados residem em Cloudflare Workers e D1.

## Executar localmente

Requer Node.js 24 ou superior.

```sh
npm test
npm run dev
```

Abra http://localhost:3000. O servidor de desenvolvimento usa SQLite em memória. Para persistir dados locais, defina `RENTEIA_DB` com o caminho de um arquivo SQLite.

## Arquitetura

- `public/` contém a interface responsiva, imagens, fontes e arquivos do PWA.
- `src/api.js` implementa autenticação, permissões, agenda, caixa, relatórios e atendimento.
- `src/worker.js` expõe a API com binding D1 e executa a manutenção agendada.
- `drizzle/` contém o esquema inicial e migrações aditivas.
- `npm run build` gera o site em `dist/site` e o Worker em `dist/worker.js`.

O Netlify encaminha `/api/*` ao Worker definido em `public/_redirects`. O Worker aceita requisições de escrita somente da origem configurada em `APP_ORIGIN`. A autenticação usa cookies HttpOnly, Secure e SameSite=Strict. A política CSP do site é gerada no build com hashes dos scripts, integridade SRI e `strict-dynamic`.

## Cloudflare

O arquivo `wrangler.toml` identifica o banco D1 e o cron de manutenção. Antes de publicar em outra conta, substitua os identificadores, aplique as migrações com Wrangler e ajuste `APP_ORIGIN` e o destino em `public/_redirects`. Execute o build antes de usar Wrangler. Não inclua tokens ou senhas de contas no repositório.

## Acesso e isolamento

As barbearias de exemplo criam espaços fictícios independentes por visitante. Os botões de perfil preenchem as credenciais fictícias. Barbearias cadastradas pela administração recebem identificador global e acesso por credenciais próprias, inclusive em outro dispositivo. A API valida empresa e perfil em cada operação protegida.

## PWA

A landing oferece instalação pelo navegador e instruções para dispositivos que exigem instalação pelo menu. O service worker guarda somente arquivos públicos. Operações, autenticação e dados do painel exigem conexão. A interface exibe aviso quando está offline.

## Limites operacionais

O assistente responde por regras e consultas ao banco, com encaminhamento humano. A voz opcional em português depende do suporte e das permissões do navegador. Pagamentos são lançamentos demonstrativos, sem processamento bancário. Mensagens externas, cobrança recorrente e emissão fiscal não estão integradas. Notificações internas são processadas pelo cron e durante o acesso.

Antes de uso com dados reais, desative os acessos fictícios, estabeleça uma política de retenção e privacidade, configure recuperação de credenciais e verifique backups, monitoramento e testes de carga. O cadastro de espaços demonstrativos gera dados no D1.

## Verificação

Os testes cobrem perfis, isolamento, acesso de outro dispositivo a barbearias cadastradas, agenda, caixa, créditos e atendimento. Consulte `AUDITORIA-FUNCIONAL.md` para os limites da validação.
