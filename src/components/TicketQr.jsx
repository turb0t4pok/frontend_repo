import { QRCodeSVG } from "qrcode.react";

export default function TicketQr({ value, size = 168, className = "" }) {
  if (!value) return null;
  return (
    <div className={`ticket-qr ${className}`.trim()}>
      <QRCodeSVG
        value={value}
        size={size}
        level="M"
        bgColor="#ffffff"
        fgColor="#0b1020"
        marginSize={2}
        title={`QR-код билета ${value}`}
      />
    </div>
  );
}
