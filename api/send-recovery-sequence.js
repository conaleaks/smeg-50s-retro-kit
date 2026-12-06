export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const apiKey = process.env.GREEN_SEND_API_KEY || "";
  if (!apiKey) {
    return res.status(500).json({ error: 'GreenSend API key not configured' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const query = req.query || {};

    const toEmail = (body.email || query.email || '').trim().toLowerCase();
    if (!toEmail || !toEmail.includes('@')) {
      return res.status(400).json({ error: 'Valid email is required' });
    }

    const step = parseInt(body.step || query.step || '1', 10);
    const name = body.name || query.name || 'Valued Customer';
    const amount = Number(body.amount || query.amount || 1399);
    const qty = Number(body.quantity || query.qty || 1);
    const productTitle = body.product_title || "Smeg 50's Style Complete 5-Piece Kitchen Collection Kit";

    const host = req.headers.host || "smeg-50s-retro-kit-sa.vercel.app";
    const protocol = req.headers['x-forwarded-proto'] || 'https';
    const isLocal = host.includes('localhost') || host.includes('127.0.0.1');
    const baseUrl = isLocal ? "https://smeg-50s-retro-kit-sa.vercel.app" : `${protocol}://${host}`;
    const actionBase = `${protocol}://${host}`;

    let productImage = body.product_image || 'imagens/smeg_kit_1_pastel_mix.jpg';
    if (!productImage.startsWith('http')) {
      productImage = `${baseUrl}/${productImage.replace(/^\//, '')}`;
    }

    const oldPrice = '6,999';
    let subject, badgeText, badgeColor, badgeTextColor, badgeBorder, headline, bodyText, ctaText, btnColor, checkoutUrl;
    let voucherBoxHtml = "";
    let discountBadge = '<span style="display:inline-block;background:#e0f2fe;color:#0369a1;font-size:11px;font-weight:700;padding:2px 6px;border-radius:4px;margin-left:6px;">SPECIAL DEAL</span>';
    let displayAmount = amount;
    let displayOldPrice = `R ${oldPrice}`;

    if (step === 1) {
      subject = "Did you forget something? Your Takealot Smeg Kitchen Set is reserved!";
      badgeText = "&#9203; LIMITED TIME: PROMOTIONAL PRICE RESERVED";
      badgeColor = "#fff1f2"; badgeTextColor = "#e11d48"; badgeBorder = "#fecdd3";
      headline = "You left your Smeg 50's Style Complete 5-Piece Kitchen Kit in your cart!";
      bodyText = `We noticed you started checking out on Takealot, but didn't finish your order. Good news: we have temporarily saved your Complete 5-Piece Smeg Collection at the promotional deal price of <strong>R ${amount}</strong>.`;
      ctaText = "Complete Your Order Now &rarr;";
      btnColor = "#0b56a4";
      checkoutUrl = `${actionBase}/checkout.html?price=${amount}&qty=${qty}&title=${encodeURIComponent(productTitle)}&img=${encodeURIComponent('imagens/smeg_kit_1_pastel_mix.jpg')}`;
    } else if (step === 2) {
      subject = `Action required: Your Smeg Kit price of R ${amount} expires soon`;
      badgeText = "&#9888;&#65039; LOW STOCK ALERT: RESERVATION EXPIRING";
      badgeColor = "#fffbeb"; badgeTextColor = "#b45309"; badgeBorder = "#fde68a";
      headline = "Your promotional reservation is about to expire!";
      bodyText = `Due to extremely high demand during our Special Merry Christmas Sale, we can only hold promotional stock for a short period. Your reserved Smeg 50's Retro 5-Piece Kitchen Kit will soon be released back to other shoppers and the price will return to R ${oldPrice}.`;
      ctaText = "Secure Your Promotional Price Now &rarr;";
      btnColor = "#b45309";
      checkoutUrl = `${actionBase}/checkout.html?price=${amount}&qty=${qty}&title=${encodeURIComponent(productTitle)}&img=${encodeURIComponent('imagens/smeg_kit_1_pastel_mix.jpg')}`;
    } else {
      displayAmount = 197;
      displayOldPrice = (amount && amount !== 197) ? `R ${amount}` : `R ${oldPrice}`;
      subject = "FLASH DEAL: Your Smeg 50's Style Kitchen Set dropped to ONLY R 197! ⚡";
      badgeText = "&#128293; EXCLUSIVE CLEARANCE PROMOTION: ONLY R 197";
      badgeColor = "#fef2f2"; badgeTextColor = "#dc2626"; badgeBorder = "#fca5a5";
      headline = "Special Clearance Promotion: Complete your order for ONLY R 197!";
      bodyText = `We noticed your reserved Smeg 50's Style Complete Kitchen Collection is still waiting in your cart. Because stock must be cleared today, our management unlocked an unprecedented <strong>flash clearance deal</strong>: you can finalize your order right now for <strong>ONLY R 197</strong>, plus <strong>Free Nationwide Delivery</strong>.<br><br>This special price of R 197 has been pre-applied to your checkout link below. Valid for the next 2 hours only or until remaining sets sell out.`;
      ctaText = "Pay Only R 197 &amp; Complete Order Now &rarr;";
      btnColor = "#dc2626";
      checkoutUrl = `${actionBase}/checkout.html?price=197&qty=${qty}&voucher=TAKE197&promo=flash197&title=${encodeURIComponent(productTitle)}&img=${encodeURIComponent('imagens/smeg_kit_1_pastel_mix.jpg')}`;
      discountBadge = '<span style="display:inline-block;background:#fee2e2;color:#dc2626;font-size:11px;font-weight:800;padding:2px 7px;border-radius:4px;margin-left:6px;">CLEARANCE: R 197</span>';
      voucherBoxHtml = `
        <div style="background:#fff5f5;border:2px dashed #e53e3e;border-radius:8px;padding:18px 20px;margin:22px 0;text-align:center;">
          <div style="font-size:11px;font-weight:800;color:#c53030;text-transform:uppercase;letter-spacing:1px;">&#9889; Secret Warehouse Clearance Deal</div>
          <div style="font-size:32px;font-weight:900;color:#e53e3e;margin:6px 0 2px;">ONLY R 197</div>
          <div style="font-size:13.5px;font-weight:700;color:#2d3748;">Voucher TAKE197 Auto-Applied &bull; Price Dropped to R 197 Flat</div>
          <div style="font-size:11.5px;color:#718096;margin-top:4px;">&#9203; Valid for the next 2 hours only &bull; Free Priority Delivery Included</div>
        </div>
      `;
    }

    const htmlBody = `
      <div style="max-width:600px;margin:20px auto;background:#fff;border-radius:8px;border:1px solid #e1e4e8;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#333;overflow:hidden;">
        <div style="background:#ffffff;padding:26px 20px;text-align:center;border-bottom:2px solid #0b56a4;">
          <img src="${baseUrl}/imagens/Takealot_logo.svg.png" alt="takealot.com" width="190" style="display:block;margin:0 auto;max-width:190px;height:auto;" />
        </div>
        <div style="padding:32px 26px;">
          <div style="display:inline-block;background:${badgeColor};color:${badgeTextColor};border:1px solid ${badgeBorder};padding:6px 14px;border-radius:20px;font-size:12px;font-weight:800;margin-bottom:18px;">${badgeText}</div>
          <h2 style="font-size:20px;font-weight:800;color:#0b56a4;margin-top:0;margin-bottom:12px;">Hi ${name},</h2>
          <p style="font-size:16px;font-weight:700;color:#1e293b;margin-bottom:8px;">${headline}</p>
          <p style="font-size:14.5px;line-height:1.6;color:#4a5568;margin-top:0;">${bodyText}</p>
          ${voucherBoxHtml}
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:18px;margin:22px 0;">
            <div style="font-size:11.5px;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:12px;border-bottom:1px solid #e2e8f0;padding-bottom:6px;">Reserved Item in Your Cart</div>
            <table style="width:100%;border-collapse:collapse;">
              <tr>
                <td style="width:96px;vertical-align:top;padding-right:14px;">
                  <img src="${productImage}" alt="${productTitle}" width="90" height="90" style="display:block;width:90px;height:90px;object-fit:contain;border:1px solid #e2e8f0;border-radius:6px;background:#fff;padding:3px;" />
                </td>
                <td style="vertical-align:top;">
                  <div style="font-size:14px;font-weight:700;color:#1a202c;line-height:1.4;">${productTitle}</div>
                  <div style="font-size:12px;color:#64748b;margin-top:4px;">Quantity: ${qty} &bull; Condition: Brand New &bull; Fast Delivery</div>
                  <div style="margin-top:8px;">
                    <span style="font-size:18px;font-weight:800;color:${btnColor};">R ${displayAmount}</span>
                    <span style="font-size:13px;color:#94a3b8;text-decoration:line-through;margin-left:6px;">${displayOldPrice}</span>
                    ${discountBadge}
                  </div>
                </td>
              </tr>
            </table>
          </div>
          <a href="${checkoutUrl}" style="display:block;text-align:center;background:${btnColor};color:#fff!important;text-decoration:none;padding:16px 24px;border-radius:6px;font-size:16px;font-weight:800;margin:26px 0 12px;box-shadow:0 4px 12px rgba(0,0,0,0.15);">${ctaText}</a>
          <p style="font-size:12.5px;color:#718096;text-align:center;margin:12px 0 0;">Safe, encrypted &amp; verified 3D-Secure payment. Free nationwide delivery.</p>
        </div>
        <div style="background:#f1f5f9;padding:22px;text-align:center;font-size:11.5px;color:#64748b;border-top:1px solid #e2e8f0;">
          &copy; 2026 Takealot Online (Pty) Ltd. Foreshore, Cape Town, 8001.<br>Support: support@takealot.co.za
        </div>
      </div>
    `;

    const gsResp = await fetch("https://greensend.app/v1/messages", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        idempotency_key: `tak-recovery-step${step}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        channel: "email",
        sender_name: "Takealot.com",
        to: toEmail,
        message: {
          subject: subject,
          text: `Hi ${name},\n\n${headline}\n\nItem: ${productTitle}\nPrice: R ${displayAmount}\nCheckout: ${checkoutUrl}\n\nTakealot Support: support@takealot.co.za`,
          html: htmlBody,
          reply_to: "support@takealot.co.za"
        },
        metadata: {
          email_type: "checkout_recovery",
          recovery_step: String(step),
          store: "takealot",
          product_image: productImage
        }
      })
    });

    const data = await gsResp.json();
    return res.status(gsResp.status).json({ success: gsResp.ok, data });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
