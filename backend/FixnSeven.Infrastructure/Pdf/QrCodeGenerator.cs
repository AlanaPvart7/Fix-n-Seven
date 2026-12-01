using QRCoder;
using FixnSeven.Application.Common.Interfaces;
namespace FixnSeven.Infrastructure.Pdf;

public class QrCodeGenerator : IQrCodeGenerator
{
    public byte[] Png(string text, int pixelsPerModule = 10)
    {
        using var generator = new QRCodeGenerator();
        using var data = generator.CreateQrCode(text, QRCodeGenerator.ECCLevel.Q);
        return new PngByteQRCode(data).GetGraphic(pixelsPerModule);
    }
}
