import { db } from "@/lib/db";

// Email types
export type EmailType = "BOOKING_CONFIRMATION" | "BOOKING_CANCELLATION" | "BOOKING_REMINDER" | "BOOKING_COMPLETED";

interface EmailData {
  to: string;
  subject: string;
  type: EmailType;
  businessId: string;
  bookingId?: string;
  data: {
    customerName: string;
    businessName: string;
    serviceName: string;
    date: string;
    time: string;
    duration: number;
    price: number;
    notes?: string;
  };
}

// Generate HTML email template
function generateEmailTemplate(type: EmailType, data: EmailData["data"]): string {
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("es-MX", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} minutos`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
    }).format(price);
  };

  const baseStyles = `
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    max-width: 600px;
    margin: 0 auto;
    background: #ffffff;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  `;

  const headerStyles = `
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    padding: 32px 24px;
    text-align: center;
  `;

  const contentStyles = `
    padding: 32px 24px;
  `;

  const buttonStyles = `
    display: inline-block;
    padding: 14px 28px;
    background: #10b981;
    color: white;
    text-decoration: none;
    border-radius: 8px;
    font-weight: 600;
    margin: 16px 0;
  `;

  const footerStyles = `
    padding: 24px;
    background: #f9fafb;
    text-align: center;
    color: #6b7280;
    font-size: 14px;
  `;

  const detailsBox = `
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
    border-radius: 8px;
    padding: 16px;
    margin: 16px 0;
  `;

  let title = "";
  let greeting = "";
  let message = "";
  let callToAction = "";

  switch (type) {
    case "BOOKING_CONFIRMATION":
      title = "✅ Cita Confirmada";
      greeting = `¡Hola ${data.customerName}!`;
      message = `Tu cita en <strong>${data.businessName}</strong> ha sido confirmada. Aquí tienes los detalles:`;
      callToAction = "Te esperamos pronto";
      break;
    case "BOOKING_CANCELLATION":
      title = "❌ Cita Cancelada";
      greeting = `Hola ${data.customerName}`;
      message = `Tu cita en <strong>${data.businessName}</strong> ha sido cancelada. Si tienes alguna pregunta, no dudes en contactarnos.`;
      callToAction = "Esperamos verte pronto";
      break;
    case "BOOKING_REMINDER":
      title = "⏰ Recordatorio de Cita";
      greeting = `¡Hola ${data.customerName}!`;
      message = `Te recordamos que tienes una cita programada mañana en <strong>${data.businessName}</strong>:`;
      callToAction = "¡Nos vemos pronto!";
      break;
    case "BOOKING_COMPLETED":
      title = "🌟 ¡Gracias por tu visita!";
      greeting = `¡Hola ${data.customerName}!`;
      message = `Gracias por visitar <strong>${data.businessName}</strong>. Esperamos que hayas tenido una excelente experiencia.`;
      callToAction = "¡Te esperamos de nuevo!";
      break;
  }

  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
    </head>
    <body style="margin: 0; padding: 20px; background: #f3f4f6;">
      <div style="${baseStyles}">
        <div style="${headerStyles}">
          <h1 style="margin: 0; color: white; font-size: 24px;">${title}</h1>
          <p style="margin: 8px 0 0; color: rgba(255,255,255,0.9);">${data.businessName}</p>
        </div>
        
        <div style="${contentStyles}">
          <h2 style="margin: 0 0 16px; color: #1f2937;">${greeting}</h2>
          <p style="color: #4b5563; line-height: 1.6;">${message}</p>
          
          ${type !== "BOOKING_CANCELLATION" ? `
          <div style="${detailsBox}">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #6b7280;">📅 Fecha:</td>
                <td style="padding: 8px 0; color: #1f2937; font-weight: 600;">${formatDate(data.date)}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #6b7280;">🕐 Hora:</td>
                <td style="padding: 8px 0; color: #1f2937; font-weight: 600;">${data.time}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #6b7280;">💈 Servicio:</td>
                <td style="padding: 8px 0; color: #1f2937; font-weight: 600;">${data.serviceName}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #6b7280;">⏱️ Duración:</td>
                <td style="padding: 8px 0; color: #1f2937; font-weight: 600;">${formatDuration(data.duration)}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #6b7280;">💰 Precio:</td>
                <td style="padding: 8px 0; color: #10b981; font-weight: 600;">${formatPrice(data.price)}</td>
              </tr>
            </table>
          </div>
          ` : ""}
          
          ${data.notes ? `
          <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 12px 16px; margin: 16px 0; border-radius: 4px;">
            <p style="margin: 0; color: #92400e;"><strong>📝 Notas:</strong> ${data.notes}</p>
          </div>
          ` : ""}
          
          <p style="color: #6b7280; text-align: center; margin-top: 24px;">${callToAction}</p>
        </div>
        
        <div style="${footerStyles}">
          <p style="margin: 0 0 8px;">Este correo fue enviado desde SchedulePro</p>
          <p style="margin: 0; color: #9ca3af;">Si necesitas ayuda, responde a este correo</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// Log email to database
async function logEmail(
  businessId: string,
  to: string,
  subject: string,
  type: EmailType,
  status: "PENDING" | "SENT" | "FAILED",
  bookingId?: string,
  error?: string
) {
  try {
    await db.emailLog.create({
      data: {
        businessId,
        bookingId,
        to,
        subject,
        type,
        status,
        error,
        sentAt: status === "SENT" ? new Date() : null,
      },
    });
  } catch (logError) {
    console.error("Error logging email:", logError);
  }
}

// Send email using SendGrid
export async function sendEmail(emailData: EmailData): Promise<{ success: boolean; error?: string }> {
  const { to, subject, type, businessId, bookingId, data } = emailData;

  // Generate HTML content
  const htmlContent = generateEmailTemplate(type, data);

  // Check if SendGrid API key is configured
  const sendGridApiKey = process.env.SENDGRID_API_KEY;

  if (!sendGridApiKey) {
    console.warn("SendGrid API key not configured. Email would have been sent to:", to);
    await logEmail(businessId, to, subject, type, "PENDING", bookingId);
    return { success: false, error: "SendGrid not configured" };
  }

  try {
    const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${sendGridApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [
          {
            to: [{ email: to, name: data.customerName }],
            subject: subject,
          },
        ],
        from: {
          email: process.env.SENDGRID_FROM_EMAIL || "noreply@schedulepro.com",
          name: data.businessName,
        },
        reply_to: {
          email: process.env.SENDGRID_REPLY_TO || "noreply@schedulepro.com",
        },
        subject: subject,
        content: [
          {
            type: "text/html",
            value: htmlContent,
          },
        ],
      }),
    });

    if (response.ok) {
      await logEmail(businessId, to, subject, type, "SENT", bookingId);
      return { success: true };
    } else {
      const errorText = await response.text();
      console.error("SendGrid error:", errorText);
      await logEmail(businessId, to, subject, type, "FAILED", bookingId, errorText);
      return { success: false, error: errorText };
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error sending email:", error);
    await logEmail(businessId, to, subject, type, "FAILED", bookingId, errorMessage);
    return { success: false, error: errorMessage };
  }
}

