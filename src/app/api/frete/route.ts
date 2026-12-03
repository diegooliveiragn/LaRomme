import { checkRateLimit } from '@/lib/rate-limit';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  if (!checkRateLimit(req, 'frete', 25, 60000)) {
    return NextResponse.json(
      { success: false, error: 'Muitas cotações de frete seguidas. Aguarde um instante.' },
      { status: 429 }
    );
  }
  try {
    const body = await req.json();
    const rawCep = body.destinationCep || body.cep || '';
    const items = body.items || [];

    const token = process.env.MELHORENVIO_TOKEN;
    const originCep = process.env.MELHORENVIO_ORIGIN_CEP || '60165120';

    const cleanDestination = String(rawCep).replace(/\D/g, '');
    if (cleanDestination.length !== 8) {
      return NextResponse.json({ success: false, error: 'CEP de destino inválido.' }, { status: 400 });
    }

    const validOptions: any[] = [];

    // CEPs de Fortaleza (60000-000 a 60999-999) e Região Metropolitana (61600-000 a 61999-999)
    const isFortalezaRMF = /^(60\d{6}|61[6-9]\d{5})$/.test(cleanDestination);

    if (isFortalezaRMF) {
      validOptions.push({
        id: 'motoboy-fortaleza',
        name: 'Entrega Expressa Fortaleza (Motoboy)',
        company: 'LaRomme Direct',
        picture: '',
        price: 15.00,
        deliveryTime: 1,
        delivery_time: 1,
      });
    }

    // Consulta cotação nacional via MelhorEnvio
    if (token) {
      const productsPayload = items.map((item: any) => ({
        id: item.productId || 'artefato-laromme',
        width: 20,
        height: 15,
        length: 20,
        weight: 0.3,
        insurance_value: item.priceNumeric || 150,
        quantity: item.quantity || 1,
      }));

      const response = await fetch('https://melhorenvio.com.br/api/v2/me/shipment/calculate', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'User-Agent': 'LaRomme (suporte@laromme.com.br)',
        },
        body: JSON.stringify({
          from: { postal_code: originCep },
          to: { postal_code: cleanDestination },
          products: productsPayload,
        }),
      });

      if (response.ok) {
        const optionsData = await response.json();
        const meOptions = optionsData
          .filter((option: any) => !option.error && option.price)
          .map((option: any) => {
            const days = option.custom_delivery_time || option.delivery_time;
            return {
              id: String(option.id),
              name: option.name,
              company: option.company?.name || 'Transportadora',
              picture: option.company?.picture || '',
              price: parseFloat(option.custom_price || option.price),
              deliveryTime: days,
              delivery_time: days,
            };
          });

        validOptions.push(...meOptions);
      }
    }

    // Fallback padrão caso o token do MelhorEnvio ainda não esteja configurado
    if (validOptions.length === 0) {
      validOptions.push({
        id: 'envio-nacional-padrao',
        name: 'Envio Nacional Rastreável',
        company: 'Correios / Transportadora',
        picture: '',
        price: 24.90,
        deliveryTime: 5,
        delivery_time: 5,
      });
    }

    const primary = validOptions[0];

    return NextResponse.json({
      success: true,
      options: validOptions,
      name: primary.name,
      price: primary.price,
      days: primary.deliveryTime,
    });
  } catch {
    console.error('[FRETE_ERROR] Falha na cotação.');
    return NextResponse.json({ success: false, error: 'Erro ao calcular frete.' }, { status: 500 });
  }
}