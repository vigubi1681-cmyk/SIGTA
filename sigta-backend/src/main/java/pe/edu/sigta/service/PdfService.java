package pe.edu.sigta.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.WriterException;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Image;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfWriter;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Map;
import javax.imageio.ImageIO;
import org.springframework.stereotype.Service;
import pe.edu.sigta.dto.DocumentoVerificacion;

@Service
public class PdfService {

    private static final Map<String, String> TITULOS = Map.of(
            "LICENCIA_FUNCIONAMIENTO", "LICENCIA DE FUNCIONAMIENTO",
            "AUTORIZACION_PUBLICIDAD", "AUTORIZACIÓN DE ELEMENTOS DE PUBLICIDAD EXTERIOR",
            "DUPLICADO_LICENCIA", "DUPLICADO DE LICENCIA DE FUNCIONAMIENTO");

    public byte[] generar(DocumentoVerificacion d, String urlVerificacion) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A4, 60, 60, 60, 60);
            PdfWriter.getInstance(doc, out);
            doc.open();

            Font entidad = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14);
            Font titulo = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18);
            Font normal = FontFactory.getFont(FontFactory.HELVETICA, 12);
            Font negrita = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12);
            Font aviso = FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 9);

            doc.add(centrado("MUNICIPALIDAD DISTRITAL DE CHORRILLOS", entidad, 6));
            doc.add(centrado("Documento de demostración académica (SIGTA)", aviso, 30));
            doc.add(centrado(TITULOS.getOrDefault(d.tipoDocumento(), d.tipoDocumento()), titulo, 30));

            doc.add(linea("N.º de documento: ", d.numeroDocumento(), negrita, normal));
            doc.add(linea("Titular: ", d.titular(), negrita, normal));
            if (d.nombreComercial() != null) {
                doc.add(linea("Establecimiento: ", d.nombreComercial(), negrita, normal));
                doc.add(linea("Dirección: ", d.direccionEstablecimiento(), negrita, normal));
            }
            doc.add(linea("Fecha de emisión: ", String.valueOf(d.fechaEmision()), negrita, normal));
            doc.add(linea("Vigente hasta: ",
                    d.fechaVencimiento() == null ? "Sin fecha de vencimiento"
                            : String.valueOf(d.fechaVencimiento()), negrita, normal));

            Image qr = Image.getInstance(qrComoPng(urlVerificacion, 300));
            qr.scaleAbsolute(130, 130);
            qr.setAlignment(Element.ALIGN_CENTER);
            qr.setSpacingBefore(30);
            doc.add(qr);
            doc.add(centrado("Escanee el código QR para verificar la autenticidad de este documento.",
                    aviso, 4));

            doc.close();
            return out.toByteArray();
        } catch (DocumentException | IOException | WriterException e) {
            throw new IllegalStateException("No se pudo generar el PDF del documento", e);
        }
    }

    private static Paragraph centrado(String texto, Font f, float despues) {
        Paragraph p = new Paragraph(texto, f);
        p.setAlignment(Element.ALIGN_CENTER);
        p.setSpacingAfter(despues);
        return p;
    }

    private static Paragraph linea(String etiqueta, String valor, Font fe, Font fv) {
        Paragraph p = new Paragraph();
        p.add(new com.lowagie.text.Chunk(etiqueta, fe));
        p.add(new com.lowagie.text.Chunk(valor == null ? "-" : valor, fv));
        p.setSpacingAfter(8);
        return p;
    }

    private static byte[] qrComoPng(String contenido, int lado) throws WriterException, IOException {
        BitMatrix m = new QRCodeWriter().encode(contenido, BarcodeFormat.QR_CODE, lado, lado,
                Map.of(EncodeHintType.MARGIN, 1));
        BufferedImage img = new BufferedImage(lado, lado, BufferedImage.TYPE_INT_RGB);
        for (int x = 0; x < lado; x++) {
            for (int y = 0; y < lado; y++) {
                img.setRGB(x, y, m.get(x, y) ? 0x000000 : 0xFFFFFF);
            }
        }
        ByteArrayOutputStream png = new ByteArrayOutputStream();
        ImageIO.write(img, "png", png);
        return png.toByteArray();
    }
}