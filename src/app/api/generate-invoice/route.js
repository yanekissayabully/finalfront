import { NextResponse } from 'next/server';
import puppeteer from 'puppeteer';

export async function POST(req) {
  const { firstName, lastName, address, phone, iin, cartItems, total } = await req.json();

  const today = new Date();
  const formattedDate = today.toLocaleDateString('ru-RU');

  const html = `
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; font-size: 12px; padding: 40px; }
          .top-notice { font-size: 11px; margin-bottom: 20px; }
          .beneficiary-table, .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
          }
          .beneficiary-table td, .beneficiary-table th, 
          .items-table td, .items-table th {
            border: 1px solid black;
            padding: 6px;
          }
          .title {
            font-weight: bold;
            font-size: 18px;
            text-align: center;
            margin: 20px 0;
          }
          .supplier, .buyer {
            margin: 10px 0;
            font-size: 13px;
          }
          .buyer {
            color: red;
            font-weight: bold;
          }
          .summary {
            margin-top: 15px;
            font-size: 14px;
            font-weight: bold;
          }
          .summary .red {
            color: red;
          }
          .executor {
            margin-top: 50px;
            font-size: 13px;
          }
          .executor .line {
            display: inline-block;
            border-top: 1px solid black;
            width: 200px;
            margin-left: 20px;
          }
        </style>
      </head>
      <body>
        <div class="top-notice">
          Внимание! Оплата данного счета означает согласие с условиями поставки товара.
          Уведомление об оплате обязательно, в противном случае не гарантируется наличие товара на складе.
          Товар отпускается по факту прихода денег на р/с Поставщика, самовывозом, при наличии доверенности и документов удостоверяющих личность.
        </div>

        <table class="beneficiary-table">
          <tr>
            <td>Бенефициар: Индивидуальный предприниматель "Leka Beauty"<br>
            В лице директора Накуповой Сауле Галихановны</td>
            <td>ИИК<br>KZ208560000006209476</td>
            <td>Кбе<br>19</td>
          </tr>
          <tr>
            <td>БИН: 910124400172<br>Банк бенефициара:<br>АО "Банк Центр Кредит", г. Алматы</td>
            <td>БИК<br>KCJBKZKX</td>
            <td>Код назначения платежа<br>710</td>
          </tr>
        </table>

        <div class="title">
          Счет на оплату №6/н от ${formattedDate} без НДС
        </div>

        <div class="supplier">
          <strong>Поставщик:</strong><br>
          ИИН/БИН: 910124400172, ИП "Leka Beauty"<br>
          Юр. Адрес: Республика Казахстан, город Алматы, улица Биянху 67<br>
          Тел.: +7 702 272 00 00
        </div>

        <div class="buyer">
          <div>Покупатель: ${firstName} ${lastName}</div>
          ИИН/БИН: ${iin}<br>
          Юр. Адрес: ${address}  Тел.: ${phone}
        </div>

        <div><strong>Договор:</strong> от</div>

        <table class="items-table">
          <thead>
            <tr>
              <th>№</th>
              <th>Код</th>
              <th>Наименование</th>
              <th>Кол-во</th>
              <th>Ед.</th>
              <th>Цена</th>
              <th>Сумма</th>
            </tr>
          </thead>
          <tbody>
            ${cartItems.map((item, idx) => `
              <tr>
                <td>${idx + 1}</td>
                <td>${item.base_sku}</td>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>шт.</td>
                <td>${item.price.toLocaleString('ru-RU')}</td>
                <td>${(item.price * item.quantity).toLocaleString('ru-RU')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="summary">
          <div>Всего наименований ${cartItems.length} на сумму ${total.toLocaleString('ru-RU')} тг.</div>
          <div class="red">Всего к оплате: ${total.toLocaleString('ru-RU')} тг.</div>
        </div>

        <div class="executor">
          Исполнитель <span class="line"></span> / Накупова С.Г.
        </div>
      </body>
    </html>
  `;

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox']
  });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });

  const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });

  await browser.close();

  return new NextResponse(pdfBuffer, {
    status: 200,
    headers: {
      'Content-Disposition': 'attachment; filename=invoice.pdf',
      'Content-Type': 'application/pdf',
    },
  });
}


// import { NextResponse } from 'next/server';
// import PDFDocument from 'pdfkit';
// import blobStream from 'blob-stream';

// export async function POST(req) {
//   try {
//     const { firstName, lastName, address, phone, iin, cartItems, total } = await req.json();
//     const today = new Date();
//     const formattedDate = today.toLocaleDateString('ru-RU');

//     // Создаем PDF документ
//     const doc = new PDFDocument({ size: 'A4', margin: 40 });

//     // Создаем стрим для преобразования в Buffer
//     const buffers = [];
//     doc.on('data', buffers.push.bind(buffers));
//     doc.on('end', () => {}); // Обработчик завершения

//     // Заголовок
//     doc.fontSize(14).text('Счет на оплату', { align: 'center' }).moveDown(0.5);
//     doc.fontSize(10).text(`№6/н от ${formattedDate} без НДС`, { align: 'center' }).moveDown(1);

//     // Информация о поставщике
//     doc.fontSize(10).text('Поставщик:', { continued: true }).font('Helvetica-Bold').text(' ИП "Leka Beauty"').font('Helvetica');
//     doc.text('ИИН/БИН: 910124400172', { indent: 20 });
//     doc.text('Юр. Адрес: Республика Казахстан, г. Алматы, ул. Биянху 67', { indent: 20 });
//     doc.text('Тел.: +7 702 272 00 00', { indent: 20 }).moveDown(1);

//     // Информация о покупателе
//     doc.fontSize(10).text('Покупатель:', { continued: true }).font('Helvetica-Bold').text(` ${firstName} ${lastName}`).font('Helvetica');
//     doc.text(`ИИН/БИН: ${iin}`, { indent: 20 });
//     doc.text(`Юр. Адрес: ${address}`, { indent: 20 });
//     doc.text(`Тел.: ${phone}`, { indent: 20 }).moveDown(1);

//     // Таблица с товарами
//     doc.fontSize(10).text('Товары:', { underline: true }).moveDown(0.5);

//     // Заголовки таблицы
//     doc.font('Helvetica-Bold');
//     doc.text('№', 50, doc.y);
//     doc.text('Код', 80, doc.y);
//     doc.text('Наименование', 150, doc.y);
//     doc.text('Кол-во', 350, doc.y);
//     doc.text('Цена', 420, doc.y);
//     doc.text('Сумма', 490, doc.y);
//     doc.font('Helvetica');

//     // Данные товаров
//     cartItems.forEach((item, idx) => {
//       doc.text(`${idx + 1}`, 50, doc.y + 15);
//       doc.text(item.base_sku, 80, doc.y);
//       doc.text(item.name, 150, doc.y);
//       doc.text(`${item.quantity} шт.`, 350, doc.y);
//       doc.text(`${item.price.toLocaleString('ru-RU')} тг`, 420, doc.y);
//       doc.text(`${(item.price * item.quantity).toLocaleString('ru-RU')} тг`, 490, doc.y);
//       doc.moveDown(0.8);
//     });

//     // Итоговая сумма
//     doc.moveDown(1);
//     doc.font('Helvetica-Bold').text(`Всего к оплате: ${total.toLocaleString('ru-RU')} тг`, { align: 'right' });

//     // Подпись
//     doc.moveDown(3);
//     doc.font('Helvetica').text('Исполнитель: ___________________ / Накупова С.Г.', { align: 'right' });

//     // Завершаем документ
//     doc.end();

//     // Ждем завершения записи
//     await new Promise((resolve) => doc.on('end', resolve));

//     // Возвращаем PDF
//     const pdfBuffer = Buffer.concat(buffers);
//     return new NextResponse(pdfBuffer, {
//       headers: {
//         'Content-Disposition': 'attachment; filename=invoice.pdf',
//         'Content-Type': 'application/pdf',
//       },
//     });
//   } catch (error) {
//     console.error('Error generating PDF:', error);
//     return NextResponse.json({ error: 'Failed to generate invoice' }, { status: 500 });
//   }
// }