// Helper function to send booking confirmation email
export async function sendBookingConfirmationEmail(params: {
  to: string;
  customerName: string;
  businessId: string;
  businessName: string;
  bookingId: string;
  serviceName: string;
  date: Date;
  duration: number;
  price: number;
  notes?: string;
}) {
  const { to, customerName, businessId, businessName, bookingId, serviceName, date, duration, price, notes } = params;

  const time = date.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });

  return sendEmail({
    to,
    subject: `✅ Confirmación de tu cita en ${businessName}`,
    type: "BOOKING_CONFIRMATION",
    businessId,
    bookingId,
    data: {
      customerName,
      businessName,
      serviceName,
      date: date.toISOString(),
      time,
      duration,
      price,
      notes,
    },
  });
}

// Helper function to send booking cancellation email
export async function sendBookingCancellationEmail(params: {
  to: string;
  customerName: string;
  businessId: string;
  businessName: string;
  bookingId: string;
  serviceName: string;
  date: Date;
  duration: number;
  price: number;
}) {
  const { to, customerName, businessId, businessName, bookingId, serviceName, date, duration, price } = params;

  const time = date.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });

  return sendEmail({
    to,
    subject: `❌ Tu cita ha sido cancelada - ${businessName}`,
    type: "BOOKING_CANCELLATION",
    businessId,
    bookingId,
    data: {
      customerName,
      businessName,
      serviceName,
      date: date.toISOString(),
      time,
      duration,
      price,
    },
  });
}

// Helper function to send booking reminder email
export async function sendBookingReminderEmail(params: {
  to: string;
  customerName: string;
  businessId: string;
  businessName: string;
  bookingId: string;
  serviceName: string;
  date: Date;
  duration: number;
  price: number;
}) {
  const { to, customerName, businessId, businessName, bookingId, serviceName, date, duration, price } = params;

  const time = date.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });

  return sendEmail({
    to,
    subject: `⏰ Recordatorio: Tu cita mañana en ${businessName}`,
    type: "BOOKING_REMINDER",
    businessId,
    bookingId,
    data: {
      customerName,
      businessName,
      serviceName,
      date: date.toISOString(),
      time,
      duration,
      price,
    },
  });
}
