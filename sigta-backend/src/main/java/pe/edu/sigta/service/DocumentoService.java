package pe.edu.sigta.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import pe.edu.sigta.dto.AprobacionResponse;
import pe.edu.sigta.dto.DocumentoDto;
import pe.edu.sigta.dto.DocumentoResponse;
import pe.edu.sigta.dto.DocumentoVerificacion;
import pe.edu.sigta.exception.RecursoNoEncontradoException;
import pe.edu.sigta.repository.DocumentoRepository;
import pe.edu.sigta.security.UsuarioActual;

@Service
public class DocumentoService {

    // 32 bytes en Base64 URL = 43 caracteres
    private static final Pattern TOKEN_VALIDO = Pattern.compile("^[A-Za-z0-9_-]{43}$");
    private static final SecureRandom RNG = new SecureRandom();

    public record PdfDescarga(Resource recurso, String nombre) {
    }

    private final DocumentoRepository repo;
    private final SolicitudService solicitudes;
    private final PdfService pdf;
    private final AlmacenamientoService almacen;
    private final String urlVerificacion;

    public DocumentoService(DocumentoRepository repo, SolicitudService solicitudes,
                            PdfService pdf, AlmacenamientoService almacen,
                            @Value("${sigta.publico.url-verificacion}") String urlVerificacion) {
        this.repo = repo;
        this.solicitudes = solicitudes;
        this.pdf = pdf;
        this.almacen = almacen;
        this.urlVerificacion = urlVerificacion;
    }

    public AprobacionResponse aprobar(Long solicitudId, UsuarioActual u) {
        solicitudes.obtener(solicitudId, u); // existe

        byte[] bytes = new byte[32];
        RNG.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        // La base solo recibe el hash; el token en claro solo viaja dentro del QR
        var emision = repo.aprobarYEmitir(solicitudId, u.usuarioId(), sha256(token));

        DocumentoVerificacion datos = repo.verificar(sha256(token));
        byte[] contenido = pdf.generar(datos, urlVerificacion + token);
        String ruta = almacen.guardarBytes("documentos",
                emision.numeroDocumento() + ".pdf", contenido);
        try {
            repo.actualizarPdf(emision.documentoId(), ruta);
        } catch (RuntimeException e) {
            almacen.eliminar(ruta);
            throw e;
        }
        return new AprobacionResponse(emision.documentoId(), emision.numeroDocumento());
    }

    public List<DocumentoResponse> listar(UsuarioActual u) {
        return repo.listar(u.esCiudadano() ? u.personaId() : null).stream()
                .map(DocumentoDto::publico).toList();
    }

    public PdfDescarga descargarPdf(Long documentoId, UsuarioActual u) {
        DocumentoDto d = repo.listar(u.esCiudadano() ? u.personaId() : null).stream()
                .filter(x -> x.id().equals(documentoId))
                .findFirst()
                .orElseThrow(() -> new RecursoNoEncontradoException("El documento no existe"));
        if (d.archivoPdf() == null) {
            throw new RecursoNoEncontradoException("El documento no tiene PDF disponible");
        }
        return new PdfDescarga(almacen.cargar(d.archivoPdf()), d.numeroDocumento() + ".pdf");
    }

    // Verificación pública (QR): sin login
    public DocumentoVerificacion verificar(String token) {
        if (token == null || !TOKEN_VALIDO.matcher(token).matches()) {
            throw new RecursoNoEncontradoException("Documento no encontrado");
        }
        DocumentoVerificacion d = repo.verificar(sha256(token));
        if (d == null) {
            throw new RecursoNoEncontradoException("Documento no encontrado");
        }
        return d;
    }

    private static String sha256(String texto) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(texto.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}