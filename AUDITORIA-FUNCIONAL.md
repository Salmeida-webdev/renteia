# Revisão funcional do Renteia

## Verificações locais

- Testes automatizados de autenticação, permissões, isolamento entre espaços e empresas, acesso de outro dispositivo a uma barbearia cadastrada, agenda, caixa, créditos, notificações e atendimento.
- Build estático do Netlify com hashes CSP e integridade dos scripts.
- Manifesto com ícones de 192 e 512 pixels, ícone adaptável e service worker para arquivos públicos.
- Revisão das regras responsivas da interface e dos estados de formulário.

## Limites

- A interface usa os arquivos responsivos existentes. A tentativa de abrir a prévia local no navegador em nuvem foi bloqueada pela política de URL. A inspeção visual em dispositivos reais ainda precisa ser feita no endereço publicado.
- O reconhecimento de voz depende de suporte e permissão do navegador.
- O assistente é guiado por regras e consultas ao D1. Não há modelo generativo externo contratado.
- Pagamentos são registros demonstrativos. Não há processamento bancário, cobrança recorrente ou emissão fiscal.
- Notificações internas são processadas por rotina agendada. Entrega externa por WhatsApp ou e-mail requer integração adicional.
- Relatórios consultam conjuntos limitados de registros. Históricos extensos exigem paginação e agregação no servidor.
- O ambiente inclui dados fictícios e acessos de demonstração. Para operação com dados reais, desative esses acessos e implemente recuperação de credenciais, política de privacidade, monitoramento e testes de carga e restauração.
