async function getAccessToken() {
  const tenantId = process.env.MS_TENANT_ID;
  const clientId = process.env.MS_CLIENT_ID;
  const clientSecret = process.env.MS_CLIENT_SECRET;

  const res = await fetch(
    `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: new URLSearchParams({
        client_id: clientId!,
        scope: "https://graph.microsoft.com/.default",
        client_secret: clientSecret!,
        grant_type: "client_credentials"
      })
    }
  );

  const data = await res.json();

  console.log("🔑 TOKEN RESPONSE:", data);

  return data.access_token;
}


export async function sendEmail(
  to: string,
  subject: string,
  html: string
) {
  try {
    const accessToken = await getAccessToken();

    const sender = process.env.MS_GRAPH_USER;

    const res = await fetch(
      `https://graph.microsoft.com/v1.0/users/${sender}/sendMail`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: {
            subject,
            body: {
              contentType: "HTML",
              content: html
            },
            toRecipients: [
              {
                emailAddress: { address: to }
              }
            ]
          },
          saveToSentItems: true
        })
      }
    );

    console.log("📡 Graph status:", res.status);

    if (!res.ok) {
      const error = await res.text();
      console.log("❌ GRAPH ERROR:", error);
      return false;
    }

    console.log("✅ Email sent successfully");
    return true;

  } catch (err) {
    console.error("❌ Email error:", err);
    return false;
  }
}