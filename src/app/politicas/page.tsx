import React from 'react';
import FadeIn from '@/components/FadeIn';

export default function PoliticasPage() {
  return (
    <div className="pt-32 pb-24 px-6 md:px-12 max-w-4xl mx-auto font-sans text-white">
      <FadeIn>
        <div className="border-b border-zinc-900 pb-6 mb-12">
          <span className="text-[10px] font-mono tracking-[0.3em] text-zinc-500 uppercase block mb-1">TRANSPARÊNCIA, CDC & LGPD</span>
          <h1 className="font-serif text-2xl md:text-4xl tracking-[0.2em] uppercase font-bold">POLÍTICAS // GARANTIA & PRIVACIDADE.</h1>
        </div>

        <div className="space-y-12">
          <section className="space-y-4">
            <h2 className="font-serif text-lg tracking-widest uppercase border-b border-zinc-900 pb-2">1. TROCAS E DEVOLUÇÕES (CDC ART. 49)</h2>
            <div className="font-mono text-xs text-zinc-400 space-y-4 leading-relaxed">
              <p>A LaRomme preza pela funcionalidade e integridade em cada detalhe. Caso seu artefato não atenda às suas expectativas, você possui o direito de solicitar a devolução ou troca dentro do prazo de <strong>7 (sete) dias corridos</strong> após o recebimento, conforme o Art. 49 do Código de Defesa do Consumidor.</p>
              <p><strong>CONDIÇÕES PARA TROCA:</strong> A peça deve retornar intacta, sem indícios de uso em treino, lavagem, odores ou alterações, mantendo todas as tags e a embalagem original. Peças reprovadas no controle de qualidade serão devolvidas ao remetente.</p>
              <p>Para iniciar o processo, entre em contato através do e-mail <strong>suporte@laromme.com.br</strong> informando o número do seu pedido.</p>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-lg tracking-widest uppercase border-b border-zinc-900 pb-2">2. PRIVACIDADE E PROTEÇÃO DE DADOS (LGPD)</h2>
            <div className="font-mono text-xs text-zinc-400 space-y-4 leading-relaxed">
              <p>Em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), coletamos apenas os dados estritamente necessários para processar sua compra, emitir documento fiscal e realizar a entrega: <strong>nome completo, CPF, e-mail, telefone/WhatsApp e endereço de destino</strong>.</p>
              <p><strong>OPERADORES E INFRAESTRUTURA:</strong> Para executar a operação com segurança técnica, compartilhamos apenas os dados indispensáveis com operadores especializados: <strong>Mercado Pago</strong> (processamento criptografado de Pix e Cartão sob certificação PCI-DSS — não armazenamos números de cartão em nossos servidores), <strong>Supabase & Vercel</strong> (infraestrutura em nuvem), <strong>Resend</strong> (envio de comprovantes e códigos de rastreio) e <strong>Melhor Envio / Transportadoras</strong> (etiquetagem e entrega).</p>
              <p><strong>RETENÇÃO E DIREITOS DO TITULAR:</strong> Registros fiscais e de pedidos são mantidos pelo prazo legal exigido pela legislação tributária (5 anos). Você pode solicitar a confirmação de tratamento, correção ou anonimização de seus dados pessoais a qualquer momento pelo canal <strong>suporte@laromme.com.br</strong>.</p>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-lg tracking-widest uppercase border-b border-zinc-900 pb-2">3. COOKIES E ARMAZENAMENTO LOCAL</h2>
            <div className="font-mono text-xs text-zinc-400 space-y-4 leading-relaxed">
              <p>Utilizamos armazenamento local (<em>localStorage</em>) estritamente funcional para manter os itens da sua sacola e o status de reserva temporária durante o checkout, além de cookies essenciais de sessão administrativa e métricas agregadas de navegação.</p>
            </div>
          </section>
        </div>
      </FadeIn>
    </div>
  );
}