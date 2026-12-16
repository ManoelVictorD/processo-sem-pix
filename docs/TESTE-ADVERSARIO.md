# Teste adversário — Processo Sem Pix

Perguntas que um adversário (ou um cético) faria, e onde cada uma é respondida:

- **“E se o golpista usar o número verdadeiro clonado?”** Pedido de Pix/senha continua regra dura mesmo vindo do número conhecido — teste em `tests/verificacao.test.js` (“confirmar no número antigo NÃO apaga pedido de Pix”) e invariante do fuzz.
- **“E se ele citar a OAB verdadeira?”** A conferência manda comparar o telefone do cadastro, e OAB que confere só reduz pontos, nunca apaga regra dura.
- **“E se a voz for idêntica?”** Sinal explicado como clonagem; soma risco em vez de tranquilizar.
- **“O app pode dizer que é seguro e a pessoa pagar?”** Não existe nível “seguro”; o piso é “sem sinais neste roteiro” com ressalva e conferência obrigatória.
- **“Importar JSON pode injetar script?”** Importação passa pela sanitização completa e toda exibição é escapada; CSP `script-src 'self'` fecha a porta restante.
- **“O registro de evidências vaza para algum servidor?”** Não há servidor nem telemetria; exportação é download local gerado no aparelho.
- **“E se a fonte estiver errada?”** Cada fato carrega fonte e data (`src/lib/regras.js`); correção de fonte é incidente número 1 do plano de resposta.
