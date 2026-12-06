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

    const toEmail = (body.email || body.customer_email || query.email || '').trim().toLowerCase();
    if (!toEmail || !toEmail.includes('@')) {
      return res.status(400).json({ error: 'Valid email is required' });
    }

    const orderId = (body.order_id || query.order || `TAK-${Math.floor(100000 + Math.random() * 900000)}`).trim().toUpperCase();
    const name = body.name || query.name || 'Valued Customer';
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

    const upgradeUrl = `${actionBase}/upgrade-shipping.html?order=${encodeURIComponent(orderId)}&email=${encodeURIComponent(toEmail)}`;
    const trackUrl = `${actionBase}/track.html?order=${encodeURIComponent(orderId)}`;
    const subject = `Speed up your delivery: Upgrade to Express Priority Dispatch for order #${orderId}! ⚡`;

    const htmlBody = `
      <div style="max-width:600px;margin:20px auto;background:#fff;border-radius:8px;border:1px solid #e1e4e8;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#333;overflow:hidden;">
        <div style="background:#ffffff;padding:26px 20px;text-align:center;border-bottom:2px solid #0b56a4;">
          <img src="${baseUrl}/imagens/Takealot_logo.svg.png" alt="takealot.com" width="190" style="display:block;margin:0 auto;max-width:190px;height:auto;" />
        </div>
        <div style="padding:32px 26px;">
          <div style="display:inline-block;background:#eff6ff;color:#0b56a4;border:1px solid #bfdbfe;padding:6px 14px;border-radius:20px;font-size:12px;font-weight:800;margin-bottom:18px;">&#9889; FAST-TRACK YOUR ORDER &bull; OPTIONAL UPGRADE</div>
          <h2 style="font-size:20px;font-weight:800;color:#0b56a4;margin-top:0;margin-bottom:12px;">Hi ${name},</h2>
          <p style="font-size:15px;font-weight:700;color:#1e293b;margin-bottom:8px;">Your Smeg 50's Style Complete Kitchen Collection is currently being prepared at our Cape Town Distribution Centre!</p>
          <p style="font-size:14px;line-height:1.6;color:#4a5568;margin-top:0;">
            Your order <strong>#${orderId}</strong> is confirmed and scheduled for Standard Delivery (estimated 3 - 5 business days).<br><br>
            <strong>Want to receive your Smeg 5-Piece Collection even faster?</strong><br>
            Before our daily shipping cutoff, you can optionally upgrade to <strong>Express Priority Dispatch for only R 99</strong>.
          </p>
          <div style="background:#f0fdf4;border:2px dashed #86efac;border-radius:8px;padding:18px 20px;margin:20px 0;">
            <div style="font-size:11px;font-weight:800;color:#166534;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">What You Get with Express Priority Dispatch</div>
            <table style="width:100%;border-collapse:collapse;font-size:13.5px;color:#1e293b;">
              <tr><td style="padding:6px 0;width:24px;color:#15803d;font-weight:900;">&#10003;</td><td style="padding:6px 0;"><strong>Priority Warehouse Queue:</strong> Order moves ahead and dispatches within 12 - 24 hours.</td></tr>
              <tr><td style="padding:6px 0;width:24px;color:#15803d;font-weight:900;">&#10003;</td><td style="padding:6px 0;"><strong>Dedicated Express Courier:</strong> Shipped via direct Takealot Express van fleet.</td></tr>
              <tr><td style="padding:6px 0;width:24px;color:#15803d;font-weight:900;">&#10003;</td><td style="padding:6px 0;"><strong>Delivery in 24 - 48 Hours:</strong> Unbox your new Smeg 5-Piece Collection days sooner.</td></tr>
              <tr><td style="padding:6px 0;width:24px;color:#15803d;font-weight:900;">&#10003;</td><td style="padding:6px 0;"><strong>Live Driver SMS Updates:</strong> Direct phone &amp; SMS tracking with the driver.</td></tr>
            </table>
            <div style="margin-top:14px;text-align:center;border-top:1px solid #bbf7d0;padding-top:10px;">
              <span style="font-size:12px;color:#166534;font-weight:700;">ONE-TIME UPGRADE:</span>
              <span style="font-size:24px;font-weight:900;color:#15803d;margin-left:6px;">R 99</span>
            </div>
          </div>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:16px;margin:20px 0;">
            <table style="width:100%;border-collapse:collapse;">
              <tr>
                <td style="width:92px;vertical-align:top;padding-right:14px;">
                  <img src="${productImage}" alt="${productTitle}" width="86" height="86" style="display:block;width:86px;height:86px;object-fit:contain;border:1px solid #e2e8f0;border-radius:6px;background:#fff;padding:3px;" />
                </td>
                <td style="vertical-align:top;">
                  <div style="font-size:13.5px;font-weight:700;color:#1a202c;">${productTitle}</div>
                  <div style="font-size:12px;color:#64748b;margin-top:4px;">Order #${orderId} &bull; Preparation Status: In Queue</div>
                </td>
              </tr>
            </table>
          </div>
          <a href="${upgradeUrl}" style="display:block;text-align:center;background:#007733;color:#fff!important;text-decoration:none;padding:16px 24px;border-radius:6px;font-size:16px;font-weight:800;margin:26px 0 12px;box-shadow:0 4px 12px rgba(0,119,51,0.25);">Upgrade to Express Priority (R 99) &rarr;</a>
          <div style="text-align:center;margin-top:18px;">
            <a href="${trackUrl}" style="color:#0b56a4;font-size:13px;font-weight:700;text-decoration:underline;">View Live Tracking for Order #${orderId}</a>
          </div>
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
        idempotency_key: `tak-upgrade-${orderId}-${Date.now()}`,
        channel: "email",
        sender_name: "Takealot.com",
        to: toEmail,
        message: {
          subject: subject,
          text: `Hi ${name},\n\nYour order #${orderId} (${productTitle}) is confirmed for Standard Delivery.\n\nUpgrade to Express Priority Dispatch for R 99:\n${upgradeUrl}\n\nTrack order: ${trackUrl}`,
          html: htmlBody,
          reply_to: "support@takealot.co.za"
        },
        metadata: {
          email_type: "shipping_upgrade",
          order_id: String(orderId),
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
