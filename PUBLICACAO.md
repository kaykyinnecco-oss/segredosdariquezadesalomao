# Coleção Salomão

## Abrir a prévia

Abra `site/index.html` com um duplo clique. As capturas para revisão em celular e desktop ficam em `previas/`.

## Configurar a página

A página é estática. Edite a copy, a oferta, os links de suporte, as galerias e o FAQ em \`site/index.html\`. Os termos e a política ficam em \`site/termos.html\` e \`site/privacidade.html\`.

- O destino de compra aparece nos links \`a[data-buy]\` do HTML e em \`CHECKOUT_URL\` de \`site/config.js\`. Mantenha os dois sincronizados para quem navega com ou sem JavaScript.
- O preço publicado deve coincidir com o valor enviado pelo Pixel em \`config.price\` e com a oferta da Cakto.
- O leitor ampliado usa as miniaturas do HTML e as imagens de \`config.samples\` na mesma ordem. O celular animado usa seis páginas WebP em \`assets/media/material-real/\`. Guarde o PDF de entrega fora de \`site/\`.
- As galerias contínuas têm uma sequência principal e uma cópia visual para o loop. Atualize ambas ao trocar imagens.

## Publicar

### Importar o repositório na Vercel

Selecione a pasta `site` em **Root Directory** e o preset **Other**. Habilite **Override** para **Build Command** e deixe o comando vazio. Mantenha o **Output Directory** padrão (`.`) e deixe **Install Command** vazio. O arquivo de entrada é `site/index.html`. As fontes, imagens e scripts são locais. A página dispensa Node.js, gerenciador de pacotes e variáveis de ambiente.

O destino dos botões é o campo público `CHECKOUT_URL` em `site/config.js`. Enquanto ele estiver vazio, os botões exibem o aviso de prévia. A pasta `originais/` reúne os arquivos de criação e fica fora da raiz publicada.

### Preparar a operação de venda

1. Na plataforma de venda, associe os três PDFs à compra e configure o envio do acesso por e-mail após a confirmação do pagamento. Confira o preço, o prazo de acesso, os meios de pagamento e a garantia disponíveis ao comprador.
2. Preencha `CHECKOUT_URL` e os links de suporte e políticas em `site/config.js`.
3. Envie **apenas o conteúdo de `site/`** para a raiz da hospedagem estática com HTTPS. O arquivo de entrada é `index.html`. Preserve as pastas de imagens e fontes e os arquivos CSS e JavaScript. A publicação dispensa instalação de pacotes e compilação.
4. No celular, abra a página publicada, confira o destino dos botões, a exibição do Segredo 01 e a sequência das conversas. Use o modo de teste da plataforma para conferir a entrega dos três PDFs no e-mail de uma compra aprovada.

### Meta Pixel

O Pixel `2429955871112248` é inicializado em `site/commerce.js`. A página envia `PageView` e `ViewContent` uma vez por carregamento e `InitiateCheckout` no clique de compra. O destino da Cakto preserva os parâmetros `utm_*` e `fbclid`.

Depois da publicação, confira os três eventos em **Testar eventos**, no Gerenciador de Eventos da Meta. Configure `Purchase` na plataforma de pagamento para registrá-lo após a confirmação real da compra.
