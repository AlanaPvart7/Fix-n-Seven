namespace FixnSeven.Application.Common.Interfaces;

// Genera la imagen PNG de un codigo QR (la implementacion usa QRCoder, en Infrastructure)
public interface IQrCodeGenerator
{
    byte[] Png(string text, int pixelsPerModule = 10);
}
